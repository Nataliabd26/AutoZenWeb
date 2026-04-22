<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    // LEFT JOIN para incluir nombre de filial (puede ser NULL)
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
            ORDER BY 
                FIELD(t.Rol, 'administrador','administrador_filial','asesor'),
                t.Nombre, t.Apellidos";
    $stmt = $db->prepare($sql);
    $stmt->execute();

    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($rows);

} catch (PDOException $e) {
    echo json_encode(["error" => "Error: " . $e->getMessage()]);
}
