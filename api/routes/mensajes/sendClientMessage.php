<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

// Obtener los datos enviados por POST
$id_usuario = isset($_POST['id_usuario']) ? (int)$_POST['id_usuario'] : 0;
$email = $_POST['email'] ?? '';
$asunto = $_POST['asunto'] ?? '';
$mensaje = $_POST['mensaje'] ?? '';

// Validar que los datos estén completos
if ($id_usuario <= 0 || empty($email) || empty($asunto) || empty($mensaje)) {
    echo json_encode([
        "success" => false,
        "message" => "Datos incompletos. Por favor, rellena todos los campos."
    ]);
    exit;
}

try {
    // Preparar la consulta para insertar el mensaje
    $sql = "INSERT INTO mensajes_cliente (ID_usuario, Email, Asunto, Mensaje, Fecha, Leido)
            VALUES (?, ?, ?, ?, NOW(), FALSE)";
    $stmt = $db->prepare($sql);
    $stmt->execute([$id_usuario, $email, $asunto, $mensaje]);

    // Respuesta exitosa
    echo json_encode([
        "success" => true,
        "message" => "Mensaje enviado correctamente. El asesor lo revisará pronto."
    ]);
} catch (PDOException $e) {
    // En caso de error en la base de datos
    echo json_encode([
        "success" => false,
        "message" => "Error al enviar el mensaje: " . $e->getMessage()
    ]);
}
