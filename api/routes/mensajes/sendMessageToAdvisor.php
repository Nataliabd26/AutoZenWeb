<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

$email     = isset($_POST['email']) ? trim($_POST['email']) : '';
$idUsuario = isset($_POST['id_usuario']) ? (int)$_POST['id_usuario'] : 0;
$asunto    = isset($_POST['asunto']) ? trim($_POST['asunto']) : '';
$mensaje   = isset($_POST['mensaje']) ? trim($_POST['mensaje']) : '';

if ($email === '' || $idUsuario <= 0 || $asunto === '' || $mensaje === '') {
    echo json_encode(["success" => false, "message" => "Datos incompletos."]);
    exit;
}

try {
    $sql = "INSERT INTO mensajes_cliente (ID_usuario, Email, Asunto, Mensaje) VALUES (?, ?, ?, ?)";
    $stmt = $db->prepare($sql);
    $stmt->execute([$idUsuario, $email, $asunto, $mensaje]);

    echo json_encode(["success" => true, "message" => "Mensaje enviado correctamente."]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}
