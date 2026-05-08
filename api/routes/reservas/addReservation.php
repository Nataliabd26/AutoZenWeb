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
        // --- VALIDACIÓN DE FECHA/HORA ---
        // Comparamos el día de hoy (a las 00:00:00) con la fecha de inicio recibida
        $hoySoloFecha = (new DateTime())->setTime(0, 0, 0); 
        $inicio       = new DateTime("$fechaInicio $horaInicio");
        $fin          = new DateTime("$fechaFin $horaFin");

        // Validar que el día de inicio no sea anterior al día actual
        if ($inicio->setTime(0,0,0) < $hoySoloFecha) {
            echo json_encode(['success' => false, 'message' => 'La fecha de inicio no puede ser anterior al día de hoy.']);
            exit;
        }
        
        // Validar que la fecha de fin sea posterior a la de inicio
        if ($fin <= $inicio) {
            echo json_encode(['success' => false, 'message' => 'La fecha/hora de fin debe ser posterior a la de inicio.']);
            exit;
        }

        // --- VALIDACIÓN: evitar reservas duplicadas ---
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
            echo json_encode(['success' => false, 'message' => 'Ya existe una reserva para este vehículo en ese rango de fechas.']);
            exit;
        }

        // --- INSERCIÓN DE LA RESERVA ---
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

        echo json_encode(['success' => true, 'message' => 'Reserva realizada con éxito.']);

    } catch (PDOException $e) {
        // En caso de error de base de datos, devolvemos success false
        echo json_encode(['success' => false, 'message' => 'Error en la base de datos: ' . $e->getMessage()]);
    }

} else {
    // Si faltan parámetros obligatorios
    echo json_encode(['success' => false, 'message' => 'Faltan datos obligatorios para registrar la reserva.']);
}
?>