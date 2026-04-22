<?php

// 1. Configuración de errores (útil en desarrollo)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// 2. Inyectamos los permisos de CORS primero
// Subimos dos niveles (../../) para salir de 'v1/usuarios' y entrar en 'config'
require_once "../../config/cors.php"; 

// 3. Cargamos la nueva conexión
require_once "../../config/conexion.php";

// Recoger email y password vía GET 
$email = isset($_GET['email']) ? $_GET['email'] : '';
$password = isset($_GET['password']) ? $_GET['password'] : '';

// Preparar la consulta para obtener datos del usuario
$sql = "SELECT ID, Nombre, Apellidos, Email, Password, DNI FROM Usuarios WHERE Email = ?";
$consulta = $db->prepare($sql);
$consulta->execute([$email]);

$datos = array();

// Si se encontró el usuario
if ($consulta->rowCount() > 0) {
    $row = $consulta->fetch(PDO::FETCH_ASSOC);

    // Verificación de la contraseña
    if (password_verify($password, $row['Password'])) {
        $datos[] = array(
            'id' => $row['ID'],
            'nombre' => $row['Nombre'],
            'apellidos' => $row['Apellidos'],
            'email' => $row['Email'],
            'dni' => $row['DNI']
        );
    }
}

// Enviamos la respuesta como JSON
header('Content-Type: application/json');
echo json_encode($datos);

?>
