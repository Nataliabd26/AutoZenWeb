<?php
/*
 Devuelve la información de una única filial por su ID.
Ejemplo de petición: GET /android/filiales/getFilial.php?id=2
Respuesta correcta:
{
   "success": true,
    "filial": { "ID": 2, "Nombre": "Filial Barcelona", "Direccion": "...", ... }
}
*/
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// 1) Recoger y validar el parámetro ID
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

if ($id <= 0) {
    echo json_encode(["success" => false, "message" => "ID inválido."]);
    exit;
}

try {
    // 2) Preparar SELECT para una sola filial
    //    Se listan todas las columnas necesarias; puedes limitar si no requieres todas
    $sql = "SELECT ID, Nombre, Direccion, Ciudad, Encargado, Telefono, Email, FechaCreacion
            FROM Filiales WHERE ID = :id LIMIT 1";
    $stmt = $db->prepare($sql);
    $stmt->bindValue(':id', $id, PDO::PARAM_INT);
    $stmt->execute();

    $filial = $stmt->fetch(PDO::FETCH_ASSOC);

    // 3) Comprobar si existe
    if ($filial) {
        echo json_encode(["success" => true, "filial" => $filial]);
    } else {
        echo json_encode(["success" => false, "message" => "No se encontró la filial."]);
    }
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error al obtener la filial."]);
}