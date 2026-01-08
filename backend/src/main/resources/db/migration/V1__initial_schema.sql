-- =============================================
-- Task Management Platform - Initial Schema
-- PostgreSQL 15+
-- =============================================

-- Tabla de usuarios
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER' CHECK (role IN ('ADMIN', 'USER')),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de clientes
CREATE TABLE clients (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de proyectos
CREATE TABLE projects (
    id BIGSERIAL PRIMARY KEY,
    client_id BIGINT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(30) NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de tipos de tarea
CREATE TABLE task_types (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    color VARCHAR(7),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Tabla principal de tareas
CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    client_id BIGINT NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
    project_id BIGINT NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
    task_type_id BIGINT NOT NULL REFERENCES task_types(id) ON DELETE RESTRICT,
    date DATE NOT NULL,
    hours DECIMAL(4,2) NOT NULL CHECK (hours >= 0.25 AND hours <= 24),
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED', 'COMPLETED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- =============================================

-- Índice principal para búsqueda de tareas por usuario y fecha
CREATE INDEX idx_tasks_user_date ON tasks(user_id, date);

-- Índice para filtros por fecha (reportes mensuales)
CREATE INDEX idx_tasks_date ON tasks(date);

-- Índice para filtros por estado
CREATE INDEX idx_tasks_status ON tasks(status);

-- Índices para reportes por cliente/proyecto
CREATE INDEX idx_tasks_client ON tasks(client_id);
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_type ON tasks(task_type_id);

-- Índice compuesto para KPIs mensuales
CREATE INDEX idx_tasks_user_date_status ON tasks(user_id, date, status);

-- Índice para búsqueda de usuarios activos
CREATE INDEX idx_users_active ON users(active) WHERE active = TRUE;

-- Índice para proyectos activos de un cliente
CREATE INDEX idx_projects_client_active ON projects(client_id, active);

-- =============================================
-- FUNCIONES Y TRIGGERS
-- =============================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para users
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para tasks
CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- DATOS INICIALES
-- =============================================

-- Tipos de tarea predeterminados
INSERT INTO task_types (name, description, color) VALUES
    ('Desarrollo', 'Tareas de desarrollo de software', '#4CAF50'),
    ('Reunión', 'Reuniones internas o con clientes', '#2196F3'),
    ('Pruebas', 'Testing y QA', '#FF9800'),
    ('Soporte', 'Soporte técnico y mantenimiento', '#9C27B0'),
    ('Documentación', 'Redacción de documentación', '#607D8B'),
    ('Análisis', 'Análisis de requerimientos', '#00BCD4'),
    ('Diseño', 'Diseño UI/UX', '#E91E63'),
    ('Capacitación', 'Formación y aprendizaje', '#795548');

-- Usuario admin inicial (password: admin123 - cambiar en producción)
-- Hash BCrypt de 'admin123'
INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES
    ('admin@taskmanager.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGGUgjSB0bX2Y7bDAjz8gMBlIz6u', 'Admin', 'Sistema', 'ADMIN');

-- Cliente de ejemplo
INSERT INTO clients (name, code) VALUES
    ('Interno', 'INT');

-- Proyecto de ejemplo
INSERT INTO projects (client_id, name, code) VALUES
    (1, 'Tareas Internas', 'INT-001');
