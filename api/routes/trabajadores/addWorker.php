<?php
/**
 * Ubicación: api/routes/trabajadores/addWorker.php
 */

// Mostrar errores solo en desarrollo
ini_set('display_errors', 1);
error_reporting(E_ALL);

require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// 1. Validar el Rol del Solicitante (Priorizamos el POST enviado por WorkerController)
$rolSolicitante = $_POST['rol_solicitante'] ?? null;

if ($rolSolicitante !== 'administrador') {
    echo json_encode([
        "success" => false,
        "message" => "Acceso denegado. Solo administradores pueden agregar trabajadores."
    ]);
    exit;
}

// 2. Recoger y limpiar datos
$nombre     = isset($_POST['nombre']) ? trim($_POST['nombre']) : '';
$apellidos  = isset($_POST['apellidos']) ? trim($_POST['apellidos']) : '';
$email      = isset($_POST['email']) ? trim($_POST['email']) : '';
$password   = isset($_POST['password']) ? $_POST['password'] : '';
$dni        = isset($_POST['dni']) ? trim($_POST['dni']) : null;
$rolNuevo   = isset($_POST['rol']) ? trim($_POST['rol']) : '';
$idFilial   = (isset($_POST['id_filial']) && $_POST['id_filial'] !== '') ? intval($_POST['id_filial']) : null;

// 3. Validaciones de servidor (Doble capa de seguridad)
$rolesPermitidos = ['administrador', 'administrador_filial'];

if (empty($nombre) || empty($apellidos) || empty($email) || empty($password)) {
    echo json_encode(["success" => false, "message" => "Faltan campos obligatorios."]);
    exit;
}

if (!in_array($rolNuevo, $rolesPermitidos)) {
    echo json_encode(["success" => false, "message" => "Rol no permitido."]);
    exit;
}

// Validar DNI en servidor
if ($dni && !preg_match('/^[0-9]{8}[A-Z]$/', $dni)) {
    echo json_encode(["success" => false, "message" => "Formato de DNI inválido."]);
    exit;
}

// CORRECCIÓN: Validar Email en servidor exigiendo obligatoriamente @empresa.com
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !str_ends_with($email, '@empresa.com')) {
    echo json_encode(["success" => false, "message" => "El correo electrónico debe pertenecer al dominio @empresa.com."]);
    exit;
}

try {
    // 4. Hashear contraseña y ejecutar
    $hash = password_hash($password, PASSWORD_BCRYPT);
    
    // Usamos los nombres de columnas exactos de tu DB (Mayúsculas)
    $sql = "INSERT INTO Trabajadores (Nombre, Apellidos, Email, Password, DNI, Rol, ID_filial)
            VALUES (?, ?, ?, ?, ?, ?, ?)";

    $stmt = $db->prepare($sql);
    $stmt->execute([$nombre, $apellidos, $email, $hash, $dni, $rolNuevo, $idFilial]);

    if ($stmt->rowCount() === 1) {
        echo json_encode([
            "success" => true,
            "message" => "Trabajador añadido correctamente",
            "worker_id" => $db->lastInsertId()
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "No se pudo insertar el registro."]);
    }

} catch (PDOException $e) {
    if ($e->getCode() == 23000) {
        echo json_encode(["success" => false, "message" => "El email ya está registrado en el sistema."]);
    } else {
        echo json_encode(["success" => false, "message" => "Error de base de datos: " . $e->getMessage()]);
    }
} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => "Error inesperado: " . $e->getMessage()]);
}