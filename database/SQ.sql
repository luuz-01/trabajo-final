drop database if exists SOLPERU;
create database SOLPERU;
use SOLPERU;

DROP TABLE IF exists personas;
CREATE TABLE IF NOT EXISTS personas
(
idPersonas int unsigned not null auto_increment primary key,--
nombres varchar (50) not null,--
apeMaterno varchar (50) not null,--
apePaterno varchar(50) not null,--
dni varchar(8) not null,--
genero           ENUM('M', 'F', 'Prefiero no decirlo') NOT NULL,
fecha_nacimiento DATE NOT NULL,
tipo_contrato    ENUM('directo', 'tercero') NOT NULL,
estado           ENUM('activo', 'inactivo') NOT NULL DEFAULT 'activo',
created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT chk_personal_dni CHECK (dni REGEXP '^[0-9]{8}$')
)engine = innodb;

DROP TABLE IF exists procesos;
CREATE TABLE IF NOT EXISTS procesos
(
idProcesos int unsigned not null auto_increment primary key,--
nombreProceso varchar (50) not null,
fechaInicio date not null,
fechaFin date not null,
anio int not null,
periodo int not null,
objetivo varchar (100) not null,
estado ENUM('Habilitado', 'Deshabilitado') NOT NULL DEFAULT 'Habilitado',
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP

)engine = innodb;


DROP TABLE IF exists candidatos;
CREATE TABLE IF NOT EXISTS candidatos
(
idCandidatos int unsigned not null auto_increment primary key,
idPersonas int unsigned not null,
idProcesos int unsigned not null,
slogan varchar (100) not null,
created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

CONSTRAINT fk_cand_pers FOREIGN KEY (idPersonas) REFERENCES personas (idPersonas),
CONSTRAINT fk_cand_proc FOREIGN KEY (idProcesos) REFERENCES procesos (idProcesos),
  
CONSTRAINT uq_cand_persona_proceso UNIQUE (idPersonas, idProcesos),
CONSTRAINT uq_cand_proceso UNIQUE (idCandidatos, idProcesos)

)engine = innodb;

DROP TABLE IF exists propuesta;
CREATE TABLE propuestas
(
  idPropuestas int unsigned not null auto_increment primary key,
  idCandidatos int unsigned not null,
  descripcion varchar(200) not null,
  
  CONSTRAINT fk_prop_cand FOREIGN KEY (idCandidatos) REFERENCES candidatos (idCandidatos)
) engine = innodb;

DROP TABLE IF exists sufragio;
CREATE TABLE sufragio
(
  idsufragio int unsigned not null auto_increment primary key,
  idProcesos int unsigned not null,
  idPersonas int unsigned not null,
  idCandidatos int unsigned not null,
   created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT fk_voto_pers FOREIGN KEY (idPersonas) REFERENCES personas (idPersonas),
  -- garantiza que el candidato elegido pertenece a ese proceso
  CONSTRAINT fk_voto_cand FOREIGN KEY (idCandidatos, idProcesos)
    REFERENCES candidatos (idCandidatos, idProcesos),
  -- una persona solo puede votar una vez por proceso
  
  CONSTRAINT uq_voto UNIQUE (idProcesos, idPersonas)
) engine = innodb;




-- 1. PERSONAS: 29 en total
-- ids 1 al 9  = candidatos (paso 2)
-- ids 10 al 29 = 20 personas distintas a los candidatos
-- columnas: id, nombres, apeMaterno, apePaterno, dni, genero, fecha_nacimiento, tipo_contrato, estado, created_at
INSERT INTO personas VALUES
(NULL,'Luis Alberto','Mamani','Quispe','70000001','M','1985-03-12','directo',DEFAULT,DEFAULT),
(NULL,'Ana María','Flores','Huamán','70000002','F','1990-07-25','directo',DEFAULT,DEFAULT),
(NULL,'Carlos Enrique','Condori','Ramos','70000003','M','1982-11-02','tercero',DEFAULT,DEFAULT),
(NULL,'Rosa Elena','Chávez','Torres','70000004','F','1988-01-30','directo',DEFAULT,DEFAULT),
(NULL,'Jorge Luis','Vargas','Salazar','70000005','M','1979-09-14','directo',DEFAULT,DEFAULT),
(NULL,'Milagros','Paredes','Castillo','70000006','F','1993-05-21','tercero',DEFAULT,DEFAULT),
(NULL,'Víctor Hugo','Rojas','Mendoza','70000007','M','1986-12-08','directo',DEFAULT,DEFAULT),
(NULL,'Patricia','Gutiérrez','Delgado','70000008','F','1991-04-17','directo',DEFAULT,DEFAULT),
(NULL,'Miguel Ángel','Cárdenas','Ortiz','70000009','M','1984-08-03','tercero',DEFAULT,DEFAULT),
(NULL,'Sofía','Navarro','Rivera','70000010','F','1995-02-11','directo',DEFAULT,DEFAULT),
(NULL,'Diego','Herrera','Campos','70000011','M','1992-06-19','directo',DEFAULT,DEFAULT),
(NULL,'Lucía','Medina','Vega','70000012','F','1989-10-27','tercero',DEFAULT,DEFAULT),
(NULL,'Renzo','Silva','Aguilar','70000013','M','1996-03-05','directo',DEFAULT,DEFAULT),
(NULL,'Carmen Rosa','Ponce','Lozano','70000014','F','1983-07-09','directo',DEFAULT,DEFAULT),
(NULL,'Javier','Cruz','Espinoza','70000015','M','1987-01-22','tercero',DEFAULT,DEFAULT),
(NULL,'Valeria','Soto','Mejía','70000016','F','1994-09-16','directo',DEFAULT,DEFAULT),
(NULL,'Andrés','Cabrera','León','70000017','M','1990-12-01','directo',DEFAULT,DEFAULT),
(NULL,'Gabriela','Núñez','Peña','70000018','F','1985-05-28','tercero',DEFAULT,DEFAULT),
(NULL,'Fernando','Ríos','Valdez','70000019','M','1981-08-13','directo',DEFAULT,DEFAULT),
(NULL,'Daniela','Acosta','Bravo','70000020','F','1997-11-06','directo',DEFAULT,DEFAULT),
(NULL,'Óscar','Tello','Guerra','70000021','M','1980-02-18','tercero',DEFAULT,DEFAULT),
(NULL,'Elena','Maldonado','Sánchez','70000022','F','1992-04-24','directo',DEFAULT,DEFAULT),
(NULL,'Raúl','Palomino','Zúñiga','70000023','M','1986-10-10','directo',DEFAULT,DEFAULT),
(NULL,'Karen','Arias','Benítez','70000024','F','1998-01-15','tercero',DEFAULT,DEFAULT),
(NULL,'Pedro','Villanueva','Cano','70000025','M','1978-06-07','directo',DEFAULT,DEFAULT),
(NULL,'Alex','Montes','Poma','70000026','M','1999-03-29','directo',DEFAULT,DEFAULT),
(NULL,'Julia','Sandoval','Quiroz','70000027','F','1984-09-20','tercero',DEFAULT,DEFAULT),
(NULL,'Marco','Escobar','Tapia','70000028','M','1991-07-31','directo',DEFAULT,DEFAULT),
(NULL,'Sam','Ibáñez','Cornejo','70000029','Prefiero no decirlo','1994-12-12','directo',DEFAULT,DEFAULT);

