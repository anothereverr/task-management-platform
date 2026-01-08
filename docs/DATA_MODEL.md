# Modelo de Datos

## Diagrama Entidad-Relación

```
┌─────────────────────┐
│       users         │
├─────────────────────┤
│ PK id               │
│    email            │
│    password_hash    │
│    first_name       │
│    last_name        │
│    role             │
│    active           │
│    created_at       │
│    updated_at       │
└─────────────────────┘
         │
         │ 1:N
         ▼
┌─────────────────────┐      ┌─────────────────────┐
│       tasks         │      │     task_types      │
├─────────────────────┤      ├─────────────────────┤
│ PK id               │      │ PK id               │
│ FK user_id          │◄────►│    name             │
│ FK client_id        │      │    description      │
│ FK project_id       │      │    color            │
│ FK task_type_id     │      │    active           │
│    date             │      └─────────────────────┘
│    hours            │
│    description      │              ▲
│    status           │              │ N:1
│    created_at       │              │
│    updated_at       │      ┌───────┴───────┐
└─────────────────────┘      │               │
         │                   │               │
         │ N:1               │               │
         ▼                   │               │
┌─────────────────────┐      │       ┌─────────────────────┐
│      clients        │      │       │      projects       │
├─────────────────────┤      │       ├─────────────────────┤
│ PK id               │◄─────┘       │ PK id               │
│    name             │              │ FK client_id        │
│    code             │◄─────────────│    name             │
│    active           │              │    code             │
│    created_at       │              │    active           │
└─────────────────────┘              │    start_date       │
                                     │    end_date         │
                                     │    created_at       │
                                     └─────────────────────┘
```

## Entidades Detalladas

### Users (Usuarios)
| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| id | BIGINT | NO | PK, auto-increment |
| email | VARCHAR(255) | NO | Email único, usado para login |
| password_hash | VARCHAR(255) | NO | Contraseña hasheada (BCrypt) |
| first_name | VARCHAR(100) | NO | Nombre |
| last_name | VARCHAR(100) | NO | Apellido |
| role | VARCHAR(20) | NO | ADMIN o USER |
| active | BOOLEAN | NO | Estado activo/inactivo |
| created_at | TIMESTAMP | NO | Fecha de creación |
| updated_at | TIMESTAMP | NO | Última modificación |

### Clients (Clientes)
| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| id | BIGINT | NO | PK, auto-increment |
| name | VARCHAR(200) | NO | Nombre del cliente |
| code | VARCHAR(20) | NO | Código único corto |
| active | BOOLEAN | NO | Estado activo/inactivo |
| created_at | TIMESTAMP | NO | Fecha de creación |

### Projects (Proyectos)
| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| id | BIGINT | NO | PK, auto-increment |
| client_id | BIGINT | NO | FK a clients |
| name | VARCHAR(200) | NO | Nombre del proyecto |
| code | VARCHAR(30) | NO | Código único |
| active | BOOLEAN | NO | Estado activo/inactivo |
| start_date | DATE | YES | Fecha de inicio |
| end_date | DATE | YES | Fecha de fin estimada |
| created_at | TIMESTAMP | NO | Fecha de creación |

### Task Types (Tipos de Tarea)
| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| id | BIGINT | NO | PK, auto-increment |
| name | VARCHAR(100) | NO | Nombre del tipo |
| description | VARCHAR(500) | YES | Descripción |
| color | VARCHAR(7) | YES | Color hex (#RRGGBB) |
| active | BOOLEAN | NO | Estado activo/inactivo |

### Tasks (Tareas)
| Campo | Tipo | Nullable | Descripción |
|-------|------|----------|-------------|
| id | BIGINT | NO | PK, auto-increment |
| user_id | BIGINT | NO | FK a users |
| client_id | BIGINT | NO | FK a clients |
| project_id | BIGINT | NO | FK a projects |
| task_type_id | BIGINT | NO | FK a task_types |
| date | DATE | NO | Fecha de la tarea |
| hours | DECIMAL(4,2) | NO | Duración en horas (0.25-24) |
| description | TEXT | YES | Descripción/comentarios |
| status | VARCHAR(20) | NO | PLANNED o COMPLETED |
| created_at | TIMESTAMP | NO | Fecha de creación |
| updated_at | TIMESTAMP | NO | Última modificación |

## Estados de Tarea

| Estado | Descripción |
|--------|-------------|
| `PLANNED` | Tarea planificada, aún no realizada |
| `COMPLETED` | Tarea ejecutada/completada |

## Roles de Usuario

| Rol | Permisos |
|-----|----------|
| `ADMIN` | CRUD completo de usuarios, clientes, proyectos, tipos. Ver KPIs de todos. |
| `USER` | CRUD de sus propias tareas. Ver sus propios KPIs. |

## Índices Recomendados

```sql
-- Búsqueda rápida de tareas por usuario y fecha
CREATE INDEX idx_tasks_user_date ON tasks(user_id, date);

-- Filtro por mes para KPIs
CREATE INDEX idx_tasks_date ON tasks(date);

-- Búsqueda por estado
CREATE INDEX idx_tasks_status ON tasks(status);

-- Filtros de reportes
CREATE INDEX idx_tasks_client ON tasks(client_id);
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_type ON tasks(task_type_id);

-- Búsqueda de usuarios por email (login)
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Códigos únicos
CREATE UNIQUE INDEX idx_clients_code ON clients(code);
CREATE UNIQUE INDEX idx_projects_code ON projects(code);
```

## Constraints

- `tasks.hours` debe estar entre 0.25 y 24
- `tasks.date` no puede ser futura para estado COMPLETED
- `projects.client_id` debe existir en clients
- `tasks.project_id` debe pertenecer al `tasks.client_id`
