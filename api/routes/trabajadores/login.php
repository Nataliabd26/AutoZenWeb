<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    $email = isset($_GET['email']) ? trim($_GET['email']) : '';
    $password = isset($_GET['password']) ? $_GET['password'] : '';

    if ($email === '' || $password === '') {
        echo json_encode([]);
        exit;
    }

    $sql = "SELECT ID AS id, Email AS email, Password AS password_hash, Nombre AS nombre, 
                   Apellidos AS apellidos, DNI AS dni, Rol AS rol, ID_filial AS id_filial
            FROM Trabajadores WHERE Email = :email LIMIT 1";
    $stmt = $db->prepare($sql);
    $stmt->execute([':email' => $email]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($row && password_verify($password, $row['password_hash'])) {
        unset($row['password_hash']); // No enviamos el hash al cliente
        $row['id'] = (int)$row['id'];
        $row['id_filial'] = $row['id_filial'] ? (int)$row['id_filial'] : null;
        echo json_encode([$row]);
    } else {
        echo json_encode([]);
    }
} catch (PDOException $e) {
    echo json_encode(["error" => $e->getMessage()]);
}