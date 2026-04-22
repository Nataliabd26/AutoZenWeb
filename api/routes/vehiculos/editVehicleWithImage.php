<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { 
    http_response_code(405); 
    echo json_encode(["success" => false, "message" => "Método no permitido"]); 
    exit; 
} 

$id = isset($_POST['id']) ? intval($_POST['id']) : 0; 
$marca = $_POST['marca'] ?? ''; 
$modelo = $_POST['modelo'] ?? ''; 
$ano = $_POST['ano'] ?? ''; 
$kilometros = $_POST['kilometros'] ?? ''; 
$precio = $_POST['precio'] ?? ''; 
$ciudad = $_POST['ciudad'] ?? ''; 
$plazas = $_POST['plazas'] ?? ''; 
$transmision = $_POST['transmision'] ?? ''; 
$rol = $_POST['rol_solicitante'] ?? ''; 
$idFilialSolicitante = isset($_POST['id_filial_solicitante']) ? (int) $_POST['id_filial_solicitante'] : 0; 

try { 
    // Verificar existencia del vehículo
    $stmtCheck = $db->prepare("SELECT Ciudad, imagenRuta FROM Vehiculos WHERE ID = ?"); 
    $stmtCheck->execute([$id]); 
    $vehiculo = $stmtCheck->fetch(PDO::FETCH_ASSOC); 

    if (!$vehiculo) { 
        echo json_encode(["success" => false, "message" => "Vehículo no encontrado"]); 
        exit; 
    } 

    // Manejo de nueva imagen (opcional) 
    $imagenRuta = $vehiculo['imagenRuta']; 
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) { 
        $nombreArchivo = time() . "_" . basename($_FILES['imagen']['name']); 
        $rutaDestino = __DIR__ . "/../../../vehicles_images/" . $nombreArchivo; 

        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $rutaDestino)) { 
            // Borrar imagen antigua si existe
            if (!empty($vehiculo['imagenRuta'])) { 
                $oldFile = __DIR__ . "/../../../vehicles_images/" . $vehiculo['imagenRuta']; 
                if (is_file($oldFile)) @unlink($oldFile); 
            } 
            $imagenRuta = $nombreArchivo; 
        } 
    } 

    $sql = "UPDATE Vehiculos SET Marca=?, Modelo=?, Ano=?, Kilometros=?, Precio=?, Ciudad=?, Plazas=?, Transmision=?, imagenRuta=? WHERE ID=?"; 
    $stmt = $db->prepare($sql); 
    $stmt->execute([$_POST['marca'], $_POST['modelo'], $_POST['ano'], $_POST['kilometros'], $_POST['precio'], $_POST['ciudad'], $_POST['plazas'], $_POST['transmision'], $imagenRuta, $id]); 

    echo json_encode(["success" => true, "message" => "Vehículo actualizado correctamente"]); 

} catch (PDOException $e) { 
    echo json_encode(["success" => false, "message" => $e->getMessage()]); 
}
?>