#!/usr/bin/env python3
"""Gera o pacote do sorteio para hospedar (HostGator ou qualquer hospedagem com PHP 7+).

Uso:
    python3 build_sorteio.py <planilha.xlsx> <pasta_saida> [--chave CHAVE]

Cria <pasta_saida>/sorteio/ e <pasta_saida>/sorteio-hostgator.zip, prontos para
subir em public_html.

A página é pública (sem senha): qualquer pessoa acompanha o sorteio e a
auditoria. Só quem abre o link de organizador (…/sorteio/?organizador=CHAVE)
consegue sortear, mudar o código ou reiniciar. Sem --chave, uma chave
aleatória é gerada e mostrada no final.

Os telefones são cortados AQUI: só os 2 últimos dígitos vão para o pacote.
O telefone completo não chega ao servidor nem ao navegador.

ATENÇÃO: o pacote contém nomes de clientes e o hash da chave do organizador.
Não faça commit dele.
"""
import argparse
import datetime as dt
import hashlib
import json
import os
import re
import secrets
import shutil
import sys
import zipfile

import openpyxl

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTE_PHP = os.path.join(AQUI, 'hospedagem')
LOJAS_HTML = os.path.join(AQUI, '..', 'mini-salgados-lojas.html')
GUARDA = '<?php exit; ?>\n'


def txt(v):
    if v is None:
        return ''
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v).strip()


def num(v):
    if v is None or v == '':
        return None
    if isinstance(v, (int, float)):
        return int(v) if float(v).is_integer() else round(float(v), 4)
    try:
        f = float(str(v).replace(',', '.'))
        return int(f) if f.is_integer() else round(f, 4)
    except ValueError:
        return txt(v)


def data_iso(v):
    if isinstance(v, (dt.datetime, dt.date)):
        return v.strftime('%Y-%m-%d')
    return txt(v)


def linhas(ws):
    for i, row in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        if any(v not in (None, '') for v in row):
            yield i, row


def tabela_generica(ws):
    cab = [txt(c) for c in next(ws.iter_rows(min_row=1, max_row=1, values_only=True))]
    corpo = [[num(v) if isinstance(v, (int, float)) else txt(v) for v in row] for _, row in linhas(ws)]
    return {'colunas': cab, 'linhas': corpo}


def ler_planilha(xlsx):
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    for aba in ('Sorteio', 'Respostas'):
        if aba not in wb.sheetnames:
            sys.exit(f'Aba "{aba}" não encontrada. Abas: {wb.sheetnames}')
    participantes = []
    for linha, r in linhas(wb['Sorteio']):
        n = num(r[1])
        participantes.append({
            'linha': linha, 'loja': txt(r[0]), 'n': n if isinstance(n, int) else None,
            # só os 2 últimos dígitos do telefone (o número completo não sai da planilha)
            'nome': txt(r[2]), 'tel': re.sub(r'\D', '', txt(r[3]))[-2:], 'obs': txt(r[4]) if len(r) > 4 else '',
        })
    respostas = []
    for linha, r in linhas(wb['Respostas']):
        respostas.append({
            'linha': linha, 'loja': txt(r[0]), 'data': data_iso(r[1]), 'nota': num(r[2]),
            'perfil': txt(r[3]), 'satisfacao': num(r[4]), 'sabor': num(r[5]),
            'atendimento': num(r[6]), 'espera': num(r[7]), 'delivery': num(r[8]),
            'motivo': txt(r[9]), 'sugestao': txt(r[10]),
        })
    datas = sorted(r['data'] for r in respostas if re.match(r'\d{4}-\d{2}-\d{2}$', r['data']))
    nome = os.path.basename(xlsx)
    nome = re.sub(r'^[0-9a-f]{8}-', '', nome)
    return {
        'arquivo': nome,
        'lido_em': dt.datetime.now().astimezone().isoformat(timespec='seconds'),
        'periodo': [datas[0], datas[-1]] if datas else [],
        'participantes': participantes,
        'respostas': respostas,
        'ranking': tabela_generica(wb['Ranking NPS']) if 'Ranking NPS' in wb.sheetnames else None,
        'pontos': tabela_generica(wb['Pontos por loja']) if 'Pontos por loja' in wb.sheetnames else None,
    }


def chave_aleatoria():
    alfa = 'abcdefghjkmnpqrstuvwxyz23456789'
    return '-'.join(''.join(secrets.choice(alfa) for _ in range(5)) for _ in range(4))


def preencher(caminho, trocas):
    html = open(caminho, encoding='utf-8').read()
    for marca, valor in trocas:
        if html.count(marca) != 1:
            sys.exit(f'Marcador {marca} deveria aparecer 1 vez em {os.path.basename(caminho)}')
        html = html.replace(marca, valor)
    return html


def main():
    ap = argparse.ArgumentParser(description='Gera o pacote do sorteio para hospedagem.')
    ap.add_argument('planilha')
    ap.add_argument('saida')
    ap.add_argument('--chave', help='chave do link de organizador (se omitida, uma chave aleatória é gerada)')
    a = ap.parse_args()

    dados = ler_planilha(a.planilha)
    chave = a.chave or chave_aleatoria()

    lojas_html = open(LOJAS_HTML, encoding='utf-8').read()
    sprite = re.search(r'<svg width="0" height="0".*?\n</svg>', lojas_html, re.S).group(0)
    favicons = ''.join(re.findall(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>\n', lojas_html))

    destino = os.path.join(os.path.abspath(a.saida), 'sorteio')
    if os.path.exists(destino):
        shutil.rmtree(destino)
    shutil.copytree(FONTE_PHP, destino)
    for resto in ('dados/estado.php', 'dados/.trava'):
        p = os.path.join(destino, resto)
        if os.path.exists(p):
            os.remove(p)

    open(os.path.join(destino, 'inc', 'app.html'), 'w', encoding='utf-8').write(
        preencher(os.path.join(AQUI, 'sorteio.template.html'), [('__FAVICONS__', favicons), ('__SPRITE__', sprite)]))
    open(os.path.join(destino, 'inc', 'config.php'), 'w', encoding='utf-8').write(
        "<?php\n/* Configuração do sorteio. Para trocar a chave do organizador, gere o pacote de novo com --chave. */\n"
        "defined('SORTEIO') or exit;\n"
        f"define('ORGANIZADOR_HASH', '{hashlib.sha256(chave.encode('utf-8')).hexdigest()}');\n")
    open(os.path.join(destino, 'dados', 'planilha.php'), 'w', encoding='utf-8').write(
        GUARDA + json.dumps(dados, ensure_ascii=False, separators=(',', ':')))

    zip_path = os.path.join(os.path.abspath(a.saida), 'sorteio-hostgator.zip')
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
        for raiz, _, arquivos in os.walk(destino):
            for nome in sorted(arquivos):
                caminho = os.path.join(raiz, nome)
                z.write(caminho, os.path.relpath(caminho, os.path.dirname(destino)))

    concorrem = sum(1 for p in dados['participantes'] if p['n'] is not None)
    print(f'OK: {destino}')
    print(f'    {zip_path} ({os.path.getsize(zip_path) // 1024} KB)')
    print(f'    {len(dados["participantes"])} pessoas na aba Sorteio ({concorrem} concorrem) · '
          f'{len(dados["respostas"])} respostas · período {dados["periodo"]}')
    print(f'    LINK DO ORGANIZADOR: https://SEU-DOMINIO/sorteio/?organizador={chave}')


if __name__ == '__main__':
    main()
