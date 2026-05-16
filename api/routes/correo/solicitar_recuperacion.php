<?php
// 1. Cabeceras CORS y tipo de respuesta
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// 2. Dependencias con rutas corregidas para la carpeta 'correo'
require_once "../../config/conexion.php"; 
require_once "correo.php"; 

// 3. Obtener el correo del cuerpo de la petición (JSON)
$input = json_decode(file_get_contents("php://input"), true);
$email = isset($input['email']) ? trim($input['email']) : null;

if (!$email) {
    echo json_encode(["success" => false, "message" => "El correo electrónico es obligatorio."]);
    exit;
}

try {
    // Inicializamos la conexión a la base de datos
    $conexionObj = new Conexion();
    $db = $conexionObj->conectar(); 

    // 4. Verificar si el usuario existe en la base de datos
    $query = "SELECT id, nombre FROM usuarios WHERE email = :email LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':email', $email);
    $stmt->execute();
    $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

    // Seguridad por oscurecimiento: Si no existe, damos una respuesta genérica de éxito
    // para evitar que atacantes descubran qué correos están registrados en el sistema.
    if (!$usuario) {
        echo json_encode(["success" => true, "message" => "Si el correo está registrado, recibirás un enlace en breve."]);
        exit;
    }

    // 5. Crear el enlace de recuperación dinámico para la interfaz web
    $nombreUsuario = $usuario['nombre'];
    $enlaceRestablecer = "http://localhost/AutoZenWeb/AutoZenWeb/public/reset_password.html?email=" . urlencode($email);

    // 6. Diseñar el cuerpo del correo en HTML con formato limpio
    $asunto = "Restablecer clave - AutoZen";
    $cuerpo = "
    <html>
    <head>
        <meta charset='UTF-8'>
    </head>
    <body style='font-family: sans-serif; color: #334155; line-height: 1.6;'>
        <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #f1f5f9; border-radius: 12px;'>
            <h2 style='color: #4f46e5;'>Hola, " . htmlspecialchars($nombreUsuario) . "</h2>
            <p>Hemos recibido una solicitud para restablecer la contraseña de tu cuenta en <strong>AutoZen</strong>.</p>
            <p>Para continuar con el proceso, por favor haz clic en el siguiente botón:</p>
            <p style='margin: 30px 0; text-align: center;'>
                <a href='" . $enlaceRestablecer . "' style='background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 8px; display: inline-block;'>Restablecer contraseña</a>
            </p>
            <p style='font-size: 12px; color: #94a3b8;'>Si tú no solicitaste este cambio, puedes ignorar este correo de forma segura.</p>
        </div>
    </body>
    </html>";

    // 7. Enviar el correo usando tu función de 'correo.php'
    $enviado = enviarcorreo($email, $asunto, $cuerpo);

    echo json_encode(["success" => true, "message" => "Si el correo está registrado, recibirás un enlace en breve."]);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error en el servidor de base de datos."]);
} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => "Error al procesar el envío del correo."]);
}