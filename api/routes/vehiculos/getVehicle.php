<?php 
/**
 * Script para obtener la lista de vehículos desde la base de datos.
 * Ajustado para resolver rutas de imágenes en servidores con carpetas anidadas.
 * Ubicación real de imágenes: /public/vehicles_images/
 */

header('Content-Type: application/json; charset=utf-8'); 

// Importación de configuraciones necesarias (Subiendo niveles hasta llegar a config)
require_once "../../config/cors.php"; 
require_once "../../config/conexion.php"; 

try { 
    // 1. Capturar parámetros (id_filial para filtrar por sede si es necesario)
    $idFilial = (isset($_REQUEST['id_filial']) && is_numeric($_REQUEST['id_filial'])) ? (int) $_REQUEST['id_filial'] : null; 

    /**
     * 2. Configuración de la ruta base de imágenes.
     */
    $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? "https://" : "http://";
    $host = $_SERVER['HTTP_HOST'];
    
    // URL absoluta para evitar errores 404 en el Frontend
    $baseImgUrl = $protocol . $host . "/AutoZenWeb/AutoZenWeb/public/vehicles_images/"; 

    // 3. Lógica de consulta SQL
    if ($idFilial) { 
        // Primero obtenemos la ciudad de la filial solicitada para filtrar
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
        // Si no hay filial especificada, obtenemos toda la flota disponible
        $stmt = $db->query("SELECT * FROM Vehiculos ORDER BY Marca, Modelo, ID DESC"); 
    } 

    $vehiculos = $stmt->fetchAll(PDO::FETCH_ASSOC); 

    /**
     * 4. Procesamiento de resultados
     * Iteramos sobre cada vehículo para "cocinar" la URL completa de su imagen.
     * Esto evita que el Frontend tenga que adivinar la ruta.
     */
    foreach ($vehiculos as &$v) { 
        // Intentamos obtener el nombre del archivo de la columna correspondiente
        $nombreArchivo = null;
        if (!empty($v['imagenRuta'])) {
            $nombreArchivo = $v['imagenRuta'];
        } else if (!empty($v['Imagen'])) {
            $nombreArchivo = $v['Imagen'];
        }

        // Si existe el nombre en la DB, limpiamos posibles rutas antiguas y concatenamos
        if ($nombreArchivo) {
            // Usamos basename por si la base de datos guarda rutas completas antiguas
            $v['imagenRuta'] = $baseImgUrl . basename(trim($nombreArchivo));
        } else {
            // Imagen de respaldo si no hay ninguna definida
            $v['imagenRuta'] = $baseImgUrl . "car.png"; 
        }
    } 

    // 5. Respuesta final en formato JSON
    echo json_encode([ 
        "success" => true, 
        "vehiculos" => $vehiculos 
    ], JSON_UNESCAPED_UNICODE); 

} catch (Throwable $e) { 
    // Gestión de errores: enviamos código 500 y el mensaje detallado
    http_response_code(500);
    echo json_encode([ 
        "success" => false, 
        "message" => "Error en el servidor: " . $e->getMessage() 
    ]); 
}
?>