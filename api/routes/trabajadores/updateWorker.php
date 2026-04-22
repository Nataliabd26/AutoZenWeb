<?php
/*
Actualiza un trabajador. Solo un administrador puede modificar.
 - Campos editables: nombre, apellidos, email, dni, password (opcional)
 - Campos opcionales: rol, id_filial (si no se envían, se conservan)
 - La contraseña solo se actualiza si se envía una nueva
 - Respuestas en JSON con success/message
*/

ini_set('display_errors', 1);
error_reporting(E_ALL);

require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

session_start(); // Activar sesión para validar el rol del que hace la petición

header('Content-Type: application/json; charset=utf-8');

/*
Helpers para leer parámetros tanto de POST como de GET
*/
function param($k, $default = null) {
    return $_POST[$k] ?? $_GET[$k] ?? $default;
}
function has_param($k) {
    return array_key_exists($k, $_POST) || array_key_exists($k, $_GET);
}

/*
1. Validar acceso desde sesión o parámetro explícito
*/
if (!isset($_SESSION['rol']) && isset($_POST['rol_solicitante'])) {
    $_SESSION['rol'] = $_POST['rol_solicitante'];
}

$rolSolicitante = $_SESSION['rol'] ?? null;

// Solo el administrador puede actualizar trabajadores
if ($rolSolicitante !== 'administrador') {
    echo json_encode([
        "success" => false,
        "message" => "Acceso denegado. Tu rol no permite editar trabajadores."
    ]);
    exit;
}

/*
2. Recoger datos del trabajador a actualizar
*/
$id        = (int) param('id', 0);
$nombre    = trim((string) param('nombre', ''));
$apellidos = trim((string) param('apellidos', ''));
$email     = trim((string) param('email', ''));
$dniRaw    = param('dni', null);
$dni       = $dniRaw !== null ? trim((string) $dniRaw) : null;

$rolNuevo        = has_param('rol') ? trim((string) param('rol', '')) : null;
$idFilialRaw     = has_param('id_filial') ? param('id_filial', null) : null;
$passwordIn      = param('password', ''); // Si está vacío, no se toca la clave actual

/*
3. Validaciones básicas
*/
if ($id <= 0 || $nombre === '' || $apellidos === '' || $email === '') {
    echo json_encode(["success" => false, "message" => "Datos inválidos o incompletos."]);
    exit;
}

try {
    /*
    4. Obtener registro actual para comparar la contraseña
    */
    $sqlSel = "SELECT ID, Email, Password AS password_hash FROM Trabajadores WHERE ID = :id LIMIT 1";
    $stSel  = $db->prepare($sqlSel);
    $stSel->bindValue(':id', $id, PDO::PARAM_INT);
    $stSel->execute();
    $actual = $stSel->fetch(PDO::FETCH_ASSOC);

    if (!$actual) {
        echo json_encode(["success" => false, "message" => "Trabajador no encontrado."]);
        exit;
    }

    /*
    5. Comprobar duplicado de Email (que no lo tenga OTRO trabajador)
    */
    $sqlDup = "SELECT 1 FROM Trabajadores WHERE Email = :email AND ID <> :id LIMIT 1";
    $stDup  = $db->prepare($sqlDup);
    $stDup->execute([':email' => $email, ':id' => $id]);
    if ($stDup->fetch()) {
        echo json_encode(["success" => false, "message" => "El email ya está registrado por otro trabajador."]);
        exit;
    }

    /*
    6. Construir UPDATE dinámico
    */
    $set = [
        "Nombre = :nombre",
        "Apellidos = :apellidos",
        "Email = :email",
        "DNI = :dni"
    ];
    
    $params = [
        ':nombre'    => $nombre,
        ':apellidos' => $apellidos,
        ':email'     => $email,
        ':dni'       => ($dni !== null && $dni !== '') ? $dni : null,
        ':id'        => $id
    ];

    // Actualización de Rol si se envía
    if ($rolNuevo !== null && $rolNuevo !== '') {
        $set[] = "Rol = :rol";
        $params[':rol'] = $rolNuevo;
    }

    // Actualización de Filial si se envía
    if (has_param('id_filial')) {
        $set[] = "ID_filial = :id_filial";
        $params[':id_filial'] = ($idFilialRaw === '' || $idFilialRaw === null) ? null : (int)$idFilialRaw;
    }

    // Actualización de Password solo si se escribió algo nuevo
    if ($passwordIn !== '' && mb_strpos($passwordIn, '•') === false) {
        $set[] = "Password = :password";
        $params[':password'] = password_hash($passwordIn, PASSWORD_BCRYPT);
    }

    $sql = "UPDATE Trabajadores SET " . implode(", ", $set) . " WHERE ID = :id";
    $stUp = $db->prepare($sql);

    // Ejecución con el array de parámetros construido
    $ok = $stUp->execute($params);

    echo json_encode([
        "success" => $ok,
        "message" => $ok ? "Trabajador actualizado correctamente." : "No hubo cambios o error en la actualización."
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    echo json_encode([
        "success" => false, 
        "message" => "Error en la base de datos: " . $e->getMessage()
    ]);
}
?>