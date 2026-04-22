<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

if (!isset($_GET['UsuarioID']) || !is_numeric($_GET['UsuarioID'])) {
    echo json_encode(["success" => false, "message" => "UsuarioID no proporcionado."]);
    exit;
}

$usuarioID = intval($_GET['UsuarioID']);

// Configuramos la URL base para las imágenes de forma dinámica
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
$baseImgUrl = $protocol . $_SERVER['HTTP_HOST'] . "/AutoZenWeb/vehicles_images/";

try {
    $sql = "SELECT v.ID, v.Marca, v.Modelo, v.Ano, v.Kilometros, v.Precio, v.Ciudad,
                   v.Plazas, v.Transmision, v.imagenRuta
            FROM Favoritos f
            INNER JOIN Vehiculos v ON f.VehiculoID = v.ID
            WHERE f.UsuarioID = ?";

    $stmt = $db->prepare($sql);
    $stmt->execute([$usuarioID]);

    $vehiculosFavoritos = [];

    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        // Si la imagen existe, le ponemos la URL completa para el <img> de HTML
        if (!empty($row['imagenRuta'])) {
            $row['imagenRuta'] = $baseImgUrl . $row['imagenRuta'];
        }
        $vehiculosFavoritos[] = $row;
    }

    echo json_encode([
        "success" => true,
        "favoritos" => $vehiculosFavoritos
    ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}
?>