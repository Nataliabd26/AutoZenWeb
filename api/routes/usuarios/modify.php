<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// 1. LEER EL JSON ENVIADO DESDE EL FRONTEND
$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "No se recibieron datos"]);
    exit;
}

// 2. MAPEAR VARIABLES (Usando los nombres que enviamos en el JS)
$id = $data['id'] ?? null;
$nombre = $data['nombre'] ?? '';
$apellidos = $data['apellidos'] ?? '';
$newPassword = $data['password'] ?? ''; // Viene del input de password

if (!$id) {
    echo json_encode(["success" => false, "message" => "ID de usuario no proporcionado"]);
    exit;
}

try {
    // 3. OBTENER USUARIO ACTUAL PARA COMPARAR CONTRASEÑA
    $sql = "SELECT Password FROM Usuarios WHERE id = ?";
    $consulta = $db->prepare($sql);
    $consulta->execute([$id]);
    $us = $consulta->fetch();

    if ($us) {
        $finalPassword = $us['Password'];

        // 4. LÓGICA DE CONTRASEÑA
        // Solo actualizamos el hash si el usuario escribió algo en el campo password
        if (!empty($newPassword)) {
            $finalPassword = password_hash($newPassword, PASSWORD_BCRYPT);
        }

        // 5. ACTUALIZAR LOS DATOS
        $sqlUp = "UPDATE Usuarios SET Nombre = ?, Apellidos = ?, Password = ? WHERE id = ?";
        $stmt = $db->prepare($sqlUp);
        $result = $stmt->execute([$nombre, $apellidos, $finalPassword, $id]);

        if ($result) {
            echo json_encode(["success" => true, "message" => "Perfil actualizado"]);
        } else {
            echo json_encode(["success" => false, "message" => "Error al ejecutar la actualización"]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "Usuario no encontrado"]);
    }
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error de base de datos: " . $e->getMessage()]);
}