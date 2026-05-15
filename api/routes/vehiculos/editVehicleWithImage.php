<?php
header('Content-Type: application/json; charset=utf-8');
require_once "../../config/cors.php";
require_once "../../config/conexion.php";

try {
    // 1. Recoger datos
    $id          = $_POST['id'] ?? null;
    $marca       = $_POST['marca'] ?? '';
    $modelo      = $_POST['modelo'] ?? '';
    $ano         = $_POST['ano'] ?? null;
    $kilometros  = $_POST['kilometros'] ?? 0;
    $precio      = $_POST['precio'] ?? 0;
    $ciudad      = $_POST['ciudad'] ?? '';
    $plazas      = $_POST['plazas'] ?? 5;
    $transmision = $_POST['transmision'] ?? 'Manual';

    if (!$id) {
        echo json_encode(["success" => false, "message" => "ID no proporcionado"]);
        exit;
    }

    // 2. Obtener la imagen actual por si no se sube una nueva
    $sqlImg = "SELECT imagenRuta FROM Vehiculos WHERE ID = ?";
    $stmtImg = $db->prepare($sqlImg);
    $stmtImg->execute([$id]);
    $vehiculoActual = $stmtImg->fetch(PDO::FETCH_ASSOC);
    $nombreArchivo = $vehiculoActual['imagenRuta'] ?? null;

    // 3. Manejar nueva imagen (solo si el usuario seleccionó una)
    if (isset($_FILES['imagen']) && $_FILES['imagen']['error'] === UPLOAD_ERR_OK) {
        $nombreOriginal = basename($_FILES['imagen']['name']);
        $extension = pathinfo($nombreOriginal, PATHINFO_EXTENSION);
        $nombreLimpio = preg_replace("/[^a-zA-Z0-9]/", "_", pathinfo($nombreOriginal, PATHINFO_FILENAME));
        $nuevoNombre = time() . "_" . $nombreLimpio . "." . $extension;
        
        $directorioDestino = __DIR__ . "/../../../public/vehicles_images/";
        if (!is_dir($directorioDestino)) mkdir($directorioDestino, 0777, true);

        if (move_uploaded_file($_FILES['imagen']['tmp_name'], $directorioDestino . $nuevoNombre)) {
            // Si se subió bien la nueva, actualizamos la variable para la BD
            $nombreArchivo = $nuevoNombre;
            
            // Opcional: Borrar la imagen antigua del servidor si no es la default
            if ($vehiculoActual['imagenRuta'] && file_exists($directorioDestino . $vehiculoActual['imagenRuta'])) {
                // unlink($directorioDestino . $vehiculoActual['imagenRuta']); 
            }
        } else {
            echo json_encode(["success" => false, "message" => "Error al mover la nueva imagen"]);
            exit;
        }    
    }

    // 4. Actualizar Base de Datos
    $sql = "UPDATE Vehiculos SET 
            Marca = ?, Modelo = ?, Ano = ?, Kilometros = ?, 
            Precio = ?, Ciudad = ?, Plazas = ?, Transmision = ?, 
            imagenRuta = ? 
            WHERE ID = ?";
            
    $stmt = $db->prepare($sql);
    $stmt->execute([
        $marca, $modelo, $ano, $kilometros, 
        $precio, $ciudad, $plazas, $transmision, 
        $nombreArchivo, $id
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Vehículo actualizado correctamente"
    ]);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error de BD: " . $e->getMessage()]);
}
?>