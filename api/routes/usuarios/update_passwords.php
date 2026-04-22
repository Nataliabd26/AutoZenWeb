<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: text/html; charset=utf-8');

// Nueva contraseña común en texto plano para pruebas
$new_password_plain = "1234";

// Hashear la contraseña
$new_password_hashed = password_hash($new_password_plain, PASSWORD_BCRYPT);

try {
    // 1. Actualizar contraseñas en la tabla Usuarios
    $sql_usuarios = "UPDATE Usuarios SET Password = ?";
    $stmt_usuarios = $db->prepare($sql_usuarios);
    $stmt_usuarios->execute([$new_password_hashed]);
    echo "Contraseñas de la tabla <b>Usuarios</b> actualizadas correctamente.<br>";

    // 2. Actualizar contraseñas en la tabla Trabajadores
    $sql_trabajadores = "UPDATE Trabajadores SET Password = ?";
    $stmt_trabajadores = $db->prepare($sql_trabajadores);
    $stmt_trabajadores->execute([$new_password_hashed]);
    echo "Contraseñas de la tabla <b>Trabajadores</b> actualizadas correctamente.<br>";

    echo "<br><b>¡Proceso completado con éxito!</b>";
} catch (PDOException $e) {
    echo "Error durante la actualización: " . $e->getMessage();
}
?>