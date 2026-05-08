<?php
/**
 * api/routes/reservas/updateReservation.php
 */
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

// Desactivar salida de errores crudos que rompen el JSON, pero loguearlos
ini_set('display_errors', 0);
header('Content-Type: application/json; charset=utf-8');

try {
    $json = file_get_contents("php://input");
    $data = json_decode($json, true);

    if (!$data || !isset($data['ID'])) {
        echo json_encode(["success" => false, "error" => "ID de reserva no proporcionado o JSON inválido"]);
        exit;
    }

    // Extraemos y saneamos
    $id           = intval($data['ID']);
    $usuarioID    = intval($data['UsuarioID']);
    $vehiculoID   = intval($data['VehiculoID']);
    $fechaInicio  = $data['FechaInicio'];
    $fechaFin     = $data['FechaFin'];
    $metodoPago   = $data['MetodoPago'];
    $importeTotal = floatval($data['ImporteTotal']);
    $horaInicio   = $data['HoraInicio'] ?? '10:00';
    $horaFin      = $data['HoraFin'] ?? '10:00';

    $query = "UPDATE Reservas SET 
                UsuarioID = :uid, 
                VehiculoID = :vid, 
                FechaInicio = :fi, 
                HoraInicio = :hi, 
                FechaFin = :ff, 
                HoraFin = :hf, 
                MetodoPago = :mp, 
                ImporteTotal = :it 
              WHERE ID = :id";

    $stmt = $db->prepare($query);
    $success = $stmt->execute([
        ':uid' => $usuarioID,
        ':vid' => $vehiculoID,
        ':fi'  => $fechaInicio,
        ':hi'  => $horaInicio,
        ':ff'  => $fechaFin,
        ':hf'  => $horaFin,
        ':mp'  => $metodoPago,
        ':it'  => $importeTotal,
        ':id'  => $id
    ]);

    echo json_encode([
        "success" => $success,
        "message" => $success ? "Reserva actualizada con éxito" : "No se realizaron cambios o la reserva no existe"
    ]);

} catch (PDOException $e) {
    http_response_code(200); // Evitamos el 500 para poder leer el error en el JS
    echo json_encode(["success" => false, "error" => "Error de BD: " . $e->getMessage()]);
} catch (Exception $e) {
    echo json_encode(["success" => false, "error" => "Error general: " . $e->getMessage()]);
}