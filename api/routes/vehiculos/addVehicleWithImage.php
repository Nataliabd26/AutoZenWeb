<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

try { 
    // 1) Recoger datos (vienen con prefijo v- desde el JS)
    $marca       = $_POST['v-marca'] ?? ''; 
    $modelo      = $_POST['v-modelo'] ?? ''; 
    $ano         = $_POST['v-ano'] ?? null; 
    $kilometros  = $_POST['v-kilometros'] ?? null; 
    $precio      = $_POST['v-precio'] ?? 0; 
    $ciudad      = $_POST['v-ciudad'] ?? ''; 
    $plazas      = $_POST['v-plazas'] ?? 5; 
    $transmision = $_POST['v-transmision'] ?? 'Manual'; 

    // 2) Validar campos mínimos
    if (empty($marca) || empty($modelo) || empty($ciudad)) { 
        echo json_encode([ "success" => false, "message" => "Marca, modelo y ciudad son obligatorios" ]); 
        exit; 
    } 

    // 3) Manejar la imagen
    $nombreArchivo = null;
    if (isset($_FILES['v-imagen']) && $_FILES['v-imagen']['error'] === UPLOAD_ERR_OK) { 
        $nombreArchivo = time() . "_" . basename($_FILES['v-imagen']['name']); 
        $rutaDestino = __DIR__ . "/../../../public/vehicles_images/" . $nombreArchivo; 

        if (!move_uploaded_file($_FILES['v-imagen']['tmp_name'], $rutaDestino)) { 
            echo json_encode([ "success" => false, "message" => "Error al mover la imagen al servidor" ]); 
            exit; 
        } 
    } 

    // 4) INSERTAR (Sin buscar ID previo)
    $sql = "INSERT INTO Vehiculos (Marca, Modelo, Ano, Kilometros, Precio, Ciudad, Plazas, Transmision, imagenRuta) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"; 
    $stmt = $db->prepare($sql); 
    $stmt->execute([$marca, $modelo, $ano, $kilometros, $precio, $ciudad, $plazas, $transmision, $nombreArchivo]); 

    echo json_encode([ 
        "success" => true, 
        "message" => "Vehículo registrado correctamente", 
        "id" => $db->lastInsertId() 
    ]); 

} catch (PDOException $e) { 
    echo json_encode([ "success" => false, "message" => "Error de BD: " . $e->getMessage() ]); 
}
?>