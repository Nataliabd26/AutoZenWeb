<?php

require_once "../../config/cors.php";        // Permisos web
require_once "../../config/conexion.php";    // Base de datos
require_once "../../vendor/autoload.php";    // Carga PHPMailer automáticamente

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

function enviarcorreo($direcciondeenvio, $asunto, $cuerpodecorreo) {
    $mail = new PHPMailer(true);

    try {
        // Configuración de tu nuevo Sandbox en Mailtrap
        $mail->isSMTP();
        $mail->Host = "sandbox.smtp.mailtrap.io"; 
        $mail->SMTPAuth = true;
        $mail->Username = "acff4735d3f603"; 
        $mail->Password = "aa19ac564c183d"; 
        $mail->Port = 2525; 
        $mail->SMTPSecure = "tls"; 
        
        // Corrección de caracteres para tildes y eñes
        $mail->CharSet = 'UTF-8';
        $mail->Encoding = 'base64';

        $mail->setFrom("no-reply@autozen.es", "AutoZen Soporte (simulado)");
        $mail->addAddress($direcciondeenvio, "Usuario");

        $mail->isHTML(true);
        $mail->Subject = $asunto;
        $mail->Body = $cuerpodecorreo;

        $mail->send();
        
        // IMPORTANTE: NO HACER ECHO AQUÍ. Retornamos true para que el flujo de PHP siga limpio.
        return true; 
    } catch (Exception $e) {
        error_log("Error al enviar correo: " . $mail->ErrorInfo);
        // Tampoco hacemos echo en el error para no romper el JSON de respuesta
        return false;
    }
}
?>