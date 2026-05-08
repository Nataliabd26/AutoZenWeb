-- Borrado y creación de la base de datos
DROP DATABASE IF EXISTS AutoZenWeb;
CREATE DATABASE AutoZenWeb;
USE AutoZenWeb;

-- Tabla Usuarios
CREATE TABLE Usuarios (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL,
    Apellidos VARCHAR(50) NOT NULL,
    Email VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    DNI VARCHAR(9) NOT NULL,
    Usuario VARCHAR(50) NOT NULL UNIQUE,
    Telefono VARCHAR(15) UNIQUE
);

-- Tabla Filiales
CREATE TABLE Filiales (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Direccion VARCHAR(255) NOT NULL,
    Ciudad VARCHAR(50) NOT NULL,
    Encargado VARCHAR(100),
    Telefono VARCHAR(15),
    Email VARCHAR(100),
    FechaCreacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla Trabajadores
CREATE TABLE Trabajadores (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Email VARCHAR(255) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL,
    Nombre VARCHAR(255),
    Apellidos VARCHAR(255),
    DNI VARCHAR(9),
    Rol ENUM('administrador', 'administrador_filial', 'asesor') NOT NULL,
    ID_filial INT,
    FOREIGN KEY (ID_filial) REFERENCES Filiales(ID)
);

-- Tabla Vehiculos 
CREATE TABLE Vehiculos (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    Marca VARCHAR(50) NOT NULL,
    Modelo VARCHAR(50) NOT NULL,
    Ano INT,
    Kilometros INT,
    Precio DECIMAL(10,2),
    Ciudad VARCHAR(50) NOT NULL,
    Plazas INT,
    Transmision VARCHAR(50) NOT NULL,
    imagenRuta VARCHAR(255)
);

-- Tabla Reservas
CREATE TABLE Reservas (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    UsuarioID INT,
    VehiculoID INT,
    FechaInicio DATE,
    HoraInicio TIME,
    FechaFin DATE,
    HoraFin TIME,
    MetodoPago ENUM('EFECTIVO','TARJETA') NOT NULL, 
    ImporteTotal DECIMAL(10,2) NOT NULL,           
    NombrePagador VARCHAR(50),                     
    ApellidosPagador VARCHAR(50),                   
    DniPagador VARCHAR(9),                          
    TelefonoPagador VARCHAR(15),                    
    FOREIGN KEY (UsuarioID) REFERENCES Usuarios(ID),
    FOREIGN KEY (VehiculoID) REFERENCES Vehiculos(ID)
);

-- Tabla Mensajes de Atención al Cliente
CREATE TABLE mensajes_cliente (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    ID_usuario INT NOT NULL,
    Email VARCHAR(255) NOT NULL,
    Asunto VARCHAR(255) NOT NULL,
    Mensaje TEXT NOT NULL,
    Fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Leido BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (ID_usuario) REFERENCES Usuarios(ID)
);

-- Tabla de Respuestas del Asesor
CREATE TABLE respuestas_asesor (
    ID INT AUTO_INCREMENT PRIMARY KEY,
    ID_mensaje INT NOT NULL,
    Email_destino VARCHAR(255) NOT NULL,
    Contenido TEXT NOT NULL,
    Fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ID_mensaje) REFERENCES mensajes_cliente(ID)
);

