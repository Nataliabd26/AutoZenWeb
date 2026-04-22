<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

if (!isset($_GET['email'])) {
    echo json_encode(["error" => "Falta el parámetro email"]);
    exit;
}

$emailCliente = $_GET['email'];

try {
    // Obtener respuesta del asesor dirigidos al cliente
    $sql = "SELECT r.ID, r.ID_mensaje, r.Email_destino, r.Contenido, r.Fecha, m.Asunto
            FROM respuestas_asesor r
            INNER JOIN mensajes_cliente m ON r.ID_mensaje = m.ID
            WHERE r.Email_destino = ?
            ORDER BY r.Fecha DESC";

    $stmt = $db->prepare($sql);
    $stmt->execute([$emailCliente]);
    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $mensajes = [];
    foreach ($result as $row) {
        $mensajes[] = [
            "id" => intval($row["ID"]),
            "id_mensaje" => intval($row["ID_mensaje"]),
            "email" => "asesor@empresa.com", 
            "asunto" => "Re: " . $row["Asunto"],
            "mensaje" => $row["Contenido"],
            "fecha" => $row["Fecha"],
            "leido" => false 
        ];
    }

    echo json_encode($mensajes, JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}