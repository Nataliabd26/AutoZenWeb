<?php
/**
 * Procesa el inicio de sesión devolviendo el formato esperado por el Frontend.
 */

// 1. Configuración de errores
ini_set('display_errors', 1);
error_reporting(E_ALL);

// 2. Carga de dependencias y CORS
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php";

// 3. Recoger credenciales
$email = isset($_GET['email']) ? $_GET['email'] : '';
$password = isset($_GET['password']) ? $_GET['password'] : '';

header('Content-Type: application/json; charset=utf-8');

try {
    if (empty($email) || empty($password)) {
        echo json_encode(["success" => false, "message" => "Email y contraseña requeridos."]);
        exit;
    }

    // 4. Consulta a la base de datos
    $sql = "SELECT ID, Nombre, Apellidos, Email, Password, DNI FROM Usuarios WHERE Email = ? LIMIT 1";
    $consulta = $db->prepare($sql);
    $consulta->execute([$email]);

    if ($consulta->rowCount() > 0) {
        $row = $consulta->fetch(PDO::FETCH_ASSOC);

        if (password_verify($password, $row['Password'])) {
            
            // Preparamos el objeto de usuario según la entidad del Frontend
            $userData = [
                'id' => $row['ID'],
                'nombre' => $row['Nombre'],
                'apellidos' => $row['Apellidos'],
                'email' => $row['Email'],
                'dni' => $row['DNI']
            ];

            // Formato que espera UserRepository.js
            echo json_encode([
                "success" => true,
                "user" => $userData
            ]);
        } else {
            echo json_encode(["success" => false, "message" => "La contraseña es incorrecta."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "El usuario no existe."]);
    }

} catch (Throwable $e) {
    echo json_encode(["success" => false, "message" => "Error de servidor: " . $e->getMessage()]);
}
?>