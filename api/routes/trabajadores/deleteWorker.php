<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

session_start();
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['rol']) && isset($_POST['rol_solicitante'])) {
    $_SESSION['rol'] = $_POST['rol_solicitante'];
}

if (($_SESSION['rol'] ?? null) !== 'administrador') {
    echo json_encode(["success" => false, "message" => "Acceso denegado."]);
    exit;
}

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;

try {
    $stmtDelete = $db->prepare("DELETE FROM Trabajadores WHERE ID = ?");
    $stmtDelete->execute([$id]);

    echo json_encode(["success" => true, "message" => "Trabajador eliminado correctamente."]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}