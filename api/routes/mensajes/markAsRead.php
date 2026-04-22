<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

$id = isset($_POST['id']) ? (int)$_POST['id'] : 0;

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "ID inválido."]);
    exit;
}

try {
    $sql = "UPDATE mensajes_cliente SET Leido = TRUE WHERE ID = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute([$id]);

    echo json_encode(["success" => true, "message" => "Mensaje marcado como leído."]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}