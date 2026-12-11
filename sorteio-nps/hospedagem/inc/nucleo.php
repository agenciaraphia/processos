<?php
/* Núcleo do sorteio: sessão, organizador(a), arquivos protegidos e cálculo do sorteio.
   Compatível com PHP 7.0 ou mais novo. */
defined('SORTEIO') or exit;
require __DIR__ . '/config.php';

date_default_timezone_set('America/Fortaleza');
define('PASTA_DADOS', dirname(__DIR__) . '/dados');
define('GUARDA', "<?php exit; ?>\n"); // impede que os arquivos de dados sejam lidos pelo navegador

/* ---------- sessão ---------- */
function iniciar_sessao()
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
    if (PHP_VERSION_ID >= 70300) {
        session_set_cookie_params(array('lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict'));
    } else {
        session_set_cookie_params(0, '/; samesite=Strict', '', $https, true);
    }
    session_name('sorteio_ms');
    session_start();
}

/* Página pública. Só quem abriu o link …/?organizador=CHAVE pode sortear. */
function organizador()
{
    return isset($_SESSION['org']) && $_SESSION['org'] === true;
}

function chave_confere($chave)
{
    return hash_equals(ORGANIZADOR_HASH, hash('sha256', (string) $chave));
}

function csrf()
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

/* ---------- arquivos de dados protegidos ---------- */
function ler_guardado($arquivo, $padrao = null)
{
    if (!is_file($arquivo)) {
        return $padrao;
    }
    $texto = file_get_contents($arquivo);
    if (strpos($texto, GUARDA) === 0) {
        $texto = substr($texto, strlen(GUARDA));
    }
    $dados = json_decode($texto, true);
    return $dados === null ? $padrao : $dados;
}

function gravar_guardado($arquivo, $dados)
{
    $json = json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if ($json === false) {
        throw new RuntimeException('Não foi possível preparar os dados para gravar.');
    }
    $tmp = $arquivo . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (file_put_contents($tmp, GUARDA . $json, LOCK_EX) === false || !rename($tmp, $arquivo)) {
        @unlink($tmp);
        throw new RuntimeException('Não foi possível gravar na pasta "dados". Confira as permissões da pasta no servidor.');
    }
}

/* Uma operação por vez: dois cliques ao mesmo tempo nunca gravam resultados diferentes. */
function com_trava($funcao)
{
    $h = fopen(PASTA_DADOS . '/.trava', 'c');
    if (!$h) {
        throw new RuntimeException('Não foi possível usar a pasta "dados". Confira as permissões da pasta no servidor.');
    }
    flock($h, LOCK_EX);
    try {
        return $funcao();
    } finally {
        flock($h, LOCK_UN);
        fclose($h);
    }
}

function agora()
{
    return date('c');
}

function novo_codigo()
{
    return strtoupper(implode('-', str_split(bin2hex(random_bytes(8)), 4)));
}

function registrar_em(&$estado, $mensagem)
{
    $estado['registro'][] = array('t' => agora(), 'msg' => $mensagem);
}

/* ---------- participantes e sorteio ----------
   Concorrem todas as pessoas da aba "Sorteio" (repetidas já foram tiradas no build).
   Cada loja: lista na ordem da planilha. O código do sorteio é gerado ao sortear a
   1ª loja e guardado; com ele e a lista, o resultado de cada loja é sempre o mesmo:
     x = 8 primeiros dígitos hexadecimais de SHA-256("código|lista|loja|j"), j = 0, 1, 2…
     descarta x >= floor(2^32 / N) * N; posição sorteada = x mod N. */
function participantes_por_loja($planilha)
{
    $lojas = array();
    foreach ($planilha['participantes'] as $p) {
        $lojas[$p['loja']][] = $p;
    }
    foreach ($lojas as $nome => $arr) {
        usort($arr, function ($a, $b) { return $a['linha'] - $b['linha']; });
        $lojas[$nome] = $arr;
    }
    return $lojas;
}

function impressao_digital($lojas)
{
    $linhas = array();
    foreach ($lojas as $arr) {
        foreach ($arr as $p) {
            $linhas[] = $p['loja'] . '|' . $p['linha'] . '|' . $p['nome'] . '|' . $p['tel'];
        }
    }
    return hash('sha256', implode("\n", $linhas));
}

function sortear_loja($codigo, $hash, $loja, $lista)
{
    $n = count($lista);
    $limite = intdiv(4294967296, $n) * $n;
    for ($j = 0; ; $j++) {
        $x = hexdec(substr(hash('sha256', $codigo . '|' . $hash . '|' . $loja . '|' . $j), 0, 8));
        if ($x < $limite) {
            $p = $lista[$x % $n];
            return array('n' => $p['n'], 'nome' => $p['nome'], 'tel' => $p['tel'], 'linha' => $p['linha']);
        }
    }
}

/* ---------- estado gravado no servidor ---------- */
function carregar_estado($hash)
{
    $arquivo = PASTA_DADOS . '/estado.php';
    $e = ler_guardado($arquivo);
    if (!$e) {
        $e = array('versao' => 2, 'lista' => $hash, 'codigo' => null, 'iniciado_em' => null,
            'sorteios' => new stdClass(), 'historico' => array(), 'registro' => array());
        registrar_em($e, 'Sorteio preparado (lista ' . $hash . ').');
        gravar_guardado($arquivo, $e);
        $e = ler_guardado($arquivo);
    } elseif (!isset($e['lista']) || $e['lista'] !== $hash) {
        if (empty($e['sorteios'])) {
            $e['lista'] = $hash;
            registrar_em($e, 'Lista de participantes atualizada (lista ' . $hash . ').');
            gravar_guardado($arquivo, $e);
        } else {
            $e['lista_mudou'] = true; // bloqueia novos sorteios até reiniciar
        }
    }
    return $e;
}

function salvar_estado($e)
{
    unset($e['lista_mudou']);
    if (empty($e['sorteios'])) {
        $e['sorteios'] = new stdClass();
    }
    gravar_guardado(PASTA_DADOS . '/estado.php', $e);
}

/* O que a tela precisa (o registro e o histórico ficam só no servidor) */
function estado_publico($e)
{
    return array(
        'sorteios' => empty($e['sorteios']) ? new stdClass() : $e['sorteios'],
        'lista_mudou' => !empty($e['lista_mudou']),
    );
}
