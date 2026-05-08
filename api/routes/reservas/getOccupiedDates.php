<?php
/**
 * api/routes/reservas/getOccupiedDates.php
 * Endpoint para obtener las fechas en las que un vehículo específico ya tiene reservas.
 */

require_once "../../config/cors.php";
require_once "../../config/conexion.php";

// Obtenemos el ID del vehículo de la URL (ej: getOccupiedDates.php?vehiculoID=5)
$vehiculoID = $_GET['vehiculoID'] ?? null;

if (!$vehiculoID) {
    echo json_encode([]);
    exit;
}

try {
    // 1. Buscamos todas las reservas de ese vehículo
    // Seleccionamos FechaInicio y FechaFin
    $query = "SELECT FechaInicio, FechaFin FROM Reservas WHERE VehiculoID = :vid";
    $stmt = $db->prepare($query);
    $stmt->execute([':vid' => $vehiculoID]);
    $reservas = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $fechasOcupadas = [];

    // 2. Procesamos los rangos para convertirlos en una lista de días individuales
    foreach ($reservas as $reserva) {
        $inicio = new DateTime($reserva['FechaInicio']);
        $fin = new DateTime($reserva['FechaFin']);
        
        // El bucle añade cada día del rango al array
        while ($inicio <= $fin) {
            $fechasOcupadas[] = $inicio->format('Y-m-d');
            $inicio->modify('+1 day');
        }
    }

    // 3. Devolvemos el array de fechas (ej: ["2026-05-25", "2026-05-26"...])
    // Eliminamos duplicados por si acaso
    $fechasOcupadas = array_unique($fechasOcupadas);
    
    echo json_encode(array_values($fechasOcupadas));

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error al obtener fechas: " . $e->getMessage()]);
}