<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { 
    http_response_code(405); 
    echo json_encode(["success" => false, "message" => "Método no permitido"]); 
    exit; 
} 

$idVehiculo = isset($_POST['id']) ? (int) $_POST['id'] : 0; 
$rol = $_POST['rol_solicitante'] ?? ''; 
$idFilialSolicitante = isset($_POST['id_filial_solicitante']) ? (int) $_POST['id_filial_solicitante'] : 0; 

if ($idVehiculo <= 0 || !$rol) { 
    http_response_code(400); 
    echo json_encode(["success" => false, "message" => "Parámetros inválidos"]); 
    exit; 
} 

// Obtener datos del vehículo para validar y borrar imagen física
$stmt = $db->prepare("SELECT Ciudad, imagenRuta FROM Vehiculos WHERE ID = ?"); 
$stmt->execute([$idVehiculo]); 
$vehiculo = $stmt->fetch(PDO::FETCH_ASSOC); 

if (!$vehiculo) { 
    http_response_code(404); 
    echo json_encode(["success" => false, "message" => "Vehículo no encontrado"]); 
    exit; 
} 

// Validar permisos según rol
if ($rol === 'administrador_filial') { 
    $stmtF = $db->prepare("SELECT Ciudad FROM Filiales WHERE ID = ?"); 
    $stmtF->execute([$idFilialSolicitante]); 
    $filial = $stmtF->fetch(PDO::FETCH_ASSOC); 

    if (!$filial || $filial['Ciudad'] !== $vehiculo['Ciudad']) { 
        http_response_code(403); 
        echo json_encode(["success" => false, "message" => "No puedes eliminar vehículos de otra filial"]); 
        exit; 
    } 
} elseif ($rol !== 'administrador') { 
    http_response_code(403); 
    echo json_encode(["success" => false, "message" => "Rol no autorizado"]); 
    exit; 
} 

// Eliminar vehículo 
try {
    $db->beginTransaction(); 
    $stmtDel = $db->prepare("DELETE FROM Vehiculos WHERE ID = ?"); 
    $stmtDel->execute([$idVehiculo]); 
    
    // Solo si el borrado en la BD fue exitoso, procedemos con la imagen
    if ($stmtDel->rowCount() > 0) {
        $db->commit(); 

        // Borrar imagen física
        if (!empty($vehiculo['imagenRuta'])) { 
            // Usamos realpath para asegurar que la ruta sea válida
            $baseDir = realpath(__DIR__ . "/../../../../public/vehicles_images/"); 
            $nombreImagen = basename($vehiculo['imagenRuta']); // Solo el nombre del archivo
            $rutaCompleta = $baseDir . DIRECTORY_SEPARATOR . $nombreImagen;

            if (is_file($rutaCompleta)) { 
                unlink($rutaCompleta); 
            } 
        } 
        echo json_encode(["success" => true, "message" => "Vehículo eliminado correctamente"]);
    } else {
        throw new Exception("No se pudo eliminar el registro de la base de datos");
    }

} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>