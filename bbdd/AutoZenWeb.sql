-- ============================================================
-- BASE DE DATOS: AutoZenWeb
-- DESCRIPCIÓN: Sistema integral de gestión de flota y reservas.
-- AUTOR: Equipo AutoZen
-- VERSIÓN: 2.1 (Soporte para Pagos Digitales/Bizum)
-- ============================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- ------------------------------------------------------------
-- Limpieza de Base de Datos previa
-- ------------------------------------------------------------
DROP DATABASE IF EXISTS AutoZenWeb;
CREATE DATABASE AutoZenWeb CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE AutoZenWeb;

-- ------------------------------------------------------------
-- 1. TABLA: Filiales
-- Define las sedes físicas donde se recogen/entregan vehículos.
-- ------------------------------------------------------------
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

INSERT INTO Filiales (Nombre, Direccion, Ciudad, Encargado, Telefono, Email) VALUES
('Filial Madrid', 'Calle Gran Vía 45, Madrid', 'Madrid', 'Juan Pérez', '911234567', 'madrid@autozen.com'),
('Filial Barcelona', 'Avenida Diagonal 20, Barcelona', 'Ana García', '933876543', 'barcelona@autozen.com'),
('Filial Sevilla', 'Calle San Fernando 30, Sevilla', 'Pedro López', '954321987', 'sevilla@autozen.com');

-- ------------------------------------------------------------
-- 2. TABLA: Usuarios
-- Clientes que acceden a la plataforma pública para reservar.
-- ------------------------------------------------------------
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

INSERT INTO Usuarios (Nombre, Apellidos, Email, Password, DNI, Usuario) VALUES
('Natalia', 'Blanco', 'natalia@gmail.com', '$2y$10$hOoUyJcb6F1WcwiSjBDBAOx6ttomSVljGxB3ScMTc5F0p1U0fxXI2', '12345678A', 'natalia123'),
('Virginia', 'López', 'virginia@gmail.com', '$2y$10$0qrMTguBK9P/lQW16101Xuy/.DinNCZkyzYBZkrrUcY.TmCWzr14u', '23456789B', 'virgilopez'),
('Gonzalo', 'Díaz', 'gonzalo@gmail.com', '$2y$10$MWkglbN41ZTZqmGDnd/.w.r2MfwTQGw/78JtAO.sNTCy81/VT3VU6', '34567890C', 'gondiaz'),
('Carlos', 'Gómez', 'carlos@gmail.com', '$2y$10$wLWm/ihrp4Zu.B.LG5ucbuLAQ7OgYqwLqxD.vVo.ligl8fjt/0eXW', '56789012E', 'cargomz');

