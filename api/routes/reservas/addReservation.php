<?php
/**
 * api/routes/reservas/addReservation.php
 * Endpoint para registrar una nueva reserva en la base de datos.
 */

require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

// 1. AJUSTES DE CABECERA Y ERRORES
error_reporting(E_ALL);
ini_set('display_errors', 0); // Desactivamos en producción para no romper el JSON
header('Content-Type: application/json; charset=utf-8');

try {
    // 2. RECEPCIÓN DE DATOS HÍBRIDA (JSON o POST)
    // Esto asegura que funcione tanto con fetch(body: JSON) como con FormData
    $inputJSON = file_get_contents("php://input");
    $input = json_decode($inputJSON, true);

    // Mapeamos los datos buscando en JSON primero, y si no, en $_POST
    $usuarioID    = $input['UsuarioID']    ?? ($_POST['UsuarioID']    ?? null);
    $vehiculoID   = $input['VehiculoID']   ?? ($_POST['VehiculoID']   ?? null);
    $fechaInicio  = $input['FechaInicio']  ?? ($_POST['FechaInicio']  ?? null);
    $horaInicio   = $input['HoraInicio']   ?? ($_POST['HoraInicio']   ?? "10:00");
    $fechaFin     = $input['FechaFin']     ?? ($_POST['FechaFin']     ?? null);
    $horaFin      = $input['HoraFin']      ?? ($_POST['HoraFin']      ?? "10:00");
    $metodoPago   = $input['MetodoPago']   ?? ($_POST['MetodoPago']   ?? null);
    $importeTotal = $input['ImporteTotal'] ?? ($_POST['ImporteTotal'] ?? null);

    // 3. VALIDACIÓN DE DATOS OBLIGATORIOS
    if (!$usuarioID || !$vehiculoID || !$fechaInicio || !$fechaFin || !$importeTotal) {
        echo json_encode([
            'success' => false, 
            'message' => 'Faltan datos obligatorios para procesar la reserva.'
        ]);
        exit;
    }

    // 4. VALIDACIÓN LÓGICA DE FECHAS
    $hoy   = (new DateTime())->setTime(0, 0, 0);
    $start = new DateTime($fechaInicio);
    $end   = new DateTime($fechaFin);

    if ($start < $hoy) {
        echo json_encode(['success' => false, 'message' => 'No puedes reservar en fechas pasadas.']);
        exit;
    }

    if ($end <= $start) {
        echo json_encode(['success' => false, 'message' => 'La fecha de fin debe ser posterior a la de inicio.']);
        exit;
    }

    // 5. VALIDACIÓN DE DISPONIBILIDAD (Doble check de seguridad)
    // Verificamos si alguien ha reservado el mismo coche en ese rango mientras el usuario rellenaba el formulario
    $sqlCheck = "SELECT COUNT(*) FROM Reservas 
                 WHERE VehiculoID = :vid 
                 AND (
                    (FechaInicio <= :ff AND FechaFin >= :fi)
                 )";
    
    $stmtCheck = $db->prepare($sqlCheck);
    $stmtCheck->execute([
        ':vid' => $vehiculoID,
        ':fi'  => $fechaInicio,
        ':ff'  => $fechaFin
    ]);

    if ($stmtCheck->fetchColumn() > 0) {
        echo json_encode([
            'success' => false, 
            'message' => 'Lo sentimos, este vehículo ya no está disponible para las fechas seleccionadas.'
        ]);
        exit;
    }

    // 6. INSERCIÓN EN LA BASE DE DATOS
    $sqlInsert = "INSERT INTO Reservas 
                  (UsuarioID, VehiculoID, FechaInicio, HoraInicio, FechaFin, HoraFin, MetodoPago, ImporteTotal) 
                  VALUES 
                  (:uid, :vid, :fi, :hi, :ff, :hf, :mp, :total)";
    
    $stmt = $db->prepare($sqlInsert);
    $resultado = $stmt->execute([
        ':uid'   => $usuarioID,
        ':vid'   => $vehiculoID,
        ':fi'    => $fechaInicio,
        ':hi'    => $horaInicio,
        ':ff'    => $fechaFin,
        ':hf'    => $horaFin,
        ':mp'    => $metodoPago,
        ':total' => $importeTotal
    ]);

    if ($resultado) {
        echo json_encode([
            'success' => true, 
            'message' => 'Reserva confirmada con éxito.',
            'id'      => $db->lastInsertId()
        ]);
    } else {
        echo json_encode([
            'success' => false, 
            'message' => 'No se pudo guardar la reserva en el servidor.'
        ]);
    }

} catch (Exception $e) {
    // Captura cualquier error inesperado y lo devuelve como JSON
    echo json_encode([
        'success' => false, 
        'message' => 'Error del servidor: ' . $e->getMessage()
    ]);
}
?>