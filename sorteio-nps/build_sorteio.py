#!/usr/bin/env python3
"""Gera o pacote do sorteio para hospedar (HostGator ou qualquer hospedagem com PHP 7+).

Uso:
    python3 build_sorteio.py <planilha.xlsx> <pasta_saida> [--chave CHAVE] [--excluir "Loja A,Loja B"]

Cria <pasta_saida>/sorteio/ e <pasta_saida>/sorteio-hostgator.zip, prontos para
subir em public_html.

- Concorrem todas as pessoas da aba "Sorteio" (com ou sem Nº/telefone),
  menos as lojas passadas em --excluir.
  Telefone repetido conta uma vez só (fica a primeira linha).
- Os telefones são cortados AQUI: só os 2 últimos dígitos vão para o pacote.
- A página é pública: qualquer pessoa acompanha. Só quem abre o link de
  organizador (…/sorteio/?organizador=CHAVE) consegue sortear e reiniciar.
  Sem --chave, uma chave aleatória é gerada e mostrada no final.

ATENÇÃO: o pacote contém nomes de clientes e o hash da chave do organizador.
Não faça commit dele.
"""
import argparse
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


def ler_participantes(xlsx, excluir=()):
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    if 'Sorteio' not in wb.sheetnames:
        sys.exit(f'Aba "Sorteio" não encontrada. Abas: {wb.sheetnames}')
    participantes, vistos, repetidos = [], {}, []
    for linha, r in enumerate(wb['Sorteio'].iter_rows(min_row=2, values_only=True), start=2):
        if not any(v not in (None, '') for v in r) or not txt(r[0]) or not txt(r[2]):
            continue
        if txt(r[0]) in excluir:  # loja fora do sorteio
            continue
        fone = re.sub(r'\D', '', txt(r[3]))
        if fone and fone in vistos:  # mesmo telefone: conta uma vez só
            repetidos.append((linha, txt(r[2]), vistos[fone]))
            continue
        if fone:
            vistos[fone] = linha
        n = txt(r[1])
        participantes.append({
            'linha': linha, 'loja': txt(r[0]), 'n': int(n) if n.isdigit() else None,
            'nome': txt(r[2]),
            'tel': fone[-2:],  # só os 2 últimos dígitos: o número completo não sai da planilha
        })
    return participantes, repetidos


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
    ap.add_argument('--excluir', default='', help='lojas fora do sorteio, separadas por vírgula (ex.: "Sapiranga,Curió")')
    a = ap.parse_args()

    excluir = [l.strip() for l in a.excluir.split(',') if l.strip()]
    wb_lojas = {txt(r[0]) for r in openpyxl.load_workbook(a.planilha, data_only=True)['Sorteio'].iter_rows(min_row=2, values_only=True) if r and r[0]}
    faltando = [l for l in excluir if l not in wb_lojas]
    if faltando:
        sys.exit(f'Loja(s) não encontrada(s) na aba Sorteio: {faltando}. Lojas: {sorted(wb_lojas)}')
    participantes, repetidos = ler_participantes(a.planilha, excluir)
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
    arquivo = re.sub(r'^[0-9a-f]{8}-', '', os.path.basename(a.planilha))
    open(os.path.join(destino, 'dados', 'planilha.php'), 'w', encoding='utf-8').write(
        GUARDA + json.dumps({'arquivo': arquivo, 'participantes': participantes}, ensure_ascii=False, separators=(',', ':')))

    zip_path = os.path.join(os.path.abspath(a.saida), 'sorteio-hostgator.zip')
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
        for raiz, _, arquivos in os.walk(destino):
            for nome in sorted(arquivos):
                caminho = os.path.join(raiz, nome)
                z.write(caminho, os.path.relpath(caminho, os.path.dirname(destino)))

    lojas = sorted({p['loja'] for p in participantes})
    sem_tel = sum(1 for p in participantes if not p['tel'])
    print(f'OK: {zip_path} ({os.path.getsize(zip_path) // 1024} KB)')
    print(f'    {len(participantes)} pessoas concorrendo em {len(lojas)} lojas ({sem_tel} sem telefone) · '
          f'telefones repetidos tirados: {len(repetidos)}')
    if excluir:
        print(f'    lojas fora do sorteio: {", ".join(excluir)}')
    for linha, nome, orig in repetidos:
        print(f'      linha {linha} ({nome}) repete o telefone da linha {orig}')
    print(f'    LINK DO ORGANIZADOR: https://SEU-DOMINIO/sorteio/?organizador={chave}')


if __name__ == '__main__':
    main()