-- ------------------------------------------------------------
-- 3. TABLA: Trabajadores
-- Personal interno con acceso al panel administrativo.
-- ------------------------------------------------------------
CREATE TABLE Trabajadores (
  ID int(11) NOT NULL AUTO_INCREMENT,
  Email varchar(255) NOT NULL,
  Password varchar(255) NOT NULL,
  Nombre varchar(255) DEFAULT NULL,
  Apellidos varchar(255) DEFAULT NULL,
  DNI varchar(9) DEFAULT NULL,
  Rol enum('administrador','administrador_filial') NOT NULL,
  ID_filial int(11) DEFAULT NULL,
  PRIMARY KEY (ID),
  UNIQUE KEY Email (Email),
  KEY ID_filial (ID_filial)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO Trabajadores (Email, Password, Nombre, Apellidos, DNI, Rol, ID_filial) VALUES
('admin@empresa.com', '$2y$10$MvLAtgACnlGazCMkThTGUOucYuWn75t4Ygjda35SUn8cDtKMn0TeG', 'Natalia', 'Blanco', '00000001A', 'administrador', NULL),
('madrid.admin@empresa.com', '$2y$10$fwW6143ADGROGxkMp3udAOImG2hV9wNBdUsBOFSf58tka2eBg1lra', 'María', 'Sánchez', '00000002B', 'administrador_filial', 1),
('barcelona.admin@empresa.com', '$2y$10$P0fVlzzNkmghtya9OhkwOuxYyT3c6LTpbV/ErRvte6P31TrQc1lMu', 'Luis', 'Martínez', '00000003C', 'administrador_filial', 2),
('sevilla.admin@empresa.com', '$2y$10$E.VJT8n2Ejn71IPMSmgmMONy3bXS7N4H2nJC8MqzyQAVHmAZUDC46', 'Carmen', 'Hernández', '00000004D', 'administrador_filial', 3);

-- ------------------------------------------------------------
-- 4. TABLA: Vehiculos
-- Catálogo de coches. imagenRuta apunta a /vehicles_images/.
-- ------------------------------------------------------------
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

INSERT INTO Vehiculos (Marca, Modelo, Ano, Kilometros, Precio, Ciudad, Plazas, Transmision, imagenRuta) VALUES
('Ford', 'Mondeo', 2020, 10000, 60.00, 'Sevilla', 5, 'Manual', 'ford_mondeo.jpg'),
('Ford', 'Focus', 2021, 20000, 70.00, 'Madrid', 4, 'Automático', 'ford_focus.jpg'),
('Ford', 'Fiesta', 2022, 30000, 65.00, 'Barcelona', 6, 'Manual', 'ford_fiesta.jpg'),
('Seat', 'Leon', 2022, 30000, 79.00, 'Sevilla', 6, 'Automático', 'seat_leon.jpg'),
('Seat', 'Ibiza', 2022, 30000, 72.00, 'Madrid', 6, 'Manual', 'seat_ibiza.jpg'),
('Seat', 'Toledo', 2022, 30000, 58.00, 'Barcelona', 6, 'Automático', 'seat_toledo.jpg'),
('Bmw', 'Serie 1', 2022, 30000, 98.00, 'Sevilla', 6, 'Manual', 'bmw_serie1.jpg'),
('Bmw', 'Serie 2', 2022, 30000, 95.00, 'Madrid', 6, 'Automático', 'bmw_serie2.jpg'),
('Bmw', 'X6', 2022, 30000, 110.00, 'Barcelona', 6, 'Manual', 'bmw_x6.jpg'),
('Bmw', 'X5', 2022, 30000, 115.00, 'Sevilla', 6, 'Automático', 'bmw_x5.jpg'),
('Mercedes', 'Amg', 2022, 30000, 103.00, 'Madrid', 6, 'Manual', 'mercedes_amg.jpg'),
('Mercedes', 'Cla', 2022, 30000, 97.00, 'Barcelona', 6, 'Automático', 'mercedes_cla.jpg'),
('Mercedes', 'Clase A', 2022, 30000, 88.00, 'Sevilla', 6, 'Manual', 'mercedes_clasea.jpg'),
('Mercedes', 'Citan', 2022, 30000, 85.00, 'Madrid', 6, 'Automático', 'mercedes_citan.jpg'),
('Hyundai', 'Tucson', 2022, 30000, 66.00, 'Barcelona', 6, 'Manual', 'hyundai_tucson.jpg'),
('Hyundai', 'i20', 2022, 30000, 59.00, 'Sevilla', 6, 'Automático', 'hyundai_i20.jpg'),
('Hyundai', 'Bayon', 2022, 30000, 62.00, 'Madrid', 6, 'Manual', 'hyundai_bayon.jpg'),
('Hyundai', 'Kona', 2022, 30000, 70.00, 'Barcelona', 6, 'Automático', 'hyundai_kona.jpg'),
('Citroen', 'C3', 2022, 30000, 61.00, 'Sevilla', 6, 'Manual', 'citroen_c3.jpg'),
('Citroen', 'C5', 2022, 30000, 59.00, 'Madrid', 6, 'Automático', 'citroen_c5.jpg'),
('Citroen', 'C4', 2022, 30000, 77.00, 'Barcelona', 6, 'Manual', 'citroen_c4.jpg'),
('Citroen', 'Berlingo', 2022, 30000, 66.00, 'Sevilla', 6, 'Automático', 'citroen_berlingo.jpg'),
('Citroen', 'Jumpy Furgon', 2022, 30000, 50.00, 'Madrid', 6, 'Manual', 'citroen_jumpyfurgon.jpg');

-- ------------------------------------------------------------
-- 5. TABLA: Favoritos
-- Registro de "Me gusta" de los usuarios hacia los vehículos.
-- ------------------------------------------------------------
CREATE TABLE Favoritos (
  UsuarioID int(11) NOT NULL,
  VehiculoID int(11) NOT NULL,
  PRIMARY KEY (UsuarioID,VehiculoID),
  KEY VehiculoID (VehiculoID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO Favoritos (UsuarioID, VehiculoID) VALUES
(1, 7), (1, 8), (1, 9), (1, 19), (1, 22), (2, 8);

-- ------------------------------------------------------------
-- 6. TABLA: Reservas
-- Almacena los alquileres confirmados. 
-- Incluye actualización para soportar BIZUM.
-- ------------------------------------------------------------
CREATE TABLE Reservas (
  ID int(11) NOT NULL AUTO_INCREMENT,
  UsuarioID int(11) DEFAULT NULL,
  VehiculoID int(11) DEFAULT NULL,
  FechaInicio date DEFAULT NULL,
  HoraInicio time DEFAULT NULL,
  FechaFin date DEFAULT NULL,
  HoraFin time DEFAULT NULL,
  -- Modificado para aceptar BIZUM
  MetodoPago enum('EFECTIVO','TARJETA','BIZUM') NOT NULL,
  ImporteTotal decimal(10,2) NOT NULL,
  NombrePagador varchar(50) DEFAULT NULL,
  ApellidosPagador varchar(50) DEFAULT NULL,
  DniPagador varchar(9) DEFAULT NULL,
  TelefonoPagador varchar(15) DEFAULT NULL,
  PRIMARY KEY (ID),
  KEY UsuarioID (UsuarioID),
  KEY VehiculoID (VehiculoID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ------------------------------------------------------------
-- Definición de Llaves Foráneas y Restricciones
-- ------------------------------------------------------------
ALTER TABLE Favoritos
  ADD CONSTRAINT favoritos_ibfk_1 FOREIGN KEY (UsuarioID) REFERENCES Usuarios (ID) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT favoritos_ibfk_2 FOREIGN KEY (VehiculoID) REFERENCES Vehiculos (ID) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE Reservas
  ADD CONSTRAINT reservas_ibfk_1 FOREIGN KEY (UsuarioID) REFERENCES Usuarios (ID) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT reservas_ibfk_2 FOREIGN KEY (VehiculoID) REFERENCES Vehiculos (ID) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE Trabajadores
  ADD CONSTRAINT trabajadores_ibfk_1 FOREIGN KEY (ID_filial) REFERENCES Filiales (ID) ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;