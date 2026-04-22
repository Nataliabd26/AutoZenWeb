<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

$idMensaje = isset($_POST['id_mensaje']) ? (int)$_POST['id_mensaje'] : 0;
$emailDestino = $_POST['email_destino'] ?? '';
$contenido = $_POST['contenido'] ?? '';

if ($idMensaje <= 0 || empty($emailDestino) || empty($contenido)) {
    echo json_encode(["success" => false, "message" => "Datos incompletos."]);
    exit;
}

try {
    $sql = "INSERT INTO respuestas_asesor (ID_mensaje, Email_destino, Contenido, Fecha) VALUES (?, ?, ?, NOW())";
    $stmt = $db->prepare($sql);
    $stmt->execute([$idMensaje, $emailDestino, $contenido]);

    echo json_encode(["success" => true, "message" => "Respuesta enviada correctamente."]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}