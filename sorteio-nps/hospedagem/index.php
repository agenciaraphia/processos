<?php
/* Entrada do sorteio: página aberta, qualquer pessoa com o link pode sortear. */
define('SORTEIO', 1);
require __DIR__ . '/inc/nucleo.php';
iniciar_sessao();

header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');

$pagina = file_get_contents(__DIR__ . '/inc/app.html');
echo str_replace('{{CSRF}}', htmlspecialchars(csrf(), ENT_QUOTES, 'UTF-8'), $pagina);
