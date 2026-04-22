<?php

require_once "../../config/cors.php";        // Permisos web
require_once "../../config/conexion.php";    // Base de datos
require_once "../../vendor/autoload.php";    // Carga PHPMailer automáticamente

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

function enviarcorreo($direcciondeenvio, $asunto, $cuerpodecorreo) {
    require "../vendor/autoload.php";

    $mail = new PHPMailer(true);

    try {
        // Configuración del servidor SMTP de Mailtrap
        $mail->isSMTP();
        $mail->Host = "sandbox.smtp.mailtrap.io"; 
        $mail->SMTPAuth = true;
        $mail->Username = "165326a4bd25fe"; 
        $mail->Password = "01bc2e6cdc0ce9"; 
        $mail->Port = 2525; 
        $mail->SMTPSecure = "tls"; 
        
        $mail->setFrom("no-reply@autozen.es", "AutoZen Soporte (simulado)");
        $mail->addAddress($direcciondeenvio, "Usuario");

        $mail->isHTML(true);
        $mail->Subject = $asunto;
        $mail->Body = $cuerpodecorreo;

        $mail->send();
        echo "Email enviado (simulado a Mailtrap)";
    } catch (Exception $e) {
        error_log("Error al enviar correo: " . $mail->ErrorInfo);
        echo "Error al enviar el correo: " . $mail->ErrorInfo;
    }
}
?>
