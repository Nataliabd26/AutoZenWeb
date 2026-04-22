<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "ID inválido"], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $sql = "SELECT 
                t.ID         AS id,
                t.Nombre     AS nombre,
                t.Apellidos  AS apellidos,
                t.Email      AS email,
                t.DNI        AS dni,
                t.Rol        AS rol,
                t.ID_filial  AS id_filial,
                f.Nombre     AS filial_nombre
            FROM Trabajadores t
            LEFT JOIN Filiales f ON f.ID = t.ID_filial
            WHERE t.ID = :id
            LIMIT 1";

    $stmt = $db->prepare($sql);
    $stmt->bindParam(':id', $id, PDO::PARAM_INT);
    $stmt->execute();

    $worker = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($worker) {
        // Aseguramos tipos adecuados: id como int, id_filial puede ser null o int
        $worker['id'] = isset($worker['id']) ? (int)$worker['id'] : null;
        $worker['id_filial'] = isset($worker['id_filial']) ? ($worker['id_filial'] === null ? null : (int)$worker['id_filial']) : null;

        echo json_encode(["success" => true, "worker" => $worker], JSON_UNESCAPED_UNICODE);
    } else {
        echo json_encode(["success" => false, "message" => "No encontrado"], JSON_UNESCAPED_UNICODE);
    }

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
