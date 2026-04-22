<?php
// api/v1/test_db.php
require_once "../config/conexion.php";

$respuesta = [];

try {
    // 1. Verificamos conexión
    // 2. Intentamos contar cuántos vehículos hay en la base de datos
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM Vehiculos");
    $row = $stmt->fetch();
    
    $respuesta = [
        "status" => "success",
        "message" => "Conexión exitosa a AutoZenWeb",
        "datos_prueba" => [
            "total_vehiculos" => $row['total'],
            "servidor" => "Localhost via PDO"
        ]
    ];
} catch (PDOException $e) {
    $respuesta = [
        "status" => "error",
        "message" => "Error de base de datos: " . $e->getMessage()
    ];
}

header('Content-Type: application/json');
//echo json_encode($respuesta);