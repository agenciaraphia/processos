#!/usr/bin/env python3
"""Gera o sorteador (HTML único) a partir da planilha NPS por Loja.

Uso:
    python3 build_sorteio.py <planilha.xlsx> <saida.html>

Lê as abas "Sorteio" (participantes), "Respostas", "Ranking NPS" e
"Pontos por loja", embute os dados no template e reaproveita o sprite
(Coxito, salgadinhos, logo) e os favicons da página de lojas.

ATENÇÃO: o HTML gerado contém nomes e telefones de clientes (LGPD).
Não publique nem faça commit do arquivo gerado.
"""
import datetime as dt
import json
import os
import re
import sys

import openpyxl

AQUI = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(AQUI, 'sorteio.template.html')
LOJAS_HTML = os.path.join(AQUI, '..', 'mini-salgados-lojas.html')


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


def main(xlsx, saida):
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    for aba in ('Sorteio', 'Respostas'):
        if aba not in wb.sheetnames:
            sys.exit(f'Aba "{aba}" não encontrada. Abas: {wb.sheetnames}')

    participantes = []
    for linha, r in linhas(wb['Sorteio']):
        n = num(r[1])
        participantes.append({
            'linha': linha,
            'loja': txt(r[0]),
            'n': n if isinstance(n, int) else None,
            'nome': txt(r[2]),
            'tel': re.sub(r'\D', '', txt(r[3])),
            'obs': txt(r[4]) if len(r) > 4 else '',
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
    dados = {
        'arquivo': os.path.basename(xlsx).split('-', 1)[-1] if re.match(r'^[0-9a-f]{8}-', os.path.basename(xlsx)) else os.path.basename(xlsx),
        'lido_em': dt.datetime.now().astimezone().isoformat(timespec='seconds'),
        'periodo': [datas[0], datas[-1]] if datas else [],
        'participantes': participantes,
        'respostas': respostas,
        'ranking': tabela_generica(wb['Ranking NPS']) if 'Ranking NPS' in wb.sheetnames else None,
        'pontos': tabela_generica(wb['Pontos por loja']) if 'Pontos por loja' in wb.sheetnames else None,
    }

    lojas_html = open(LOJAS_HTML, encoding='utf-8').read()
    sprite = re.search(r'<svg width="0" height="0".*?\n</svg>', lojas_html, re.S).group(0)
    favicons = ''.join(re.findall(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>\n', lojas_html))

    html = open(TEMPLATE, encoding='utf-8').read()
    for marca, valor in (
        ('__FAVICONS__', favicons),
        ('__SPRITE__', sprite),
        ('__DADOS__', json.dumps(dados, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')),
    ):
        if html.count(marca) != 1:
            sys.exit(f'Marcador {marca} deveria aparecer 1 vez no template')
        html = html.replace(marca, valor)

    os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
    open(saida, 'w', encoding='utf-8').write(html)
    concorrem = sum(1 for p in participantes if p['n'] is not None and p['tel'])
    print(f'OK: {saida} ({len(html) // 1024} KB) · {len(participantes)} pessoas na aba Sorteio '
          f'({concorrem} concorrem) · {len(respostas)} respostas · período {dados["periodo"]}')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
