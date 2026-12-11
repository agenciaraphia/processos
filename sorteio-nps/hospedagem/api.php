<?php
/* API do sorteio: lê a planilha, sorteia e grava os resultados no servidor. */
define('SORTEIO', 1);
require __DIR__ . '/inc/nucleo.php';
iniciar_sessao();

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function responder($dados, $status = 200)
{
    http_response_code($status);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

$planilha = ler_guardado(PASTA_DADOS . '/planilha.php');
if (!$planilha) {
    responder(array('ok' => false, 'erro' => 'Os dados da planilha não foram encontrados na pasta "dados" do servidor.'), 500);
}
list($lojas, $eleg) = participantes_por_loja($planilha);
$hash = impressao_digital($eleg);

try {
    /* ---------- leitura ---------- */
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $estado = com_trava(function () use ($hash, $planilha, $eleg, $lojas) {
            return carregar_estado($hash, $planilha, count($eleg), count($lojas));
        });
        $resposta = array('ok' => true, 'estado' => estado_para_resposta($estado));
        if (empty($_GET['so_estado'])) {
            $resposta['planilha'] = $planilha;
        }
        responder($resposta);
    }

    /* ---------- ações (POST): só organizador(a) ---------- */
    if (!organizador()) {
        responder(array('ok' => false, 'erro' => 'Só quem abre o link de organizador pode sortear.'), 403);
    }
    $token = isset($_SERVER['HTTP_X_CSRF']) ? $_SERVER['HTTP_X_CSRF'] : '';
    if (!hash_equals(csrf(), $token)) {
        responder(array('ok' => false, 'erro' => 'Sessão inválida. Recarregue a página.'), 403);
    }
    $corpo = json_decode(file_get_contents('php://input'), true);
    if (!is_array($corpo) || empty($corpo['acao'])) {
        responder(array('ok' => false, 'erro' => 'Pedido inválido.'), 400);
    }

    $saida = com_trava(function () use ($corpo, $hash, $planilha, $eleg, $lojas) {
        $e = carregar_estado($hash, $planilha, count($eleg), count($lojas));
        $extra = array();
        $travado = !empty($e['travado_em']);

        switch ($corpo['acao']) {
            case 'config':
                if ($travado) {
                    throw new InvalidArgumentException('Código e suplentes já estão travados: o sorteio começou.');
                }
                aplicar_regras($e, $corpo);
                break;

            case 'sortear':
                $loja = isset($corpo['loja']) ? (string) $corpo['loja'] : '';
                if (!isset($lojas[$loja]) || count($lojas[$loja]) === 0) {
                    throw new InvalidArgumentException('Loja inválida ou sem participantes.');
                }
                if (!empty($e['lista_mudou'])) {
                    throw new InvalidArgumentException('A planilha no servidor mudou depois do sorteio começar. Reinicie o sorteio para usar a lista nova.');
                }
                $sorteios = (array) $e['sorteios'];
                if (isset($sorteios[$loja])) { // já sorteada: devolve o resultado gravado, nunca sorteia de novo
                    $extra = array('sorteados' => $sorteios[$loja]['sorteados'], 'ja_sorteada' => true);
                    break;
                }
                if (!$travado) {
                    aplicar_regras($e, $corpo);
                    $e['travado_em'] = agora();
                    registrar_em($e, 'Regras travadas para o sorteio: código “' . $e['codigo'] . '”, ' . $e['suplentes']
                        . ($e['suplentes'] === 1 ? ' suplente' : ' suplentes') . ' por loja, impressão digital ' . $hash . '.');
                }
                $sorteados = sortear_loja($e['codigo'], $hash, $loja, $lojas[$loja], $e['suplentes']);
                $sorteios[$loja] = array('em' => agora(), 'participantes' => count($lojas[$loja]), 'sorteados' => $sorteados);
                $e['sorteios'] = $sorteios;
                $qtd = count($lojas[$loja]);
                registrar_em($e, 'Sorteio da loja ' . $loja . ' (' . $qtd . ($qtd === 1 ? ' pessoa' : ' pessoas') . '): ' . descrever($sorteados) . '.');
                $extra = array('sorteados' => $sorteados);
                break;

            case 'reiniciar':
                if (!isset($corpo['confirmacao']) || $corpo['confirmacao'] !== 'REINICIAR') {
                    throw new InvalidArgumentException('Para reiniciar, digite REINICIAR.');
                }
                $anteriores = (array) $e['sorteios'];
                $resumo = array();
                foreach ($anteriores as $l => $s) {
                    $resumo[] = $l . ' → Nº ' . $s['sorteados'][0]['n'];
                }
                $e['historico'][] = array(
                    'reiniciado_em' => agora(), 'codigo' => $e['codigo'], 'suplentes' => $e['suplentes'],
                    'impressao_digital' => $e['impressao_digital'], 'travado_em' => $e['travado_em'], 'sorteios' => $anteriores,
                );
                registrar_em($e, 'Sorteio reiniciado. Código anterior “' . $e['codigo'] . '”. Resultados guardados no histórico: '
                    . ($resumo ? implode(', ', $resumo) : 'nenhuma loja sorteada') . '.');
                $e['codigo'] = novo_codigo();
                $e['travado_em'] = null;
                $e['sorteios'] = new stdClass();
                $e['impressao_digital'] = $hash;
                unset($e['lista_mudou']);
                break;

            case 'registro':
                $msg = isset($corpo['msg']) ? trim(preg_replace('/\s+/u', ' ', (string) $corpo['msg'])) : '';
                if ($msg === '') {
                    throw new InvalidArgumentException('Mensagem vazia.');
                }
                registrar_em($e, mb_substr($msg, 0, 400, 'UTF-8'));
                break;

            default:
                throw new InvalidArgumentException('Ação desconhecida.');
        }

        salvar_estado($e);
        $e = carregar_estado($hash, $planilha, count($eleg), count($lojas));
        return array_merge(array('ok' => true, 'estado' => estado_para_resposta($e)), $extra);
    });
    responder($saida);
} catch (InvalidArgumentException $ex) {
    responder(array('ok' => false, 'erro' => $ex->getMessage()), 400);
} catch (Throwable $ex) {
    responder(array('ok' => false, 'erro' => 'Erro no servidor: ' . $ex->getMessage()), 500);
}

function aplicar_regras(&$e, $corpo)
{
    if (isset($corpo['codigo'])) {
        $codigo = trim((string) $corpo['codigo']);
        if ($codigo === '' || mb_strlen($codigo, 'UTF-8') > 80) {
            throw new InvalidArgumentException('O código do sorteio precisa ter de 1 a 80 caracteres.');
        }
        $e['codigo'] = $codigo;
    }
    if (isset($corpo['suplentes'])) {
        $s = (int) $corpo['suplentes'];
        if ($s < 0 || $s > 3) {
            throw new InvalidArgumentException('Suplentes por loja: de 0 a 3.');
        }
        $e['suplentes'] = $s;
    }
}