-- 2. PROCESOS: 3 (el tercero queda DESHABILITADO)
-- columnas: id, nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado, created_at
INSERT INTO procesos VALUES
(NULL,'Deportes 2027-1','2027-01-01','2027-07-31',2027,1,'Elegir al representante del comité de deportes','Habilitado',DEFAULT),
(NULL,'Deportes 2027-2','2027-08-01','2027-12-31',2027,2,'Elegir al representante del comité de deportes','Habilitado',DEFAULT),
(NULL,'Seguridad 2027-1','2027-01-01','2027-07-31',2027,1,'Elegir al representante del comité de seguridad','Deshabilitado',DEFAULT);

-- 3. CANDIDATOS: 3 por proceso (9 en total)
-- columnas: id, idPersonas, idProcesos, slogan, created_at
INSERT INTO candidatos VALUES
(NULL,1,1,'Deporte para todos',DEFAULT),
(NULL,2,1,'Unidos ganamos',DEFAULT),
(NULL,3,1,'Salud y equipo',DEFAULT),
(NULL,4,2,'Más campeones, más familia',DEFAULT),
(NULL,5,2,'Juega limpio, vive mejor',DEFAULT),
(NULL,6,2,'Tu voz en la cancha',DEFAULT),
(NULL,7,3,'Seguridad es compromiso',DEFAULT),
(NULL,8,3,'Prevenir es cuidar',DEFAULT),
(NULL,9,3,'Trabajo seguro, vida segura',DEFAULT);

-- 4. PROPUESTAS: 3 por candidato (27 en total)
-- columnas: id, idCandidatos, descripcion
INSERT INTO propuestas VALUES
(NULL,1,'Mejorar la losa deportiva de la sede'),
(NULL,1,'Torneos internos de fútbol cada mes'),
(NULL,1,'Entrenadores gratuitos para el personal'),
(NULL,2,'Campeonato interáreas de vóley'),
(NULL,2,'Horarios flexibles para pausas activas'),
(NULL,2,'Premios de reconocimiento al mejor equipo'),
(NULL,3,'Chequeos médicos deportivos anuales'),
(NULL,3,'Clases de gimnasia laboral diarias'),
(NULL,3,'Convenio con gimnasios cercanos'),
(NULL,4,'Liga deportiva para trabajadores y familiares'),
(NULL,4,'Implementos deportivos nuevos'),
(NULL,4,'Jornada anual de integración deportiva'),
(NULL,5,'Capacitación en juego limpio y trabajo en equipo'),
(NULL,5,'Campeonato de natación y atletismo'),
(NULL,5,'Duchas y vestidores renovados'),
(NULL,6,'Encuesta para elegir los deportes a promover'),
(NULL,6,'Torneo de fulbito mixto'),
(NULL,6,'Becas deportivas para hijos de trabajadores'),
(NULL,7,'Renovar los extintores y señalización'),
(NULL,7,'Simulacros de evacuación trimestrales'),
(NULL,7,'Control de acceso en todas las puertas'),
(NULL,8,'Charlas de prevención de riesgos mensuales'),
(NULL,8,'Entrega de EPP de mejor calidad'),
(NULL,8,'Canal de reporte de incidentes anónimo'),
(NULL,9,'Cámaras de vigilancia en zonas críticas'),
(NULL,9,'Brigadas de seguridad por turno'),
(NULL,9,'Auditoría semestral de condiciones de trabajo');



