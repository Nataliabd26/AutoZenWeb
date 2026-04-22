<?php
// Cargamos permisos y conexión (subiendo 2 niveles)
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// Capturamos los datos JSON enviados desde el fetch
$data = json_decode(file_get_contents("php://input"));

if (!isset($data->UsuarioID) || !isset($data->VehiculoID)) {
    echo json_encode([
        "success" => false,
        "message" => "Parámetros incompletos. Se requiere UsuarioID y VehiculoID."
    ]);
    exit;
}

$usuarioID = intval($data->UsuarioID);
$vehiculoID = intval($data->VehiculoID);

try {
    // Verificamos duplicados
    $sqlCheck = "SELECT COUNT(*) FROM Favoritos WHERE UsuarioID = ? AND VehiculoID = ?";
    $checkStmt = $db->prepare($sqlCheck);
    $checkStmt->execute([$usuarioID, $vehiculoID]);

    if ($checkStmt->fetchColumn() > 0) {
        echo json_encode([
            "success" => false,
            "message" => "Este vehículo ya está marcado como favorito."
        ]);
        exit;
    }

    // Insertamos
    $sqlInsert = "INSERT INTO Favoritos (UsuarioID, VehiculoID) VALUES (?, ?)";
    $insertStmt = $db->prepare($sqlInsert);
    $insertStmt->execute([$usuarioID, $vehiculoID]);

    echo json_encode([
        "success" => true,
        "message" => "Vehículo añadido a favoritos correctamente."
    ]);

} catch (PDOException $e) {
    echo json_encode([
        "success" => false,
        "message" => "Error en la base de datos: " . $e->getMessage()
    ]);
}
?>