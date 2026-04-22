<?php
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

header('Content-Type: application/json; charset=utf-8');

try {
    // Si viene id_usuario por GET o POST, filtramos
    $idUsuario = 0;
    if (isset($_GET['id_usuario'])) {
        $idUsuario = (int) $_GET['id_usuario'];
    } elseif (isset($_POST['id_usuario'])) {
        $idUsuario = (int) $_POST['id_usuario'];
    }

    if ($idUsuario > 0) {
        // Mensajes solo de ese usuario (modo cliente)
        $sql = "SELECT ID, ID_usuario, Email, Asunto, Mensaje, Fecha, Leido 
                FROM mensajes_cliente WHERE ID_usuario = ? ORDER BY Fecha DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute([$idUsuario]);
    } else {
        // Los mensajes (modo asesor)
        $sql = "SELECT ID, ID_usuario, Email, Asunto, Mensaje, Fecha, Leido 
                FROM mensajes_cliente ORDER BY Fecha DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute();
    }

    $mensajes = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(["success" => true, "mensajes" => $mensajes]);

} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
}