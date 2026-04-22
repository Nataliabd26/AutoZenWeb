<?php 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

$id          = $_POST['id'] ?? null; 
$marca       = $_POST['marca'] ?? ''; 
$modelo      = $_POST['modelo'] ?? ''; 
$ano         = $_POST['ano'] ?? ''; 
$kilometros  = $_POST['kilometros'] ?? ''; 
$precio      = $_POST['precio'] ?? ''; 
$ciudad      = $_POST['ciudad'] ?? ''; 
$plazas      = $_POST['plazas'] ?? ''; 
$transmision = $_POST['transmision'] ?? ''; 

try {
    // Consulta SQL para actualizar solo datos de texto
    $sql = "UPDATE Vehiculos SET Marca = ?, Modelo = ?, Ano = ?, Kilometros = ?, Precio = ?, Ciudad = ?, Plazas = ?, Transmision = ? WHERE ID = ?"; 
    $stmt = $db->prepare($sql); 

    $stmt->execute([$marca, $modelo, $ano, $kilometros, $precio, $ciudad, $plazas, $transmision, $id]); 

    header('Content-Type: application/json'); 
    echo json_encode(["success" => true, "message" => "Vehículo actualizado correctamente"]); 
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>