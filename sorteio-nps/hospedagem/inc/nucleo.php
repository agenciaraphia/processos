<?php
/* Núcleo do sorteio: sessão, senha, arquivos protegidos e cálculo do sorteio.
   Compatível com PHP 7.0 ou mais novo. */
defined('SORTEIO') or exit;
require __DIR__ . '/config.php';

date_default_timezone_set('America/Fortaleza');
define('PASTA_DADOS', dirname(__DIR__) . '/dados');
define('GUARDA', "<?php exit; ?>\n"); // impede que os arquivos de dados sejam lidos pelo navegador

/* Algumas hospedagens não têm a extensão mbstring ligada */
if (!function_exists('mb_substr')) {
    function mb_substr($s, $inicio, $tam = null, $enc = null) { return $tam === null ? substr($s, $inicio) : substr($s, $inicio, $tam); }
}
if (!function_exists('mb_strlen')) {
    function mb_strlen($s, $enc = null) { return strlen(utf8_decode($s)); }
}

/* ---------- sessão e acesso ---------- */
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

function logado()
{
    return isset($_SESSION['ok']) && $_SESSION['ok'] === true;
}

function csrf()
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(16));
    }
    return $_SESSION['csrf'];
}

/* SENHA_HASH = pbkdf2$sha256$iterações$sal$hash (gerado pelo build_sorteio.py) */
function senha_confere($senha)
{
    $p = explode('$', SENHA_HASH);
    if (count($p) !== 5 || $p[0] !== 'pbkdf2') {
        return false;
    }
    $calc = hash_pbkdf2($p[1], $senha, $p[3], (int) $p[2], 64);
    return hash_equals($p[4], $calc);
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

/* Uma operação por vez: evita que dois cliques gravem resultados diferentes. */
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
   Concorre quem tem Nº na aba "Sorteio" da planilha.
   impressão digital = SHA-256 das linhas "loja|n|nome|telefone" (ordem da planilha, separadas por \n)
   Para cada loja (lista em ordem de Nº, N pessoas):
     x = 8 primeiros dígitos hexadecimais de SHA-256("código|impressão digital|loja|j"), j = 0, 1, 2…
     descarta x >= floor(2^32 / N) * N; posição = x mod N; posições repetidas são puladas.
   A 1ª posição é o(a) ganhador(a); as seguintes, os suplentes. */
function participantes_por_loja($planilha)
{
    $lojas = array();
    $eleg = array();
    foreach ($planilha['participantes'] as $p) {
        if (!isset($lojas[$p['loja']])) {
            $lojas[$p['loja']] = array();
        }
        if (is_int($p['n'])) {
            $lojas[$p['loja']][] = $p;
            $eleg[] = $p;
        }
    }
    foreach ($lojas as $nome => $arr) {
        usort($arr, function ($a, $b) { return $a['n'] - $b['n']; });
        $lojas[$nome] = $arr;
    }
    return array($lojas, $eleg);
}

function impressao_digital($eleg)
{
    $linhas = array();
    foreach ($eleg as $p) {
        $linhas[] = $p['loja'] . '|' . $p['n'] . '|' . $p['nome'] . '|' . $p['tel'];
    }
    return hash('sha256', implode("\n", $linhas));
}

function sortear_loja($codigo, $hash, $loja, $lista, $suplentes)
{
    $n = count($lista);
    if ($n === 0) {
        return array();
    }
    $precisa = min($n, 1 + $suplentes);
    $limite = intdiv(4294967296, $n) * $n;
    $posicoes = array();
    $j = 0;
    while (count($posicoes) < $precisa) {
        $x = hexdec(substr(hash('sha256', $codigo . '|' . $hash . '|' . $loja . '|' . $j), 0, 8));
        $j++;
        if ($x >= $limite) {
            continue;
        }
        $i = $x % $n;
        if (!in_array($i, $posicoes, true)) {
            $posicoes[] = $i;
        }
    }
    $saida = array();
    foreach ($posicoes as $k => $i) {
        $p = $lista[$i];
        $saida[] = array(
            'posicao' => $k === 0 ? 'ganhador(a)' : 'suplente ' . $k,
            'n' => $p['n'], 'nome' => $p['nome'], 'tel' => $p['tel'], 'obs' => $p['obs'], 'linha' => $p['linha'],
        );
    }
    return $saida;
}

function descrever($sorteados)
{
    $partes = array();
    foreach ($sorteados as $k => $p) {
        $rotulo = $k === 0 ? 'ganhador(a)' : (count($sorteados) === 2 ? 'suplente' : $k . 'º suplente');
        $partes[] = $rotulo . ' Nº ' . $p['n'] . ' ' . $p['nome'];
    }
    return implode('; ', $partes);
}

/* ---------- estado gravado no servidor ---------- */
function carregar_estado($hash, $planilha, $n_eleg, $n_lojas)
{
    $arquivo = PASTA_DADOS . '/estado.php';
    $e = ler_guardado($arquivo);
    if (!$e) {
        $e = array(
            'versao' => 1, 'impressao_digital' => $hash, 'codigo' => novo_codigo(), 'suplentes' => 1,
            'travado_em' => null, 'sorteios' => new stdClass(), 'historico' => array(), 'registro' => array(),
        );
        registrar_em($e, 'Sorteio preparado com a planilha “' . $planilha['arquivo'] . '”: ' . $n_eleg
            . ' pessoas concorrendo em ' . $n_lojas . ' lojas (impressão digital ' . $hash . ').');
        gravar_guardado($arquivo, $e);
        $e = ler_guardado($arquivo);
    } elseif ($e['impressao_digital'] !== $hash) {
        if (empty($e['sorteios'])) {
            $e['impressao_digital'] = $hash;
            registrar_em($e, 'Lista de participantes atualizada no servidor (nova impressão digital ' . $hash . ').');
            gravar_guardado($arquivo, $e);
        } else {
            $e['lista_mudou'] = true; // não grava: bloqueia novos sorteios até reiniciar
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

function estado_para_resposta($e)
{
    if (empty($e['sorteios'])) {
        $e['sorteios'] = new stdClass();
    }
    return $e;
}
