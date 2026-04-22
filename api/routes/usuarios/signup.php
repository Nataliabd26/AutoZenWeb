<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

$response = ["success" => false, "message" => ""];

// Validación simple: 8 dígitos + 1 letra mayúscula
function validarDNI($dni) {
    return preg_match('/^\d{8}[A-Z]$/', $dni);
}

try {
    $nombre    = $_POST['nombre'] ?? '';
    $apellidos = $_POST['apellidos'] ?? '';
    $email     = $_POST['email'] ?? '';
    $telefono  = $_POST['telefono'] ?? '';
    $dni       = strtoupper($_POST['dni'] ?? '');
    $usuario   = $_POST['usuario'] ?? '';
    $password  = $_POST['password'] ?? '';

    // Validación básica de campos vacíos
    if ($nombre === '' || $apellidos === '' || $email === '' || $telefono === '' || $dni === '' || $usuario === '' || $password === '') {
        $response['message'] = "Faltan campos obligatorios.";
        echo json_encode($response);
        exit;
    }

    if (!validarDNI($dni)) {
        $response['message'] = "DNI con formato incorrecto.";
        echo json_encode($response);
        exit;
    }

    // Comprobar duplicados
    $sqlCheck = "SELECT 1 FROM Usuarios WHERE Email = ? OR Usuario = ? OR Telefono = ? OR DNI = ?";
    $stmtCheck = $db->prepare($sqlCheck);
    $stmtCheck->execute([$email, $usuario, $telefono, $dni]);

    if ($stmtCheck->rowCount() > 0) {
        $response['message'] = "El usuario, email, teléfono o DNI ya existen.";
        echo json_encode($response);
        exit;
    }

    $passwordHash = password_hash($password, PASSWORD_BCRYPT);

    $sqlInsert = "INSERT INTO Usuarios (Nombre, Apellidos, Email, Password, DNI, Usuario, Telefono)
                  VALUES (?, ?, ?, ?, ?, ?, ?)";
    $stmtInsert = $db->prepare($sqlInsert);
    $stmtInsert->execute([$nombre, $apellidos, $email, $passwordHash, $dni, $usuario, $telefono]);

    $response['success'] = true;
    $response['message'] = "Usuario registrado correctamente.";
} catch (PDOException $e) {
    $response['message'] = "Error en el servidor: " . $e->getMessage();
}

echo json_encode($response);