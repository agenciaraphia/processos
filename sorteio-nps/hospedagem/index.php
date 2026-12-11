<?php
/* Entrada do sorteio: pede a senha e, depois do login, mostra o sorteador. */
define('SORTEIO', 1);
require __DIR__ . '/inc/nucleo.php';
iniciar_sessao();

header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');

if (isset($_GET['sair'])) {
    $_SESSION = array();
    session_destroy();
    header('Location: index.php');
    exit;
}

$erro = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['senha'])) {
    if (senha_confere((string) $_POST['senha'])) {
        session_regenerate_id(true);
        $_SESSION['ok'] = true;
        csrf();
        header('Location: index.php');
        exit;
    }
    sleep(2); // dificulta tentativas em sequência
    $erro = 'Senha incorreta. Tente de novo.';
}

if (!logado()) {
    $pagina = file_get_contents(__DIR__ . '/inc/login.html');
    echo str_replace('{{ERRO}}', $erro ? '<p class="erro" role="alert">' . htmlspecialchars($erro, ENT_QUOTES, 'UTF-8') . '</p>' : '', $pagina);
    exit;
}

$pagina = file_get_contents(__DIR__ . '/inc/app.html');
echo str_replace('{{CSRF}}', htmlspecialchars(csrf(), ENT_QUOTES, 'UTF-8'), $pagina);
