<?php
require_once "../../config/cors.php";

$data = json_decode(file_get_contents("php://input"), true);
$userMsg = $data['message'] ?? '';

if (empty($userMsg)) {
    echo json_encode(["reply" => "¡Hola! Soy Zenny. ¿En qué puedo ayudarte?"]);
    exit;
}

// 1. TU CLAVE (Ya sabemos que funciona porque listó los modelos)
$apiKey = trim("AIzaSyCmbL1_5541ad0820_UnDk6ceLB6O5z5dw"); 

// 2. URL CON EL MODELO QUE TU CUENTA SÍ TIENE (gemini-2.5-flash)
$apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" . $apiKey;

$contexto = "Eres Zenny, el asistente de la empresa AutoZen. 
Coches disponibles: Seat León (45€/día), BMW X6 (150€/día), Hyundai Bayon (60€/día).
Ubicaciones: Madrid, Barcelona y Sevilla.
Pagos: Tarjeta, Bizum y Efectivo.
Responde de forma muy breve, amable y siempre en español.";

// 3. ESTRUCTURA DE DATOS
$payload = [
    "contents" => [
        [
            "parts" => [
                ["text" => $contexto . "\n\nUsuario pregunta: " . $userMsg]
            ]
        ]
    ]
];

$ch = curl_init($apiUrl);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$result = json_decode($response, true);

if ($httpCode === 200 && isset($result['candidates'][0]['content']['parts'][0]['text'])) {
    $reply = $result['candidates'][0]['content']['parts'][0]['text'];
} else {
    // Si algo falla, ahora nos dirá el error exacto de la versión 2.5
    $errorMsg = $result['error']['message'] ?? "Error de conexión";
    $reply = "Lo siento, tengo un problema con el modelo 2.5. Error: " . $errorMsg;
}

echo json_encode(["reply" => $reply]);