<?php 
/**
 * Script para obtener la lista de vehículos desde la base de datos.
 * Ajustado para resolver rutas de imágenes en servidores con carpetas anidadas.
 */

header('Content-Type: application/json; charset=utf-8'); 

// Importación de configuraciones necesarias
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

try { 
    // 1. Capturar parámetros (id_filial para filtrar por sede si es necesario)
    $idFilial = (isset($_REQUEST['id_filial']) && is_numeric($_REQUEST['id_filial'])) ? (int) $_REQUEST['id_filial'] : null; 

    /**
     * 2. Configuración de la ruta base de imágenes.
     * Basado en tus pruebas, la ruta correcta es: 
     * http://localhost/AutoZenWeb/AutoZenWeb/vehicles_images/
     */
    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
    $host = $_SERVER['HTTP_HOST'];
    
    // Forzamos la ruta absoluta confirmada para evitar errores 404
    $baseImgUrl = $protocol . $host . "/AutoZenWeb/AutoZenWeb/vehicles_images/"; 

    // 3. Lógica de consulta SQL
    if ($idFilial) { 
        // Primero obtenemos la ciudad de la filial solicitada
        $stmtC = $db->prepare("SELECT Ciudad FROM Filiales WHERE ID = :id"); 
        $stmtC->execute([':id' => $idFilial]); 
        $filial = $stmtC->fetch(PDO::FETCH_ASSOC); 

        if (!$filial) {
            throw new Exception("Filial no encontrada.");
        }

        // Filtramos vehículos por la ciudad de esa filial
        $sql = "SELECT * FROM Vehiculos WHERE Ciudad = :ciudad ORDER BY Marca, Modelo, ID DESC"; 
        $stmt = $db->prepare($sql); 
        $stmt->execute([':ciudad' => $filial['Ciudad']]); 
    } else { 
        // Si no hay filial, obtenemos toda la flota
        $stmt = $db->query("SELECT * FROM Vehiculos ORDER BY Marca, Modelo, ID DESC"); 
    } 

    $vehiculos = $stmt->fetchAll(PDO::FETCH_ASSOC); 

    /**
     * 4. Procesamiento de resultados
     * Iteramos sobre cada vehículo para "cocinar" la URL completa de su imagen.
     */
    foreach ($vehiculos as &$v) { 
        // Intentamos obtener el nombre del archivo de varias posibles columnas
        $nombreArchivo = null;
        if (!empty($v['imagenRuta'])) $nombreArchivo = $v['imagenRuta'];
        else if (!empty($v['Imagen'])) $nombreArchivo = $v['Imagen'];
        else if (!empty($v['imagen'])) $nombreArchivo = $v['imagen'];

        // Si existe el nombre del archivo, construimos la URL; si no, ponemos una por defecto
        if ($nombreArchivo) {
            $v['imagenRuta'] = $baseImgUrl . trim($nombreArchivo);
        } else {
            $v['imagenRuta'] = $baseImgUrl . "car.png"; 
        }
    } 

    // 5. Respuesta final en formato JSON
    echo json_encode([ 
        "success" => true, 
        "vehiculos" => $vehiculos 
    ], JSON_UNESCAPED_UNICODE); 

} catch (Throwable $e) { 
    // Gestión de errores
    http_response_code(500);
    echo json_encode([ 
        "success" => false, 
        "message" => "Error en el servidor: " . $e->getMessage() 
    ]); 
}
?>