<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    // Recoger datos del POST
    $reservaID = $_POST['ReservaID'];
    $usuarioID = $_POST['UsuarioID'];
    $vehiculoID = $_POST['VehiculoID'];
    $fechaInicio = $_POST['FechaInicio'];
    $horaInicio = $_POST['HoraInicio'];
    $fechaFin = $_POST['FechaFin'];
    $horaFin = $_POST['HoraFin'];

    // Consulta de actualización
    $query = "UPDATE Reservas SET 
        UsuarioID = :usuarioID,
        VehiculoID = :vehiculoID,
        FechaInicio = :fechaInicio,
        HoraInicio = :horaInicio,
        FechaFin = :fechaFin,
        HoraFin = :horaFin
        WHERE ID = :reservaID";

    $stmt = $db->prepare($query);

    $success = $stmt->execute([
        ':usuarioID' => $usuarioID,
        ':vehiculoID' => $vehiculoID,
        ':fechaInicio' => $fechaInicio,
        ':horaInicio' => $horaInicio,
        ':fechaFin' => $fechaFin,
        ':horaFin' => $horaFin,
        ':reservaID' => $reservaID
    ]);

    if ($success) {
        echo json_encode([
            "success" => true,
            "reserva" => [
                "ReservaID" => $reservaID,
                "FechaInicio" => $fechaInicio,
                "HoraInicio" => $horaInicio,
                "FechaFin" => $fechaFin,
                "HoraFin" => $horaFin,
                "VehiculoID" => $vehiculoID
            ]
        ]);
    } else {
        echo json_encode(["error" => "Error al actualizar la reserva"]);
    }
} catch (Exception $e) {
    echo json_encode(["error" => "Excepción: " . $e->getMessage()]);
}