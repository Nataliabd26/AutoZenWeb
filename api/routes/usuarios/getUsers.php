<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    // Consulta SQL para obtener todos los usuarios
    $sql = "SELECT * FROM Usuarios";
    $stmt = $db->prepare($sql);
    $stmt->execute();

    // Recuperar todos los usuarios en formato de array asociativo
    $usuarios = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($usuarios, JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    echo json_encode(["error" => "Error: " . $e->getMessage()]);
}