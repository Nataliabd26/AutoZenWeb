<?php
/**
 * api/routes/reservas/deleteReservation.php
 */
ob_clean(); // Evita que espacios en blanco rompan el JSON
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// Leemos el JSON que viene del Fetch de JS
$json = file_get_contents("php://input");
$data = json_decode($json, true);

// Buscamos el ID tanto en el JSON como en la URL (por si acaso)
$id = $data['ID'] ?? ($data['id'] ?? ($_GET['id'] ?? null));

if ($id) {
    try {
        $query = "DELETE FROM Reservas WHERE ID = :id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':id', $id, PDO::PARAM_INT);
        $stmt->execute();

        // Es mejor devolver siempre un booleano 'success' para el JS
        echo json_encode(["success" => true, "message" => "Reserva eliminada"]); 
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Error al eliminar: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "ID no proporcionado"]); 
}