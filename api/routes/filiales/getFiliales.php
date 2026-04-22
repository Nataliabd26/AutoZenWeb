<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    // Seleccionamos los campos relevantes de la tabla
    $sql = "SELECT ID, Nombre, Direccion, Ciudad, Encargado, Telefono, Email, FechaCreacion
            FROM Filiales ORDER BY Nombre ASC";
    $stmt = $db->prepare($sql);
    $stmt->execute();

    $filiales = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(["success" => true, "filiales" => $filiales]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error al obtener filiales."]);
}