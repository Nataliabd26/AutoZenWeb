<?php 
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

if (isset($_POST['FechaInicio']) && isset($_POST['FechaFin'])) { 
    $fechaInicio = $_POST['FechaInicio']; 
    $fechaFin = $_POST['FechaFin']; 

    try { 
        $query = "SELECT v.* FROM Vehiculos v WHERE v.ID NOT IN (
                    SELECT VehiculoID FROM Reservas 
                    WHERE (FechaInicio <= :fechaFin AND FechaFin >= :fechaInicio)
                  )"; 

        $stmt = $db->prepare($query); 
        $stmt->bindParam(':fechaInicio', $fechaInicio); 
        $stmt->bindParam(':fechaFin', $fechaFin); 
        $stmt->execute(); 

        $vehiculos = $stmt->fetchAll(PDO::FETCH_ASSOC); 

        // Construir URL base dinámica
        $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
        $baseImgUrl = $protocol . $_SERVER['HTTP_HOST'] . "/AutoZen/vehicles_images/";

        foreach ($vehiculos as &$v) { 
            $v['imagenRuta'] = !empty($v['imagenRuta']) ? $baseImgUrl . $v['imagenRuta'] : $baseImgUrl . "car.png"; 
        } 

        echo json_encode($vehiculos, JSON_UNESCAPED_UNICODE); 
    } catch (PDOException $e) { 
        echo json_encode(["error" => $e->getMessage()]); 
    } 
}
?>