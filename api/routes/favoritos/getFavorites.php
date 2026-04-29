<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

if (!isset($_GET['UsuarioID']) || !is_numeric($_GET['UsuarioID'])) {
    echo json_encode(["success" => false, "message" => "ID no válido"]);
    exit;
}

$usuarioID = intval($_GET['UsuarioID']);

// --- CAMBIO AQUÍ: Añadimos la carpeta doble AutoZenWeb/AutoZenWeb ---
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
$host = $_SERVER['HTTP_HOST'];
// Ajustado a tu estructura real de carpetas
$baseImgUrl = $protocol . $host . "/AutoZenWeb/AutoZenWeb/vehicles_images/";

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
        if (!empty($row['imagenRuta'])) {
            // Limpiamos el nombre 
            $soloNombre = basename(trim($row['imagenRuta']));
            // Resultado: http://localhost/AutoZenWeb/AutoZenWeb/vehicles_images/archivo.jpg
            $row['imagenRuta'] = $baseImgUrl . $soloNombre;
        }
        $vehiculosFavoritos[] = $row;
    }

    echo json_encode([
        "success" => true,
        "favoritos" => $vehiculosFavoritos
    ]);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}