<?php
// 1. Cabeceras CORS estrictas e inmediatas
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$response = ["success" => false, "message" => ""];

function validarDNI($dni) {
    return preg_match('/^\d{8}[A-Z]$/', $dni);
}

try {
    // 2. Captura del cuerpo JSON de la petición
    $jsonCrudo = file_get_contents("php://input");
    $datosInput = json_decode($jsonCrudo, true);

    $nombre    = isset($datosInput['nombre'])    ? trim($datosInput['nombre'])    : ($_POST['nombre'] ?? '');
    $apellidos = isset($datosInput['apellidos']) ? trim($datosInput['apellidos']) : ($_POST['apellidos'] ?? '');
    $email     = isset($datosInput['email'])     ? trim($datosInput['email'])     : ($_POST['email'] ?? '');
    $telefono  = isset($datosInput['telefono'])  ? trim($datosInput['telefono'])  : ($_POST['telefono'] ?? '');
    $dni       = isset($datosInput['dni'])       ? strtoupper(trim($datosInput['dni'])) : strtoupper($_POST['dni'] ?? '');
    $usuario   = isset($datosInput['usuario'])   ? trim($datosInput['usuario'])   : ($_POST['usuario'] ?? '');
    $password  = isset($datosInput['password'])  ? $datosInput['password']        : ($_POST['password'] ?? '');

    // 3. Validar campos vacíos
    if ($nombre === '' || $apellidos === '' || $email === '' || $telefono === '' || $dni === '' || $usuario === '' || $password === '') {
        $response['message'] = "Faltan campos obligatorios para procesar el registro.";
        echo json_encode($response);
        exit;
    }

    if (!validarDNI($dni)) {
        $response['message'] = "El formato del DNI es incorrecto (Ej: 12345678X).";
        echo json_encode($response);
        exit;
    }

    // 4. CONEXIÓN REAL DE TU XAMPP (Copiada milimétricamente de tu conexion.php)
    $host = "localhost";
    $dbname = "AutoZenWeb"; 
    $user = "root";
    $pass = "1234"; // <--- Tu contraseña real
    
    $db = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

    // 5. Comprobación de registros duplicados en la tabla Usuarios
    $sqlCheck = "SELECT 1 FROM Usuarios WHERE Email = ? OR Usuario = ? OR Telefono = ? OR DNI = ?";
    $stmtCheck = $db->prepare($sqlCheck);
    $stmtCheck->execute([$email, $usuario, $telefono, $dni]);

    if ($stmtCheck->rowCount() > 0) {
        $response['message'] = "El correo, nombre de usuario, teléfono o DNI ya están registrados.";
        echo json_encode($response);
        exit;
    }

    // 6. Encriptación e Inserción
    $passwordHash = password_hash($password, PASSWORD_BCRYPT);

    $sqlInsert = "INSERT INTO Usuarios (Nombre, Apellidos, Email, Password, DNI, Usuario, Telefono)
                  VALUES (?, ?, ?, ?, ?, ?, ?)";
    $stmtInsert = $db->prepare($sqlInsert);
    $stmtInsert->execute([$nombre, $apellidos, $email, $passwordHash, $dni, $usuario, $telefono]);

    $response['success'] = true;
    $response['message'] = "¡Usuario registrado con éxito en AutoZen!";

} catch (PDOException $e) {
    $response['message'] = "Fallo de Base de Datos: " . $e->getMessage();
} catch (Exception $e) {
    $response['message'] = "Fallo General del Sistema: " . $e->getMessage();
}

// 7. Salida JSON limpia
echo json_encode($response);