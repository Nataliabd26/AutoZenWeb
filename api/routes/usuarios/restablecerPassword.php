<?php
// Recogemos el token (el email hasheado) que viene por la URL
if (isset($_GET['usuario'])) {
    $token = $_GET['usuario'];
} else {
    die("Token inválido o expirado.");
}
?>

<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>AutoZen - Restablecer Contraseña</title>
    <style>
        body { font-family: sans-serif; display: flex; justify-content: center; padding-top: 50px; background: #f4f4f4; }
        .card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); width: 300px; }
        input { width: 100%; padding: 8px; margin: 10px 0; box-sizing: border-box; }
        button { width: 100%; padding: 10px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
    </style>
</head>
<body>
    <div class="card">
        <h2>Nueva Contraseña</h2>
        <form method="POST" action="procesarRestablecimiento.php">
            <input type="hidden" name="token" value="<?php echo htmlspecialchars($token); ?>">
            <label>Escribe tu nueva contraseña:</label>
            <input type="password" name="new_password" required minlength="4">
            <button type="submit">Actualizar contraseña</button>
        </form>
    </div>
</body>
</html>