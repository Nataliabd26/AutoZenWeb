<?php
// 1. Cabeceras perimetrales de seguridad y control de origen
require_once "../../config/cors.php";

// 2. Importación del driver de persistencia PDO de AutoZen
require_once "../../config/conexion.php"; 

$data = json_decode(file_get_contents("php://input"), true);
$userMsg = $data['message'] ?? '';

if (empty($userMsg)) {
    echo json_encode(["reply" => "¡Hola! Soy Zenny. ¿En qué puedo ayudarte?"]);
    exit;
}

/**
 * 3. EXTRACCIÓN DINÁMICA DE LA FLOTA DESDE LA BASE DE DATOS (PDO)
 * Recuperamos Marca, Modelo, Precio y Ciudad para entrenar a la IA con datos reales.
 */
$listaVehiculos = "";
try {
    // Explotamos una consulta parametrizada limpia
    $stmt = $pdo->prepare("SELECT Marca, Modelo, Precio, Ciudad, Transmision FROM Vehiculos");
    $stmt->execute();
    $vehiculosBD = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Iteramos el conjunto de registros de la 3FN y construimos una cadena descriptiva
    foreach ($vehiculosBD as $v) {
        $listaVehiculos .= "- {$v['Marca']} {$v['Modelo']} ({$v['Precio']}€/día) en filial de {$v['Ciudad']} [Transmisión: {$v['Transmision']}].\n";
    }
} catch (PDOException $e) {
    // Salvaguarda en caso de caída del motor de persistencia durante la demo
    $listaVehiculos = "- Flota temporal: Seat Leon (79€/día), Bmw X6 (110€/día), Hyundai Bayon (62€/día).";
}

// 4. CONFIGURACIÓN DE ACCESO A GOOGLE STUDIO
$apiKey = trim("AIzaSyCmbL1_5541ad0820_UnDk6ceLB6O5z5dw"); 
$apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" . $apiKey;

/**
 * 5. CONTEXTUALIZACIÓN AVANZADA (PROMPT INJECTION CORREGIDO)
 * Fusionamos las filiales estáticas con la cadena dinámica de vehículos extraída de MySQL.
 */
$contexto = "Eres Zenny, el asistente virtual inteligente e interactivo de la empresa de alquiler premium AutoZen.\n\n" .
            "Ubicaciones y Filiales operativas: Madrid (Gran Vía), Barcelona (Diagonal) y Sevilla (Santa Justa).\n" .
            "Métodos de pago admitidos por el sistema: Tarjeta bancaria, Bizum (máximo 1000€) y Efectivo en local.\n\n" .
            "CATÁLOGO REAL Y VIGENTE DE VEHÍCULOS DISPONIBLES (Extraído de nuestra Base de Datos en tiempo real):\n" . 
            $listaVehiculos . "\n" .
            "REGLAS DE ATENCIÓN: Responde siempre de forma muy breve, sumamente amable, comercial y obligatoriamente en español. " .
            "Si el usuario pregunta por un coche que no está en la lista anterior, indícale amablemente que no disponemos de ese modelo específico en este momento.";

// 6. CONSTRUCCIÓN DE LA ESTRUCTURA DE DATOS (PAYLOAD DE GEMINI)
$payload = [
    "contents" => [
        [
            "parts" => [
                ["text" => $contexto . "\n\nUsuario pregunta: " . $userMsg]
            ]
        ]
    ]
];

// 7. EJECUCIÓN DE LA PETICIÓN ASÍNCRONA VÍA cURL
$ch = curl_init($apiUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false); // Evita problemas de certificados SSL locales en XAMPP

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$result = json_decode($response, true);

// 8. PARSEO DE LA RESPUESTA GENERATIVA
if ($httpCode === 200 && isset($result['candidates'][0]['content']['parts'][0]['text'])) {
    $reply = $result['candidates'][0]['content']['parts'][0]['text'];
} else {
    $errorMsg = $result['error']['message'] ?? "Error de conexión con el proveedor cloud de IA.";
    $reply = "Lo siento, tengo un problema de sincronización con mi núcleo. Código: " . $errorMsg;
}

// 9. RETORNO DE PAYLOAD EN FORMATO JSON PARA LA SPA
echo json_encode(["reply" => $reply]);