<?php
// Cargamos la lógica de envío
require_once 'correo.php';

// Al ser una prueba, enviamos el correo y mostramos el resultado
$resultado = enviarcorreo("test@ejemplo.com", "Prueba de correo", "Este es un <b>correo de prueba</b> usando Mailtrap y PHPMailer.");

header('Content-Type: application/json; charset=utf-8');

if ($resultado) {
    echo json_encode(["status" => "success", "message" => "Email enviado (simulado a Mailtrap)"]);
} else {
    echo json_encode(["status" => "error", "message" => "No se pudo enviar el correo"]);
}
?>