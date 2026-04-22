<?php
/*
Mostrar errores en entorno de desarrollo
*/
ini_set('display_errors', 1);
error_reporting(E_ALL);

require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

session_start(); // Necesario para acceder a variables de sesión
header('Content-Type: application/json; charset=utf-8');

/*
1. Validar acceso desde sesión o parámetro explícito
*/
if (!isset($_SESSION['rol']) && isset($_POST['rol_solicitante'])) {
    $_SESSION['rol'] = $_POST['rol_solicitante'];
}

$rolSolicitante = $_SESSION['rol'] ?? null;

// Validar que sea administrador
if ($rolSolicitante !== 'administrador') {
    echo json_encode([
        "success" => false,
        "message" => "Acceso denegado. Solo administradores pueden agregar trabajadores."
    ]);
    exit;
}

/*
2. Recoger datos del nuevo trabajador
*/
$nombre     = isset($_POST['nombre']) ? trim($_POST['nombre']) : '';
$apellidos  = isset($_POST['apellidos']) ? trim($_POST['apellidos']) : '';
$email      = isset($_POST['email']) ? trim($_POST['email']) : '';
$password   = isset($_POST['password']) ? $_POST['password'] : '';
$dni        = isset($_POST['dni']) ? trim($_POST['dni']) : null;
$rolNuevo   = isset($_POST['rol']) ? trim($_POST['rol']) : '';
$idFilial   = isset($_POST['id_filial']) && $_POST['id_filial'] !== '' ? intval($_POST['id_filial']) : null;

/*
3. Validaciones básicas
*/
$rolesPermitidos = ['administrador', 'administrador_filial', 'asesor'];

if (!$nombre || !$apellidos || !$email || !$password || !in_array($rolNuevo, $rolesPermitidos, true)) {
    echo json_encode(["success" => false, "message" => "Datos inválidos o incompletos."]);
    exit;
}

try {
    $hash = password_hash($password, PASSWORD_BCRYPT);
    $sql = "INSERT INTO Trabajadores (Nombre, Apellidos, Email, Password, DNI, Rol, ID_filial)
            VALUES (?, ?, ?, ?, ?, ?, ?)";

    $stmt = $db->prepare($sql);
    $stmt->execute([$nombre, $apellidos, $email, $hash, $dni, $rolNuevo, $idFilial]);

    if ($stmt->rowCount() === 1) {
        echo json_encode([
            "success" => true,
            "message" => "Trabajador agregado correctamente",
            "worker_id" => $db->lastInsertId()
        ]);
    }
} catch (PDOException $e) {
    if ($e->getCode() == 23000) {
        echo json_encode(["success" => false, "message" => "El email ya está registrado"]);
    } else {
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
    }
}