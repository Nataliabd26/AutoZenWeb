<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: text/html; charset=utf-8');

if (isset($_POST['token']) && isset($_POST['new_password'])) {
    $token = $_POST['token'];
    // Hasheamos la nueva contraseña recibida
    $newPassword = password_hash($_POST['new_password'], PASSWORD_BCRYPT);

    try {
        // Buscamos el email que coincida con el hash (token)
        $sql = "SELECT Email FROM Usuarios";
        $consulta = $db->prepare($sql);
        $consulta->execute();
        $usuarios = $consulta->fetchAll(PDO::FETCH_ASSOC);

        $emailEncontrado = null;
        foreach ($usuarios as $usuario) {
            // Verificamos si el token enviado coincide con el email actual del bucle
            if (password_verify($usuario['Email'], $token)) {
                $emailEncontrado = $usuario['Email'];
                break;
            }
        }

        if ($emailEncontrado) {
            // Si lo encontramos, actualizamos la tabla Usuarios
            $sqlUpdate = "UPDATE Usuarios SET Password = ? WHERE Email = ?";
            $update = $db->prepare($sqlUpdate);
            $update->execute([$newPassword, $emailEncontrado]);
            echo "<h3>Contraseña actualizada correctamente. Ya puedes iniciar sesión en la App.</h3>";
        } else {
            echo "<h3>Error: El enlace ha expirado o es inválido.</h3>";
        }
    } catch (PDOException $e) {
        echo "Error en el servidor: " . $e->getMessage();
    }
} else {
    echo "Datos incompletos.";
}