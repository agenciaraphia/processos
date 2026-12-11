<?php
/* API do sorteio: entrega a lista para a tela, sorteia e grava os resultados no servidor. */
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
    responder(array('ok' => false, 'erro' => 'A lista de participantes não foi encontrada na pasta "dados" do servidor.'), 500);
}
$lojas = participantes_por_loja($planilha);
$hash = impressao_digital($lojas);

try {
    /* ---------- leitura (pública) ---------- */
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $estado = com_trava(function () use ($hash) { return carregar_estado($hash); });
        $resposta = array('ok' => true, 'estado' => estado_publico($estado));
        if (empty($_GET['so_estado'])) {
            $lista = array();
            foreach ($lojas as $loja => $arr) {
                $nomes = array();
                foreach ($arr as $p) {
                    $nomes[] = $p['nome'];
                }
                $lista[] = array('loja' => $loja, 'nomes' => $nomes);
            }
            $resposta['lojas'] = $lista;
        }
        responder($resposta);
    }

    /* ---------- ações: só organizador(a) ---------- */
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

    $saida = com_trava(function () use ($corpo, $hash, $lojas) {
        $e = carregar_estado($hash);
        $extra = array();
        $sorteios = (array) $e['sorteios'];

        if ($corpo['acao'] === 'sortear') {
            $loja = isset($corpo['loja']) ? (string) $corpo['loja'] : '';
            if (!isset($lojas[$loja])) {
                throw new InvalidArgumentException('Loja inválida.');
            }
            if (!empty($e['lista_mudou'])) {
                throw new InvalidArgumentException('A lista de participantes mudou depois do sorteio começar. Use “Reiniciar” para sortear com a lista nova.');
            }
            if (isset($sorteios[$loja])) { // já sorteada: devolve o resultado gravado, nunca sorteia de novo
                return array('ok' => true, 'estado' => estado_publico($e), 'ganhador' => $sorteios[$loja]['ganhador'], 'ja_sorteada' => true);
            }
            if (empty($e['codigo'])) {
                $e['codigo'] = novo_codigo();
                $e['iniciado_em'] = agora();
                registrar_em($e, 'Sorteio iniciado. Código ' . $e['codigo'] . ', lista ' . $hash . '.');
            }
            $g = sortear_loja($e['codigo'], $hash, $loja, $lojas[$loja]);
            $sorteios[$loja] = array('em' => agora(), 'participantes' => count($lojas[$loja]), 'ganhador' => $g);
            $e['sorteios'] = $sorteios;
            registrar_em($e, 'Loja ' . $loja . ' (' . count($lojas[$loja]) . '): ' . $g['nome']
                . ($g['n'] !== null ? ' (Nº ' . $g['n'] . ')' : '') . ', linha ' . $g['linha'] . ' da planilha.');
            $extra = array('ganhador' => $g);
        } elseif ($corpo['acao'] === 'reiniciar') {
            if (!empty($sorteios)) {
                $e['historico'][] = array('reiniciado_em' => agora(), 'codigo' => $e['codigo'], 'lista' => $e['lista'], 'sorteios' => $sorteios);
            }
            registrar_em($e, 'Sorteio reiniciado. ' . count($sorteios) . ' resultado(s) anterior(es) guardado(s) no histórico.');
            $e['codigo'] = null;
            $e['iniciado_em'] = null;
            $e['sorteios'] = new stdClass();
            $e['lista'] = $hash;
            unset($e['lista_mudou']);
        } else {
            throw new InvalidArgumentException('Ação desconhecida.');
        }

        salvar_estado($e);
        $e = carregar_estado($hash);
        return array_merge(array('ok' => true, 'estado' => estado_publico($e)), $extra);
    });
    responder($saida);
} catch (InvalidArgumentException $ex) {
    responder(array('ok' => false, 'erro' => $ex->getMessage()), 400);
} catch (Throwable $ex) {
    responder(array('ok' => false, 'erro' => 'Erro no servidor: ' . $ex->getMessage()), 500);
}
