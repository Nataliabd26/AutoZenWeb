<?php 
header('Content-Type: application/json; charset=utf-8'); 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

try { 
    $idFilial = (isset($_REQUEST['id_filial']) && is_numeric($_REQUEST['id_filial'])) ? (int) $_REQUEST['id_filial'] : null; 

    // Detectar URL para las imágenes
    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
    $baseImgUrl = $protocol . $_SERVER['HTTP_HOST'] . "/AutoZenWeb/vehicles_images/"; 

    if ($idFilial) { 
        $stmtC = $db->prepare("SELECT Ciudad FROM Filiales WHERE ID = :id"); 
        $stmtC->execute([':id' => $idFilial]); 
        $filial = $stmtC->fetch(PDO::FETCH_ASSOC); 

        $sql = "SELECT * FROM Vehiculos WHERE Ciudad = :ciudad ORDER BY Marca, Modelo, ID DESC"; 
        $stmt = $db->prepare($sql); 
        $stmt->execute([':ciudad' => $filial['Ciudad']]); 
    } else { 
        $stmt = $db->query("SELECT * FROM Vehiculos ORDER BY Marca, Modelo, ID DESC"); 
    } 

    $vehiculos = $stmt->fetchAll(PDO::FETCH_ASSOC); 

    foreach ($vehiculos as &$v) { 
        $v['imagenRuta'] = !empty($v['imagenRuta']) ? $baseImgUrl . $v['imagenRuta'] : $baseImgUrl . "car.png"; 
    } 

    echo json_encode([ "success" => true, "vehiculos" => $vehiculos ], JSON_UNESCAPED_UNICODE); 

} catch (Throwable $e) { 
    echo json_encode([ "success" => false, "message" => $e->getMessage() ]); 
}
?>