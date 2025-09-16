-- Tabla Usuario
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    codigo_verificacion VARCHAR(6),
    zona_horaria VARCHAR(50),
    tutorial BOOLEAN DEFAULT FALSE,
    role INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla Chats/Mensajes
CREATE TABLE chats (
    id SERIAL PRIMARY KEY,
    usuario1_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    usuario2_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT no_autosolicitud CHECK (usuario1_id <> usuario2_id)
);

CREATE TABLE mensajes (
    id SERIAL PRIMARY KEY,
    chat_id INT REFERENCES chats(id) ON DELETE CASCADE,
    usuario_envia INT REFERENCES usuarios(id) ON DELETE CASCADE,
    mensaje TEXT NOT NULL,
    leido BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla Solicitudes
CREATE TABLE solicitudes (
    id SERIAL PRIMARY KEY,
    usuario_solicita INT REFERENCES usuarios(id) ON DELETE CASCADE,
    usuario_recibe INT REFERENCES usuarios(id) ON DELETE CASCADE,
    aceptada BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT no_autosolicitud CHECK (usuario_solicita <> usuario_recibe),
    CONSTRAINT unique_solicitud UNIQUE (usuario_solicita, usuario_recibe)
);

-- Tabla Amigos
CREATE TABLE amigos (
    id SERIAL PRIMARY KEY,
    usuario1_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    usuario2_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT no_auto_amigos CHECK (usuario1_id <> usuario2_id)
);