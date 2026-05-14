-- ============================================================
-- BASE DE DATOS: AutoZenWeb
-- ============================================================
DROP DATABASE IF EXISTS AutoZenWeb;
CREATE DATABASE AutoZenWeb CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE AutoZenWeb;

-- --------------------------------------------------------
-- 1. TABLA: Filiales
-- --------------------------------------------------------
CREATE TABLE Filiales (
  ID int(11) NOT NULL AUTO_INCREMENT,
  Nombre varchar(100) NOT NULL,
  Direccion varchar(255) NOT NULL,
  Ciudad varchar(50) NOT NULL,
  Encargado varchar(100) DEFAULT NULL,
  Telefono varchar(15) DEFAULT NULL,
  Email varchar(100) DEFAULT NULL,
  FechaCreacion timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO Filiales (ID, Nombre, Direccion, Ciudad, Encargado, Telefono, Email) VALUES
(1, 'Filial Madrid', 'Calle Gran Vía 45, Madrid', 'Madrid', 'Juan Pérez', '911234567', 'madrid@autozen.com'),
(2, 'Filial Barcelona', 'Avenida Diagonal 20, Barcelona', 'Barcelona', 'Ana García', '933876543', 'barcelona@autozen.com'),
(3, 'Filial Sevilla', 'Calle San Fernando 30, Sevilla', 'Sevilla', 'Pedro López', '954321987', 'sevilla@autozen.com');

-- --------------------------------------------------------
-- 2. TABLA: Usuarios (Clientes)
-- --------------------------------------------------------
CREATE TABLE Usuarios (
  ID int(11) NOT NULL AUTO_INCREMENT,
  Nombre varchar(50) NOT NULL,
  Apellidos varchar(50) NOT NULL,
  Email varchar(50) NOT NULL,
  Password varchar(255) NOT NULL,
  DNI varchar(9) NOT NULL,
  Usuario varchar(50) NOT NULL,
  Telefono varchar(15) DEFAULT NULL,
  PRIMARY KEY (ID),
  UNIQUE KEY Email (Email),
  UNIQUE KEY Usuario (Usuario),
  UNIQUE KEY Telefono (Telefono)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO Usuarios (ID, Nombre, Apellidos, Email, Password, DNI, Usuario, Telefono) VALUES
(1, 'Natalia', 'Blanco', 'natalia@gmail.com', '$2y$10$hOoUyJcb6F1WcwiSjBDBAOx6ttomSVljGxB3ScMTc5F0p1U0fxXI2', '12345678A', 'natalia123', NULL),
(2, 'Virginia', 'López', 'virginia@gmail.com', '$2y$10$0qrMTguBK9P/lQW16101Xuy/.DinNCZkyzYBZkrrUcY.TmCWzr14u', '23456789B', 'virgilopez', NULL),
(3, 'Gonzalo', 'Díaz', 'gonzalo@gmail.com', '$2y$10$MWkglbN41ZTZqmGDnd/.w.r2MfwTQGw/78JtAO.sNTCy81/VT3VU6', '34567890C', 'gondiaz', NULL),
(4, 'Carlos', 'Gómez', 'carlos@gmail.com', '$2y$10$wLWm/ihrp4Zu.B.LG5ucbuLAQ7OgYqwLqxD.vVo.ligl8fjt/0eXW', '56789012E', 'cargomz', NULL);

-- --------------------------------------------------------
-- 3. TABLA: Trabajadores
-- --------------------------------------------------------
CREATE TABLE Trabajadores (
  ID int(11) NOT NULL AUTO_INCREMENT,
  Email varchar(255) NOT NULL,
  Password varchar(255) NOT NULL,
  Nombre varchar(255) DEFAULT NULL,
  Apellidos varchar(255) DEFAULT NULL,
  DNI varchar(9) DEFAULT NULL,
  Rol enum('administrador','administrador_filial','asesor') NOT NULL,
  ID_filial int(11) DEFAULT NULL,
  PRIMARY KEY (ID),
  UNIQUE KEY Email (Email),
  KEY ID_filial (ID_filial)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO Trabajadores (ID, Email, Password, Nombre, Apellidos, DNI, Rol, ID_filial) VALUES
(1, 'admin@empresa.com', '$2y$10$MvLAtgACnlGazCMkThTGUOucYuWn75t4Ygjda35SUn8cDtKMn0TeG', 'Natalia', 'Blanco', '00000001A', 'administrador', NULL),
(2, 'madrid.admin@empresa.com', '$2y$10$fwW6143ADGROGxkMp3udAOImG2hV9wNBdUsBOFSf58tka2eBg1lra', 'María', 'Sánchez', '00000002B', 'administrador_filial', 1),
(3, 'barcelona.admin@empresa.com', '$2y$10$P0fVlzzNkmghtya9OhkwOuxYyT3c6LTpbV/ErRvte6P31TrQc1lMu', 'Luis', 'Martínez', '00000003C', 'administrador_filial', 2),
(4, 'sevilla.admin@empresa.com', '$2y$10$E.VJT8n2Ejn71IPMSmgmMONy3bXS7N4H2nJC8MqzyQAVHmAZUDC46', 'Carmen', 'Hernández', '00000004D', 'administrador_filial', 3),
(5, 'asesor@empresa.com', '$2y$10$6H3VyzM1Ot2lrGlSlwHDTuQm6HLiuE1d1RdUcY7QS5rfmw8vtpNza', 'Pedro', 'López', '00000005E', 'asesor', 1);

-- --------------------------------------------------------
-- 4. TABLA: Vehiculos
-- --------------------------------------------------------
CREATE TABLE Vehiculos (
  ID int(11) NOT NULL AUTO_INCREMENT,
  Marca varchar(50) NOT NULL,
  Modelo varchar(50) NOT NULL,
  Ano int(11) DEFAULT NULL,
  Kilometros int(11) DEFAULT NULL,
  Precio decimal(10,2) DEFAULT NULL,
  Ciudad varchar(50) NOT NULL,
  Plazas int(11) DEFAULT NULL,
  Transmision varchar(50) NOT NULL,
  imagenRuta varchar(255) DEFAULT NULL,
  PRIMARY KEY (ID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO Vehiculos (ID, Marca, Modelo, Ano, Kilometros, Precio, Ciudad, Plazas, Transmision, imagenRuta) VALUES
(1, 'Ford', 'Mondeo', 2020, 10000, 60.00, 'Sevilla', 5, 'Manual', 'ford_mondeo.jpg'),
(2, 'Ford', 'Focus', 2021, 20000, 70.00, 'Madrid', 4, 'Automático', 'ford_focus.jpg'),
(3, 'Ford', 'Fiesta', 2022, 30000, 65.00, 'Barcelona', 6, 'Manual', 'ford_fiesta.jpg'),
(4, 'Seat', 'Leon', 2022, 30000, 79.00, 'Sevilla', 6, 'Automático', 'seat_leon.jpg'),
(5, 'Seat', 'Ibiza', 2022, 30000, 72.00, 'Madrid', 6, 'Manual', 'seat_ibiza.jpg'),
(6, 'Seat', 'Toledo', 2022, 30000, 58.00, 'Barcelona', 6, 'Automático', 'seat_toledo.jpg'),
(7, 'Bmw', 'Serie 1', 2022, 30000, 98.00, 'Sevilla', 6, 'Manual', 'bmw_serie1.jpg'),
(8, 'Bmw', 'Serie 2', 2022, 30000, 95.00, 'Madrid', 6, 'Automático', 'bmw_serie2.jpg'),
(9, 'Bmw', 'X6', 2022, 30000, 110.00, 'Barcelona', 6, 'Manual', 'bmw_x6.jpg'),
(10, 'Bmw', 'X5', 2022, 30000, 115.00, 'Sevilla', 6, 'Automático', 'bmw_x5.jpg'),
(11, 'Mercedes', 'Amg', 2022, 30000, 103.00, 'Madrid', 6, 'Manual', 'mercedes_amg.jpg'),
(12, 'Mercedes', 'Cla', 2022, 30000, 97.00, 'Barcelona', 6, 'Automático', 'mercedes_cla.jpg'),
(13, 'Mercedes', 'Clase A', 2022, 30000, 88.00, 'Sevilla', 6, 'Manual', 'mercedes_clasea.jpg'),
(14, 'Mercedes', 'Citan', 2022, 30000, 85.00, 'Madrid', 6, 'Automático', 'mercedes_citan.jpg'),
(15, 'Hyundai', 'Tucson', 2022, 30000, 66.00, 'Barcelona', 6, 'Manual', 'hyundai_tucson.jpg'),
(16, 'Hyundai', 'i20', 2022, 30000, 59.00, 'Sevilla', 6, 'Automático', 'hyundai_i20.jpg'),
(17, 'Hyundai', 'Bayon', 2022, 30000, 62.00, 'Madrid', 6, 'Manual', 'hyundai_bayon.jpg'),
(18, 'Hyundai', 'Kona', 2022, 30000, 70.00, 'Barcelona', 6, 'Automático', 'hyundai_kona.jpg'),
(19, 'Citroen', 'C3', 2022, 30000, 61.00, 'Sevilla', 6, 'Manual', 'citroen_c3.jpg'),
(20, 'Citroen', 'C5', 2022, 30000, 59.00, 'Madrid', 6, 'Automático', 'citroen_c5.jpg'),
(21, 'Citroen', 'C4', 2022, 30000, 77.00, 'Barcelona', 6, 'Manual', 'citroen_c4.jpg'),
(22, 'Citroen', 'Berlingo', 2022, 30000, 66.00, 'Sevilla', 6, 'Automático', 'citroen_berlingo.jpg'),
(23, 'Citroen', 'Jumpy Furgon', 2022, 30000, 50.00, 'Madrid', 6, 'Manual', 'citroen_jumpyfurgon.jpg');

-- --------------------------------------------------------
-- 5. TABLA: Favoritos
-- --------------------------------------------------------
CREATE TABLE Favoritos (
  UsuarioID int(11) NOT NULL,
  VehiculoID int(11) NOT NULL,
  PRIMARY KEY (UsuarioID,VehiculoID),
  KEY VehiculoID (VehiculoID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO Favoritos (UsuarioID, VehiculoID) VALUES
(1, 7), (1, 8), (1, 9), (1, 19), (1, 22), (2, 8);

-- --------------------------------------------------------
-- 6. TABLA: Reservas
-- --------------------------------------------------------
CREATE TABLE Reservas (
  ID int(11) NOT NULL AUTO_INCREMENT,
  UsuarioID int(11) DEFAULT NULL,
  VehiculoID int(11) DEFAULT NULL,
  FechaInicio date DEFAULT NULL,
  HoraInicio time DEFAULT NULL,
  FechaFin date DEFAULT NULL,
  HoraFin time DEFAULT NULL,
  MetodoPago enum('EFECTIVO','TARJETA') NOT NULL,
  ImporteTotal decimal(10,2) NOT NULL,
  NombrePagador varchar(50) DEFAULT NULL,
  ApellidosPagador varchar(50) DEFAULT NULL,
  DniPagador varchar(9) DEFAULT NULL,
  TelefonoPagador varchar(15) DEFAULT NULL,
  PRIMARY KEY (ID),
  KEY UsuarioID (UsuarioID),
  KEY VehiculoID (VehiculoID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 7. TABLA: mensajes_cliente
-- --------------------------------------------------------
CREATE TABLE mensajes_cliente (
  ID int(11) NOT NULL AUTO_INCREMENT,
  ID_usuario int(11) NOT NULL,
  Email varchar(255) NOT NULL,
  Asunto varchar(255) NOT NULL,
  Mensaje text NOT NULL,
  Fecha timestamp NOT NULL DEFAULT current_timestamp(),
  Leido tinyint(1) DEFAULT 0,
  PRIMARY KEY (ID),
  KEY ID_usuario (ID_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 8. TABLA: respuestas_asesor
-- --------------------------------------------------------
CREATE TABLE respuestas_asesor (
  ID int(11) NOT NULL AUTO_INCREMENT,
  ID_mensaje int(11) NOT NULL,
  Email_destino varchar(255) NOT NULL,
  Contenido text NOT NULL,
  Fecha datetime DEFAULT current_timestamp(),
  PRIMARY KEY (ID),
  KEY ID_mensaje (ID_mensaje)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- RELACIONES (LLAVES FORÁNEAS)
-- --------------------------------------------------------
ALTER TABLE Favoritos
  ADD CONSTRAINT favoritos_ibfk_1 FOREIGN KEY (UsuarioID) REFERENCES Usuarios (ID) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT favoritos_ibfk_2 FOREIGN KEY (VehiculoID) REFERENCES Vehiculos (ID) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE mensajes_cliente
  ADD CONSTRAINT mensajes_cliente_ibfk_1 FOREIGN KEY (ID_usuario) REFERENCES Usuarios (ID);

ALTER TABLE Reservas
  ADD CONSTRAINT reservas_ibfk_1 FOREIGN KEY (UsuarioID) REFERENCES Usuarios (ID),
  ADD CONSTRAINT reservas_ibfk_2 FOREIGN KEY (VehiculoID) REFERENCES Vehiculos (ID);

ALTER TABLE respuestas_asesor
  ADD CONSTRAINT respuestas_asesor_ibfk_1 FOREIGN KEY (ID_mensaje) REFERENCES mensajes_cliente (ID);

ALTER TABLE Trabajadores
  ADD CONSTRAINT trabajadores_ibfk_1 FOREIGN KEY (ID_filial) REFERENCES Filiales (ID);

COMMIT;