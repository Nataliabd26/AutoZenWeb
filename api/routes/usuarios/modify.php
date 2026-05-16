<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// 1. LEER EL JSON ENVIADO DESDE EL FRONTEND
$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "No se recibieron datos en el cuerpo de la petición"]);
    exit;
}

// 2. MAPEAR VARIABLES BLINDADO (Soporta id e ID, nombre y Nombre, etc.)
$id = $data['id'] ?? $data['ID'] ?? null;
$nombre = $data['nombre'] ?? $data['Nombre'] ?? '';
$apellidos = $data['apellidos'] ?? $data['Apellidos'] ?? '';
$newPassword = $data['password'] ?? $data['Password'] ?? ''; 

if (!$id) {
    echo json_encode(["success" => false, "message" => "ID de usuario no proporcionado o formato inválido"]);
    exit;
}

try {
    // 3. OBTENER USUARIO ACTUAL PARA COMPARAR CONTRASEÑA
    $sql = "SELECT Password FROM Usuarios WHERE id = ?";
    $consulta = $db->prepare($sql);
    $consulta->execute([$id]);
    $us = $consulta->fetch();

    if ($us) {
        $finalPassword = $us['Password'] ?? $us['password'];

        // 4. LÓGICA DE CONTRASEÑA
        // Solo actualizamos el hash si el usuario escribió algo en el campo password
        if (!empty($newPassword) && trim($newPassword) !== '') {
            $finalPassword = password_hash($newPassword, PASSWORD_BCRYPT);
        }

        // 5. ACTUALIZAR LOS DATOS EN LA TABLA USUARIOS
        $sqlUp = "UPDATE Usuarios SET Nombre = ?, Apellidos = ?, Password = ? WHERE id = ?";
        $stmt = $db->prepare($sqlUp);
        $result = $stmt->execute([$nombre, $apellidos, $finalPassword, $id]);

        if ($result) {
            echo json_encode(["success" => true, "message" => "Perfil actualizado con éxito"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al ejecutar la actualización en la base de datos"]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Usuario con ID " . $id . " no encontrado"]);
    }
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error de base de datos: " . $e->getMessage()]);
}