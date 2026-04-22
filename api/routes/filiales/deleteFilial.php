<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// Recuperar el ID de la filial
$id_filial = isset($_GET['id']) ? $_GET['id'] : null;

if (!$id_filial) {
    echo json_encode(["success" => false, "message" => "ID no proporcionado"]);
    exit;
}

try {
    $sql = "DELETE FROM Filiales WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute([$id_filial]);

    echo json_encode(["success" => true, "message" => "Filial eliminada correctamente"]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error al eliminar: " . $e->getMessage()]);
}