<?php
// /Applications/XAMPP/xamppfiles/htdocs/AutoZenWeb/AutoZenWeb/api/routes/trabajadores/getWorkers.php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    // Comprobamos si la variable $db existe (viene de conexion.php)
    if (!isset($db)) {
        throw new Exception("Error de conexión: No se encontró la instancia de la base de datos.");
    }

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
            LEFT JOIN Filiales f ON t.ID_filial = f.ID
            ORDER BY 
                CASE 
                    WHEN t.Rol = 'administrador' THEN 1 
                    WHEN t.Rol = 'administrador_filial' THEN 2 
                    ELSE 3 
                END,
                t.Nombre ASC";
    
    $stmt = $db->prepare($sql);
    $stmt->execute();

    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Si no hay filas, devolvemos array vacío en lugar de false
    echo json_encode($rows ? $rows : []);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}