<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { 
    echo json_encode(["success" => false, "message" => "Método no permitido"]); 
    exit; 
} 

$idVehiculo = isset($_POST['id']) ? (int) $_POST['id'] : 0; 
// Hacemos que el rol sea opcional para el admin global o le damos un valor por defecto
$rol = $_POST['rol_solicitante'] ?? 'administrador'; 

if ($idVehiculo <= 0) { 
    echo json_encode(["success" => false, "message" => "ID de vehículo inválido"]); 
    exit; 
} 

// 1. Obtener datos antes de borrar para saber qué imagen eliminar
$stmt = $db->prepare("SELECT imagenRuta FROM Vehiculos WHERE ID = ?"); 
$stmt->execute([$idVehiculo]); 
$vehiculo = $stmt->fetch(PDO::FETCH_ASSOC); 

if (!$vehiculo) {
    echo json_encode(["success" => false, "message" => "Vehículo no encontrado"]); 
    exit; 
}

try {
    $db->beginTransaction(); 
    
    // 2. Eliminar de la base de datos
    $stmtDel = $db->prepare("DELETE FROM Vehiculos WHERE ID = ?"); 
    $stmtDel->execute([$idVehiculo]); 
    
    $db->commit(); 

    // 3. Borrar imagen física si existe y no es la default
    if (!empty($vehiculo['imagenRuta']) && $vehiculo['imagenRuta'] !== 'car.png') { 
        $baseDir = __DIR__ . "/../../../public/vehicles_images/";
        $rutaCompleta = $baseDir . $vehiculo['imagenRuta'];

        if (file_exists($rutaCompleta)) { 
            unlink($rutaCompleta); 
        } 
    } 

    echo json_encode(["success" => true, "message" => "Vehículo eliminado correctamente"]);

} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}
?>