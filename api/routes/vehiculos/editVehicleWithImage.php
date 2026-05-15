<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

$id = isset($_POST['id']) ? intval($_POST['id']) : 0; 

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "ID de vehículo no válido para editar"]);
    exit;
}

try { 
    // Verificar que el coche existe
    $stmtCheck = $db->prepare("SELECT imagenRuta FROM Vehiculos WHERE ID = ?"); 
    $stmtCheck->execute([$id]); 
    $vehiculo = $stmtCheck->fetch(PDO::FETCH_ASSOC); 

    if (!$vehiculo) { 
        echo json_encode(["success" => false, "message" => "No se encontró el vehículo en la base de datos"]); 
        exit; 
    } 

    $imagenRuta = $vehiculo['imagenRuta']; 
    $dirLogico = __DIR__ . "/../../../public/vehicles_images/";

    // Si suben una imagen nueva
    if (isset($_FILES['v-imagen']) && $_FILES['v-imagen']['error'] === UPLOAD_ERR_OK) { 
        $nombreArchivo = time() . "_" . basename($_FILES['v-imagen']['name']); 
        $rutaDestino = $dirLogico . $nombreArchivo; 

        if (move_uploaded_file($_FILES['v-imagen']['tmp_name'], $rutaDestino)) { 
            // Borrar la vieja si existe
            if (!empty($vehiculo['imagenRuta'])) { 
                $oldFile = $dirLogico . $vehiculo['imagenRuta']; 
                if (is_file($oldFile)) @unlink($oldFile); 
            } 
            $imagenRuta = $nombreArchivo; 
        } 
    } 

    $sql = "UPDATE Vehiculos SET Marca=?, Modelo=?, Ano=?, Kilometros=?, Precio=?, Ciudad=?, Plazas=?, Transmision=?, imagenRuta=? WHERE ID=?"; 
    $stmt = $db->prepare($sql); 
    $stmt->execute([
        $_POST['v-marca'], $_POST['v-modelo'], $_POST['v-ano'], 
        $_POST['v-kilometros'], $_POST['v-precio'], $_POST['v-ciudad'], 
        $_POST['v-plazas'], $_POST['v-transmision'], $imagenRuta, $id
    ]); 

    echo json_encode(["success" => true, "message" => "Vehículo actualizado correctamente"]); 

} catch (PDOException $e) { 
    echo json_encode(["success" => false, "message" => $e->getMessage()]); 
}
?>