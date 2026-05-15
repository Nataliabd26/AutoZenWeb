<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

try { 
    // 1) Recoger datos del FormData
    $marca       = $_POST['marca'] ?? ''; 
    $modelo      = $_POST['modelo'] ?? ''; 
    $ano         = $_POST['ano'] ?? null; 
    $kilometros  = $_POST['kilometros'] ?? 0; 
    $precio      = $_POST['precio'] ?? 0; 
    $ciudad      = $_POST['ciudad'] ?? ''; 
    $plazas      = $_POST['plazas'] ?? 5; 
    $transmision = $_POST['transmision'] ?? 'Manual';

    // 2) Validar campos mínimos
    if (empty($marca) || empty($modelo) || empty($ciudad)) { 
        echo json_encode([ "success" => false, "message" => "Marca, modelo y ciudad son obligatorios" ]); 
        exit; 
    } 

    // 3) Manejar la imagen
    $nombreArchivo = null;
    // El frontend envía el archivo bajo el name "imagen"
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $nombreOriginal = basename($_FILES['imagen']['name']);
        // Limpiamos el nombre y añadimos prefijo para evitar duplicados
        $extension = pathinfo($nombreOriginal, PATHINFO_EXTENSION);
        $nombreLimpio = preg_replace("/[^a-zA-Z0-9]/", "_", pathinfo($nombreOriginal, PATHINFO_FILENAME));
        $nombreArchivo = time() . "_" . $nombreLimpio . "." . $extension; 
        
        $directorioDestino = __DIR__ . "/../../../public/vehicles_images/";
        
        if (!is_dir($directorioDestino)) {
            mkdir($directorioDestino, 0777, true);
        }

        if (!move_uploaded_file($_FILES['imagen']['tmp_name'], $directorioDestino . $nombreArchivo)) { 
            echo json_encode(["success" => false, "message" => "Error al guardar el archivo físico"]); 
            exit; 
        } 
    }

    // 4) INSERTAR en la BD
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