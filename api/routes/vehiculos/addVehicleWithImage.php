<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

try { 
    // 1) Recoger datos enviados por POST 
    $marca       = $_POST['marca'] ?? ''; 
    $modelo      = $_POST['modelo'] ?? ''; 
    $ano         = $_POST['ano'] ?? ''; 
    $kilometros  = $_POST['kilometros'] ?? ''; 
    $precio      = $_POST['precio'] ?? ''; 
    $ciudad      = $_POST['ciudad'] ?? ''; 
    $plazas      = $_POST['plazas'] ?? ''; 
    $transmision = $_POST['transmision'] ?? ''; 

    // 2) Validar campos obligatorios 
    if ($marca === '' || $modelo === '' || $ciudad === '' || $transmision === '') { 
        echo json_encode([ "success" => false, "message" => "Marca, modelo, ciudad y transmisión son obligatorios" ]); 
        exit; 
    } 

    // 3) Validar que se ha recibido una imagen 
    if (!isset($_FILES['imagen']) || $_FILES['imagen']['error'] !== UPLOAD_ERR_OK) { 
        echo json_encode([ "success" => false, "message" => "No se recibió la imagen correctamente" ]); 
        exit; 
    } 

    // 4) Guardar la imagen en la carpeta /vehicles_images/ 
    $nombreArchivo = time() . "_" . basename($_FILES['imagen']['name']); 
    // Usamos __DIR__ para que la ruta sea relativa al servidor actual
    $rutaDestino = __DIR__ . "/../../../vehicles_images/" . $nombreArchivo; 

    if (!move_uploaded_file($_FILES['imagen']['tmp_name'], $rutaDestino)) { 
        echo json_encode([ "success" => false, "message" => "Error al mover la imagen al directorio destino" ]); 
        exit; 
    } 

    // 5) Insertar en la base de datos (campo: imagenRuta)
    $sql = "INSERT INTO Vehiculos (Marca, Modelo, Ano, Kilometros, Precio, Ciudad, Plazas, Transmision, imagenRuta) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"; 
    $stmt = $db->prepare($sql); 
    $stmt->execute([ 
        $marca, 
        $modelo, 
        $ano !== '' ? $ano : null, 
        $kilometros !== '' ? $kilometros : null, 
        $precio !== '' ? $precio : null, 
        $ciudad, 
        $plazas !== '' ? $plazas : null, 
        $transmision, 
        $nombreArchivo 
    ]); 

    // 6) Respuesta de éxito 
    echo json_encode([ 
        "success" => true, 
        "message" => "Vehículo añadido correctamente", 
        "id" => $db->lastInsertId() 
    ]); 

} catch (PDOException $e) { 
    echo json_encode([ "success" => false, "message" => "Error al añadir el vehículo: " . $e->getMessage() ]); 
}
?>