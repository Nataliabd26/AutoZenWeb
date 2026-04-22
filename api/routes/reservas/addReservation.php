<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

// Activar errores para depuración
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json; charset=utf-8');

// Validar que se reciben todos los parámetros necesarios
if (
    isset($_POST['UsuarioID']) && isset($_POST['VehiculoID']) &&
    isset($_POST['FechaInicio']) && isset($_POST['HoraInicio']) &&
    isset($_POST['FechaFin']) && isset($_POST['HoraFin']) &&
    isset($_POST['MetodoPago']) && isset($_POST['ImporteTotal'])
) {
    $usuarioID   = $_POST['UsuarioID'];
    $vehiculoID  = $_POST['VehiculoID'];
    $fechaInicio = $_POST['FechaInicio'];
    $horaInicio  = $_POST['HoraInicio'];
    $fechaFin    = $_POST['FechaFin'];
    $horaFin     = $_POST['HoraFin'];
    $metodoPago  = $_POST['MetodoPago'];
    $importeTotal= $_POST['ImporteTotal'];

    // Datos opcionales del pagador
    $nombrePagador    = $_POST['NombrePagador'] ?? null;
    $apellidosPagador = $_POST['ApellidosPagador'] ?? null;
    $dniPagador       = $_POST['DniPagador'] ?? null;
    $telefonoPagador  = $_POST['TelefonoPagador'] ?? null;

    try {
        // Validación de fecha/hora: no permitir reservas en el pasado
        $ahora  = new DateTime();
        $inicio = new DateTime("$fechaInicio $horaInicio");
        $fin    = new DateTime("$fechaFin $horaFin");

        if ($inicio < $ahora) {
            echo json_encode(['error' => 'La fecha/hora de inicio no puede ser anterior a la actual.']);
            exit;
        }
        if ($fin <= $inicio) {
            echo json_encode(['error' => 'La fecha/hora de fin debe ser posterior a la de inicio.']);
            exit;
        }

        // Validación: evitar reservas duplicadas para el mismo vehículo en el mismo rango
        $check = $db->prepare("
            SELECT COUNT(*) FROM Reservas
            WHERE VehiculoID = :vehiculoID AND (
                (FechaInicio <= :fechaFin AND FechaFin >= :fechaInicio)
            )
        ");
        $check->bindParam(':vehiculoID', $vehiculoID);
        $check->bindParam(':fechaInicio', $fechaInicio);
        $check->bindParam(':fechaFin', $fechaFin);
        $check->execute();

        if ($check->fetchColumn() > 0) {
            echo json_encode(['error' => 'Ya existe una reserva para este vehículo en ese rango de fechas.']);
            exit;
        }

        // Inserción de la reserva con todos los datos
        $stmt = $db->prepare("
            INSERT INTO Reservas 
            (UsuarioID, VehiculoID, FechaInicio, HoraInicio, FechaFin, HoraFin, MetodoPago, ImporteTotal, NombrePagador, ApellidosPagador, DniPagador, TelefonoPagador)
            VALUES 
            (:usuarioID, :vehiculoID, :fechaInicio, :horaInicio, :fechaFin, :horaFin, :metodoPago, :importeTotal, :nombrePagador, :apellidosPagador, :dniPagador, :telefonoPagador)
        ");
        $stmt->bindParam(':usuarioID', $usuarioID);
        $stmt->bindParam(':vehiculoID', $vehiculoID);
        $stmt->bindParam(':fechaInicio', $fechaInicio);
        $stmt->bindParam(':horaInicio', $horaInicio);
        $stmt->bindParam(':fechaFin', $fechaFin);
        $stmt->bindParam(':horaFin', $horaFin);
        $stmt->bindParam(':metodoPago', $metodoPago);
        $stmt->bindParam(':importeTotal', $importeTotal);
        $stmt->bindParam(':nombrePagador', $nombrePagador);
        $stmt->bindParam(':apellidosPagador', $apellidosPagador);
        $stmt->bindParam(':dniPagador', $dniPagador);
        $stmt->bindParam(':telefonoPagador', $telefonoPagador);

        $stmt->execute();

        echo json_encode(['success' => true]);

    } catch (PDOException $e) {
        echo json_encode(['error' => 'Error en la base de datos: ' . $e->getMessage()]);
    }

} else {
    echo json_encode(['error' => 'Faltan datos para registrar la reserva.']);
}
?>