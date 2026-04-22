<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

if (isset($_GET['email'])) {
    try {
        $email = $_GET['email'];
        $select = "SELECT nombre, apellidos, email FROM Usuarios WHERE email = ?";
        $stmt = $db->prepare($select);
        $stmt->execute([$email]);

        if ($columna = $stmt->fetch(PDO::FETCH_ASSOC)) {
            // Ajustamos la ruta al script de correo
            require_once("../../config/correo.php"); 

            // Generamos el enlace de restablecimiento
            $token = password_hash($email, PASSWORD_DEFAULT);
            $enlace = "https://autozen.es/api/v1/usuarios/restablecerPassword.php?usuario=" . urlencode($token);

            $cuerpo = "Si desea restablecer la contraseña de {$columna['nombre']}, pulse aquí: <a href='$enlace'>Restablecer contraseña</a>";

            enviarcorreo($email, "Restablecer clave - AutoZen", $cuerpo);

            http_response_code(200);
            echo "Email enviado";
        } else {
            http_response_code(404);
            echo "Correo no encontrado";
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo "Error: " . $e->getMessage();
    }
}