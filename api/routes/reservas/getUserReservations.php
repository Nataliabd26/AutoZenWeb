<?php
ob_clean();
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

// Activar errores para depuración
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json; charset=utf-8');

// Configuración de URL base para imágenes dinámica
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
$baseImgUrl = $protocol . $_SERVER['HTTP_HOST'] . "/AutoZenWeb/AutoZenWeb/vehicles_images/";
/**
 * RECEPCIÓN DE DATOS:
 * Intentamos leer primero desde el cuerpo de la petición (JSON)
 * y, en caso de no existir, desde $_POST tradicional.
 */
$json = file_get_contents("php://input");
$data = json_decode($json, true);

$usuarioID = $data['UsuarioID'] ?? ($_POST['UsuarioID'] ?? null);

if ($usuarioID) {
    try {
        // Consulta SQL utilizando un JOIN para traer el nombre del vehículo y la ruta de imagen
        $query = "
        SELECT 
            r.ID, 
            r.UsuarioID, 
            r.FechaInicio, 
            r.HoraInicio, 
            r.FechaFin, 
            r.HoraFin,
            r.VehiculoID, 
            r.MetodoPago, 
            r.ImporteTotal,
            CONCAT(v.Marca, ' ', v.Modelo) AS MarcaModelo,
            v.imagenRuta
        FROM Reservas r
        INNER JOIN Vehiculos v ON r.VehiculoID = v.ID
        WHERE r.UsuarioID = :usuarioID
        ORDER BY r.FechaInicio DESC
        ";

        $stmt = $db->prepare($query);
        $stmt->bindParam(':usuarioID', $usuarioID, PDO::PARAM_INT);
        $stmt->execute();

        $reservas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Procesamiento de las URLs de las imágenes
        foreach ($reservas as &$reserva) {
            if (!empty($reserva['imagenRuta'])) {
                // Limpiamos posibles barras invertidas o espacios
                $nombreImagen = trim($reserva['imagenRuta']);
                $reserva['ImagenUrl'] = $baseImgUrl . $nombreImagen;
            } else {
                $reserva['ImagenUrl'] = $baseImgUrl . 'default_car.png'; // Imagen por defecto
            }
            // Eliminamos la ruta interna para no exponer estructura de archivos del servidor
            unset($reserva['imagenRuta']); 
        }

        // Devolvemos el array de reservas (aunque esté vacío, es una respuesta válida)
        echo json_encode($reservas);

    } catch (PDOException $e) {
        // En caso de error de base de datos
        http_response_code(500);
        echo json_encode(["error" => "Error al obtener reservas: " . $e->getMessage()]);
    }
} else {
    // Si no se proporcionó el UsuarioID
    http_response_code(400);
    echo json_encode(["error" => "UsuarioID no proporcionado"]);
}
?>