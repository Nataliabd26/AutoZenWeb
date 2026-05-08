<?php
/**
 * api/routes/reservas/updateReservation.php
 */
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    // Leemos el cuerpo de la petición (JSON)
    $json = file_get_contents("php://input");
    $data = json_decode($json, true);

    if (!$data) {
        echo json_encode(["success" => false, "error" => "No se recibieron datos"]);
        exit;
    }

    // Mapeamos los datos del JSON
    $reservaID = $data['ID'] ?? $data['ReservaID']; // Soportamos ambos nombres
    $usuarioID = $data['UsuarioID'];
    $vehiculoID = $data['VehiculoID'];
    $fechaInicio = $data['FechaInicio'];
    $horaInicio = $data['HoraInicio'] ?? '10:00'; // Valor por defecto si no viene
    $fechaFin = $data['FechaFin'];
    $horaFin = $data['HoraFin'] ?? '10:00';
    $metodoPago = $data['MetodoPago'] ?? 'Tarjeta';
    $importeTotal = $data['ImporteTotal'] ?? 0;

    // Consulta de actualización completa
    $query = "UPDATE Reservas SET 
        UsuarioID = :usuarioID,
        VehiculoID = :vehiculoID,
        FechaInicio = :fechaInicio,
        HoraInicio = :horaInicio,
        FechaFin = :fechaFin,
        HoraFin = :horaFin,
        MetodoPago = :metodoPago,
        ImporteTotal = :importeTotal
        WHERE ID = :reservaID";

    $stmt = $db->prepare($query);

    $success = $stmt->execute([
        ':usuarioID' => $usuarioID,
        ':vehiculoID' => $vehiculoID,
        ':fechaInicio' => $fechaInicio,
        ':horaInicio' => $horaInicio,
        ':fechaFin' => $fechaFin,
        ':horaFin' => $horaFin,
        ':metodoPago' => $metodoPago,
        ':importeTotal' => $importeTotal,
        ':reservaID' => $reservaID
    ]);

    if ($success) {
        echo json_encode([
            "success" => true,
            "message" => "Reserva actualizada correctamente"
        ]);
    } else {
        echo json_encode(["success" => false, "error" => "Error al actualizar en la base de datos"]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Excepción: " . $e->getMessage()]);
}