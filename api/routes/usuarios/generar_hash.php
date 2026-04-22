<?php

header('Content-Type: text/plain; charset=utf-8');

$contraseñas = [
    "1234", // Contraseña para Natalia
    "1234", // Contraseña para Virginia
    "1234", // Contraseña para Gonzalo
    "1234", // Contraseña para Carlos
    "1234", // Contraseña para Admin
    "1234", // Contraseña para María
    "1234", // Contraseña para Luis
    "1234", // Contraseña para Carmen
    "1234", // Contraseña para Pedro
    "1234", // Contraseña para Ana
    "1234", // Contraseña para Juan
];

// Iteramos sobre las contraseñas y generamos el hash para cada una
foreach ($contraseñas as $password) {
    // Generar el hash con PASSWORD_BCRYPT
    $hash = password_hash($password, PASSWORD_BCRYPT);
    
    // Imprimir el hash generado
    echo "Hash para la contraseña '$password': $hash\n";
}
?>
