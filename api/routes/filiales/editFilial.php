<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// Recuperar los parámetros vía POST
$id_filial = isset($_POST['id']) ? $_POST['id'] : null;
$nombre    = isset($_POST['nombre']) ? $_POST['nombre'] : '';
$direccion = isset($_POST['direccion']) ? $_POST['direccion'] : '';
$ciudad    = isset($_POST['ciudad']) ? $_POST['ciudad'] : '';
$telefono  = isset($_POST['telefono']) ? $_POST['telefono'] : '';

if (!$id_filial) {
    echo json_encode(["success" => false, "message" => "ID no proporcionado"]);
    exit;
}

try {
    $sql = "UPDATE Filiales SET nombre = ?, direccion = ?, ciudad = ?, telefono = ? WHERE id = ?";
    $stmt = $db->prepare($sql);
    $stmt->execute([$nombre, $direccion, $ciudad, $telefono, $id_filial]);

    echo json_encode(["success" => true, "message" => "Filial actualizada correctamente"]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error al actualizar: " . $e->getMessage()]);
}