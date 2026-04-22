<?php 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

// Obtener los valores de los atributos del vehículo a través de la URL (GET)
$marca = $_GET['marca'] ?? '';
$modelo = $_GET['modelo'] ?? '';
$ano = $_GET['ano'] ?? null;
$kilometros = $_GET['kilometros'] ?? null;
$precio = $_GET['precio'] ?? null;
$ciudad = $_GET['ciudad'] ?? '';
$plazas = $_GET['plazas'] ?? null;
$transmision = $_GET['transmision'] ?? '';

try {
    // Consulta SQL con marcadores de posición (?) 
    $sql = "INSERT INTO Vehiculos (Marca, Modelo, Ano, Kilometros, Precio, Ciudad, Plazas, Transmision) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)"; 

    $consulta = $db->prepare($sql);
    $consulta->execute(array($marca, $modelo, $ano, $kilometros, $precio, $ciudad, $plazas, $transmision)); 

    header('Content-Type: application/json'); 
    echo json_encode(["message" => "Vehículo añadido correctamente"]); 
} catch (PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}
?>