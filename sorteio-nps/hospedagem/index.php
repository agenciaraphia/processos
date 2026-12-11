<?php
/* Entrada do sorteio. Página pública: qualquer pessoa acompanha.
   Quem abre …/?organizador=CHAVE vira organizador(a) e pode sortear. */
define('SORTEIO', 1);
require __DIR__ . '/inc/nucleo.php';
iniciar_sessao();

header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');

if (isset($_GET['organizador'])) {
    if (chave_confere($_GET['organizador'])) {
        session_regenerate_id(true);
        $_SESSION['org'] = true;
        csrf();
    }
    header('Location: index.php'); // tira a chave da barra de endereço (útil em transmissão)
    exit;
}
if (isset($_GET['sair'])) {
    $_SESSION = array();
    session_destroy();
    header('Location: index.php');
    exit;
}

$pagina = file_get_contents(__DIR__ . '/inc/app.html');
echo strtr($pagina, array(
    '{{CSRF}}' => htmlspecialchars(csrf(), ENT_QUOTES, 'UTF-8'),
    '{{PAPEL}}' => organizador() ? 'organizador' : 'publico',
));
