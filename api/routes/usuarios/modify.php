<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// Parámetros por URL (GET)
$email = $_GET['email'] ?? '';
$telefono = $_GET['telefono'] ?? '';  
$nombre = $_GET['nombre'] ?? '';
$apellidos = $_GET['apellidos'] ?? '';
$password = $_GET['clave'] ?? '';  

$email2 = $_GET['email2'] ?? '';
$telefono2 = $_GET['telefono2'] ?? '';

// Verificamos duplicados en los nuevos datos
$email3 = ($email === $email2) ? null : $email2;
$telefono3 = ($telefono === $telefono2) ? null : $telefono2;

$sql = "SELECT * FROM Usuarios WHERE (email = ? AND email IS NOT NULL) OR (telefono = ? AND telefono IS NOT NULL)";
$consulta = $db->prepare($sql);
$consulta->execute([$email3, $telefono3]);

if ($consulta->rowCount() == 0) {
    $sql = "SELECT * FROM Usuarios WHERE email = ?";
    $consulta = $db->prepare($sql);
    $consulta->execute([$email]);

    if ($consulta->rowCount() > 0) {
        $us = $consulta->fetch();

        // Si la contraseña enviada no es el hash actual, la hasheamos (nueva contraseña)
        if (!password_verify($password, $us['Password'])) {
            $password = password_hash($password, PASSWORD_BCRYPT);
        } else {
            $password = $us['Password']; // Mantener la actual
        }

        $sqlUp = "UPDATE Usuarios SET Telefono = ?, Nombre = ?, Apellidos = ?, Email = ?, Password = ? WHERE Email = ?";
        $stmt = $db->prepare($sqlUp);
        $stmt->execute([$telefono2, $nombre, $apellidos, $email2, $password, $email]);

        echo json_encode(1); // Éxito
    }
} else {
    echo json_encode(0); // Duplicado
}