-- Tabla Favoritos (usuarios ↔ vehículos)
CREATE TABLE IF NOT EXISTS Favoritos (
    UsuarioID INT NOT NULL,
    VehiculoID INT NOT NULL,
    PRIMARY KEY (UsuarioID, VehiculoID),
    FOREIGN KEY (UsuarioID) REFERENCES Usuarios(ID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (VehiculoID) REFERENCES Vehiculos(ID) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Inserción de filiales
INSERT INTO Filiales (Nombre, Direccion, Ciudad, Encargado, Telefono, Email) VALUES
('Filial Madrid', 'Calle Gran Vía 45, Madrid', 'Madrid', 'Juan Pérez', '911234567', 'madrid@autozen.com'),
('Filial Barcelona', 'Avenida Diagonal 20, Barcelona', 'Barcelona', 'Ana García', '933876543', 'barcelona@autozen.com'),
('Filial Sevilla', 'Calle San Fernando 30, Sevilla', 'Sevilla', 'Pedro López', '954321987', 'sevilla@autozen.com');

-- Inserción de vehículos con rutas de imagen ejemplo
INSERT INTO Vehiculos (Marca, Modelo, Ano, Kilometros, Precio, Ciudad, Plazas, Transmision, imagenRuta) VALUES
('Ford', 'Mondeo', 2020, 10000, 60, 'Sevilla', 5, 'Manual', 'ford_mondeo.jpg'),
('Ford', 'Focus', 2021, 20000, 70, 'Madrid', 4, 'Automático', 'ford_focus.jpg'),
('Ford', 'Fiesta', 2022, 30000, 65, 'Barcelona', 6, 'Manual', 'ford_fiesta.jpg'),
('Seat', 'Leon', 2022, 30000, 79, 'Sevilla', 6, 'Automático', 'seat_leon.jpg'),
('Seat', 'Ibiza', 2022, 30000, 72, 'Madrid', 6, 'Manual', 'seat_ibiza.jpg'),
('Seat', 'Toledo', 2022, 30000, 58, 'Barcelona', 6, 'Automático', 'seat_toledo.jpg'),
('Bmw', 'Serie 1', 2022, 30000, 98, 'Sevilla', 6, 'Manual', 'bmw_serie1.jpg'),
('Bmw', 'Serie 2', 2022, 30000, 95, 'Madrid', 6, 'Automático', 'bmw_serie2.jpg'),
('Bmw', 'X6', 2022, 30000, 110, 'Barcelona', 6, 'Manual', 'bmw_x6.jpg'),
('Bmw', 'X5', 2022, 30000, 115, 'Sevilla', 6, 'Automático', 'bmw_x5.jpg'),
('Mercedes', 'Amg', 2022, 30000, 103, 'Madrid', 6, 'Manual', 'mercedes_amg.jpg'),
('Mercedes', 'Cla', 2022, 30000, 97, 'Barcelona', 6, 'Automático', 'mercedes_cla.jpg'),
('Mercedes', 'Clase A', 2022, 30000, 88, 'Sevilla', 6, 'Manual', 'mercedes_clasea.jpg'),
('Mercedes', 'Citan', 2022, 30000, 85, 'Madrid', 6, 'Automático', 'mercedes_citan.jpg'),
('Hyundai', 'Tucson', 2022, 30000, 66, 'Barcelona', 6, 'Manual', 'hyundai_tucson.jpg'),
('Hyundai', 'i20', 2022, 30000, 59, 'Sevilla', 6, 'Automático', 'hyundai_i20.jpg'),
('Hyundai', 'Bayon', 2022, 30000, 62, 'Madrid', 6, 'Manual', 'hyundai_bayon.jpg'),
('Hyundai', 'Kona', 2022, 30000, 70, 'Barcelona', 6, 'Automático', 'hyundai_kona.jpg'),
('Citroen', 'C3', 2022, 30000, 61, 'Sevilla', 6, 'Manual', 'citroen_c3.jpg'),
('Citroen', 'C5', 2022, 30000, 59, 'Madrid', 6, 'Automático', 'citroen_c5.jpg'),
('Citroen', 'C4', 2022, 30000, 77, 'Barcelona', 6, 'Manual', 'citroen_c4.jpg'),
('Citroen', 'Berlingo', 2022, 30000, 66, 'Sevilla', 6, 'Automático', 'citroen_berlingo.jpg'),
('Citroen', 'Jumpy Furgon', 2022, 30000, 50, 'Madrid', 6, 'Manual', 'citroen_jumpyfurgon.jpg');

--  Insertar usuarios (clientes) con contraseñas hasheadas
INSERT INTO Usuarios (Nombre, Apellidos, Email, Password, DNI, Usuario) VALUES 
('Natalia', 'Blanco', 'natalia@gmail.com', '$2y$10$hOoUyJcb6F1WcwiSjBDBAOx6ttomSVljGxB3ScMTc5F0p1U0fxXI2', '12345678A', 'natalia123'),
('Virginia', 'López', 'virginia@gmail.com', '$2y$10$0qrMTguBK9P/lQW16101Xuy/.DinNCZkyzYBZkrrUcY.TmCWzr14u', '23456789B', 'virgilopez'),
('Gonzalo', 'Díaz', 'gonzalo@gmail.com', '$2y$10$MWkglbN41ZTZqmGDnd/.w.r2MfwTQGw/78JtAO.sNTCy81/VT3VU6', '34567890C', 'gondiaz'),
('Carlos', 'Gómez', 'carlos@gmail.com', '$2y$10$wLWm/ihrp4Zu.B.LG5ucbuLAQ7OgYqwLqxD.vVo.ligl8fjt/0eXW', '56789012E', 'cargomz');

-- Insertar trabajadores 
INSERT INTO Trabajadores (Email, Password, Nombre, Apellidos, DNI, Rol, ID_filial) VALUES
('admin@empresa.com', '$2y$10$MvLAtgACnlGazCMkThTGUOucYuWn75t4Ygjda35SUn8cDtKMn0TeG', 'Natalia', 'Blanco', '00000001A', 'administrador', NULL),
('madrid.admin@empresa.com', '$2y$10$fwW6143ADGROGxkMp3udAOImG2hV9wNBdUsBOFSf58tka2eBg1lra', 'María', 'Sánchez', '00000002B', 'administrador_filial', 1),
('barcelona.admin@empresa.com', '$2y$10$P0fVlzzNkmghtya9OhkwOuxYyT3c6LTpbV/ErRvte6P31TrQc1lMu', 'Luis', 'Martínez', '00000003C', 'administrador_filial', 2),
('sevilla.admin@empresa.com', '$2y$10$E.VJT8n2Ejn71IPMSmgmMONy3bXS7N4H2nJC8MqzyQAVHmAZUDC46', 'Carmen', 'Hernández', '00000004D', 'administrador_filial', 3),
('asesor@empresa.com', '$2y$10$6H3VyzM1Ot2lrGlSlwHDTuQm6HLiuE1d1RdUcY7QS5rfmw8vtpNza', 'Pedro', 'López', '00000005E', 'asesor', 1);