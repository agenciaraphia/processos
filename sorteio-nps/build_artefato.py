#!/usr/bin/env python3
"""Gera a página do sorteio para publicar como artefato no claude.ai.

Uso:
    python3 build_artefato.py <planilha.xlsx> <saida.html> [--excluir "Loja A,Loja B"]

Mesma regra do pacote de hospedagem: concorrem todas as pessoas da aba
"Sorteio", telefone repetido conta uma vez, só os 2 últimos dígitos do
telefone vão para a página. Os resultados ficam no banco de dados do
artefato (capacidade `db`); só quem edita o artefato sorteia.

ATENÇÃO: o HTML gerado contém nomes de clientes. Não faça commit dele.
"""
import argparse
import json
import os
import re
import sys
import unicodedata

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from build_sorteio import ler_participantes  # noqa: E402

LOJAS_HTML = os.path.join(AQUI, '..', 'mini-salgados-lojas.html')


def slug(nome):
    s = unicodedata.normalize('NFD', nome).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('planilha')
    ap.add_argument('saida')
    ap.add_argument('--excluir', default='')
    a = ap.parse_args()

    excluir = [l.strip() for l in a.excluir.split(',') if l.strip()]
    participantes, repetidos = ler_participantes(a.planilha, excluir)
    lojas = {}
    for p in participantes:  # ordem da planilha
        lojas.setdefault(p['loja'], []).append({'nome': p['nome'], 'n': p['n'], 'tel': p['tel'], 'linha': p['linha']})
    dados = {'lojas': [{'id': slug(l), 'loja': l, 'pessoas': ps} for l, ps in lojas.items()]}
    ids = [x['id'] for x in dados['lojas']]
    assert len(ids) == len(set(ids)), 'duas lojas com o mesmo identificador'

    sprite = re.search(r'<svg width="0" height="0".*?\n</svg>', open(LOJAS_HTML, encoding='utf-8').read(), re.S).group(0)
    html = open(os.path.join(AQUI, 'artefato.template.html'), encoding='utf-8').read()
    for marca, valor in (('__SPRITE__', sprite),
                         ('__DADOS__', json.dumps(dados, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c'))):
        assert html.count(marca) == 1, marca
        html = html.replace(marca, valor)
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    open(a.saida, 'w', encoding='utf-8').write(html)
    print(f'OK: {a.saida} ({len(html) // 1024} KB) · {len(participantes)} pessoas em {len(lojas)} lojas'
          + (f' · fora: {", ".join(excluir)}' if excluir else '') + f' · telefones repetidos tirados: {len(repetidos)}')


if __name__ == '__main__':
    main()
