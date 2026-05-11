<?php
/**
 * api/routes/reservas/addReservation.php
 * Endpoint para registrar una nueva reserva en AutoZen.
 * Soporta métodos de pago: EFECTIVO, TARJETA y BIZUM.
 */

require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

// ---------------------------------------------------------
// 1. CONFIGURACIÓN DE CABECERAS
// ---------------------------------------------------------
error_reporting(E_ALL);
ini_set('display_errors', 0); // No mostramos errores crudos para no romper el formato JSON
header('Content-Type: application/json; charset=utf-8');

try {
    // ---------------------------------------------------------
    // 2. RECOLECCIÓN DE DATOS (JSON o POST)
    // ---------------------------------------------------------
    $inputJSON = file_get_contents("php://input");
    $input = json_decode($inputJSON, true);

    // Mapeamos los datos con prioridad al JSON (fetch) y soporte para $_POST convencional
    $usuarioID    = $input['UsuarioID']    ?? ($_POST['UsuarioID']    ?? null);
    $vehiculoID   = $input['VehiculoID']   ?? ($_POST['VehiculoID']   ?? null);
    $fechaInicio  = $input['FechaInicio']  ?? ($_POST['FechaInicio']  ?? null);
    $horaInicio   = $input['HoraInicio']   ?? ($_POST['HoraInicio']   ?? "10:00");
    $fechaFin     = $input['FechaFin']     ?? ($_POST['FechaFin']     ?? null);
    $horaFin      = $input['HoraFin']      ?? ($_POST['HoraFin']      ?? "10:00");
    $metodoPago   = $input['MetodoPago']   ?? ($_POST['MetodoPago']   ?? null);
    $importeTotal = $input['ImporteTotal'] ?? ($_POST['ImporteTotal'] ?? null);

    // ---------------------------------------------------------
    // 3. VALIDACIÓN DE CAMPOS OBLIGATORIOS
    // ---------------------------------------------------------
    if (!$usuarioID || !$vehiculoID || !$fechaInicio || !$fechaFin || !$importeTotal || !$metodoPago) {
        echo json_encode([
            'success' => false, 
            'message' => 'Faltan datos esenciales para completar la reserva.'
        ]);
        exit;
    }

    // ---------------------------------------------------------
    // 4. VALIDACIÓN LÓGICA DE FECHAS
    // ---------------------------------------------------------
    $hoy   = (new DateTime())->setTime(0, 0, 0);
    $start = new DateTime($fechaInicio);
    $end   = new DateTime($fechaFin);

    if ($start < $hoy) {
        echo json_encode(['success' => false, 'message' => 'No se pueden realizar reservas en fechas pasadas.']);
        exit;
    }

    if ($end <= $start) {
        echo json_encode(['success' => false, 'message' => 'La fecha de devolución debe ser posterior a la de recogida.']);
        exit;
    }

    // ---------------------------------------------------------
    // 5. DOBLE VERIFICACIÓN DE DISPONIBILIDAD
    // ---------------------------------------------------------
    // Evita colisiones si dos usuarios intentan reservar el mismo coche al mismo tiempo
    $sqlCheck = "SELECT COUNT(*) FROM Reservas 
                 WHERE VehiculoID = :vid 
                 AND (FechaInicio <= :ff AND FechaFin >= :fi)";
    
    $stmtCheck = $db->prepare($sqlCheck);
    $stmtCheck->execute([
        ':vid' => $vehiculoID,
        ':fi'  => $fechaInicio,
        ':ff'  => $fechaFin
    ]);

    if ($stmtCheck->fetchColumn() > 0) {
        echo json_encode([
            'success' => false, 
            'message' => 'El vehículo ya ha sido reservado por otro usuario en las fechas seleccionadas.'
        ]);
        exit;
    }

    // ---------------------------------------------------------
    // 6. INSERCIÓN EN BASE DE DATOS
    // ---------------------------------------------------------
    $sqlInsert = "INSERT INTO Reservas 
                  (UsuarioID, VehiculoID, FechaInicio, HoraInicio, FechaFin, HoraFin, MetodoPago, ImporteTotal) 
                  VALUES 
                  (:uid, :vid, :fi, :hi, :ff, :hf, :mp, :total)";
    
    $stmt = $db->prepare($sqlInsert);
    
    // Ejecutamos con captura de errores específica de PDO
    try {
        $resultado = $stmt->execute([
            ':uid'   => $usuarioID,
            ':vid'   => $vehiculoID,
            ':fi'    => $fechaInicio,
            ':hi'    => $horaInicio,
            ':ff'    => $fechaFin,
            ':hf'    => $horaFin,
            ':mp'    => strtoupper($metodoPago), 
            ':total' => $importeTotal
        ]);

        if ($resultado) {
            echo json_encode([
                'success' => true, 
                'message' => '¡Reserva confirmada con éxito!',
                'id'      => $db->lastInsertId()
            ]);
        } else {
            throw new Exception("Error interno al ejecutar la inserción.");
        }

    } catch (PDOException $pdoError) {
        echo json_encode([
            'success' => false, 
            'message' => 'Error de base de datos: Verifica que el método de pago sea válido.'
        ]);
    }

} catch (Exception $e) {
    // Error genérico del sistema
    echo json_encode([
        'success' => false, 
        'message' => 'Excepción en el servidor: ' . $e->getMessage()
    ]);
}
?>