<?php

require_once "../../config/cors.php";        // Permisos web
require_once "../../config/conexion.php";    // Base de datos
require_once "../../vendor/autoload.php";    // Carga PHPMailer automáticamente

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

function enviarcorreo($direcciondeenvio, $asunto, $cuerpodecorreo) {
    // Nota: Eliminamos el require duplicado que tenías aquí dentro para evitar conflictos
    $mail = new PHPMailer(true);

    try {
        // Configuración del servidor SMTP del Sandbox en Mailtrap
        $mail->isSMTP();
        $mail->Host = "sandbox.smtp.mailtrap.io"; 
        $mail->SMTPAuth = true;
        $mail->Username = "acff4735d3f603"; 
        $mail->Password = "aa19ac564c183d"; 
        $mail->Port = 2525; 
        $mail->SMTPSecure = "tls"; 
        
        // --- CORRECCIÓN CRÍTICA DE UTFs (Evita caracteres rotos en Mailtrap) ---
        $mail->CharSet = 'UTF-8';
        $mail->Encoding = 'base64';
        // ----------------------------------------------------------------------
        
        $mail->setFrom("no-reply@autozen.es", "AutoZen Soporte (simulado)");
        $mail->addAddress($direcciondeenvio, "Usuario");

        $mail->isHTML(true);
        $mail->Subject = $asunto;
        $mail->Body = $cuerpodecorreo;

        $mail->send();
        return true; // Retorna true si el envío fue exitoso
    } catch (Exception $e) {
        error_log("Error al enviar correo: " . $mail->ErrorInfo);
        return false; // Retorna false si hubo un problema
    }
}
?>