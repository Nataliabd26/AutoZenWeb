<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: application/json; charset=utf-8');

// Configuración de URL base para imágenes dinámica
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
$baseImgUrl = $protocol . $_SERVER['HTTP_HOST'] . "/AutoZenWeb/AutoZenWeb/vehicles_images/";

// Verifica si se recibió UsuarioID
if (isset($_POST['UsuarioID'])) {
    $usuarioID = $_POST['UsuarioID'];

    try {
        $query = "
            SELECT r.ID,
                   r.UsuarioID AS UsuarioID,
                   r.FechaInicio, r.HoraInicio, r.FechaFin, r.HoraFin,
                   r.VehiculoID,
                   CONCAT(v.Marca, ' ', v.Modelo) AS MarcaModelo,
                   v.imagenRuta
            FROM Reservas r
            INNER JOIN Vehiculos v ON r.VehiculoID = v.ID
            WHERE r.UsuarioID = :usuarioID
        ";

        $stmt = $db->prepare($query);
        $stmt->bindParam(':usuarioID', $usuarioID, PDO::PARAM_INT);
        $stmt->execute();

        $reservas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Ajustamos la URL de la imagen para la web
        foreach ($reservas as &$reserva) {
            if (!empty($reserva['imagenRuta'])) {
                $reserva['ImagenUrl'] = $baseImgUrl . $reserva['imagenRuta'];
            } else {
                $reserva['ImagenUrl'] = null;
            }
            unset($reserva['imagenRuta']); // Limpiamos el campo crudo
        }

        echo json_encode($reservas);

    } catch (PDOException $e) {
        echo json_encode(["error" => "Error al obtener reservas: " . $e->getMessage()]);
    }
} else {
    echo json_encode(["error" => "UsuarioID no proporcionado"]);
}