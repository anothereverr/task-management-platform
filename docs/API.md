# API REST Reference

Base URL: `/api/v1`

## Autenticación

Todos los endpoints (excepto `/auth/login`) requieren autenticación JWT.

**Header requerido:**
```
Authorization: Bearer <token>
```

---

## Auth

### POST /auth/login
Autenticar usuario y obtener token JWT.

**Request:**
```json
{
  "email": "admin@taskmanager.com",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "userId": 1,
  "email": "admin@taskmanager.com",
  "fullName": "Admin Sistema",
  "role": "ADMIN"
}
```

---

## Tasks

### GET /tasks/user/{userId}
Obtener tareas de un usuario en un rango de fechas.

**Query params:**
- `startDate` (required): fecha inicio (yyyy-MM-dd)
- `endDate` (required): fecha fin (yyyy-MM-dd)

### GET /tasks/user/{userId}/date/{date}
Obtener tareas de un usuario en una fecha específica.

### POST /tasks
Crear nueva tarea.

**Request:**
```json
{
  "userId": 1,
  "clientId": 1,
  "projectId": 1,
  "taskTypeId": 1,
  "date": "2024-01-15",
  "hours": 4.5,
  "description": "Desarrollo de feature X",
  "status": "PLANNED"
}
```

### PUT /tasks/{id}
Actualizar tarea existente.

### DELETE /tasks/{id}
Eliminar tarea.

---

## KPIs

### GET /kpis/monthly
Obtener KPIs mensuales de un usuario.

**Query params:**
- `userId`: ID del usuario
- `year`: año (ej: 2024)
- `month`: mes (1-12)

**Response:**
```json
{
  "userId": 1,
  "userName": "Juan Pérez",
  "year": 2024,
  "month": 1,
  "totalHours": 160.5,
  "plannedHours": 20.0,
  "completedHours": 140.5,
  "hoursByTaskType": [
    { "id": 1, "name": "Desarrollo", "hours": 100.0, "percentage": 62.31 }
  ],
  "hoursByClient": [...],
  "hoursByProject": [...],
  "meetingsPercentage": 15.5,
  "developmentPercentage": 62.31,
  "planningCompliance": {
    "plannedHours": 160.0,
    "executedHours": 140.5,
    "hoursCompliancePercentage": 87.81,
    "plannedTasksCount": 45,
    "executedTasksCount": 40,
    "tasksCompliancePercentage": 88.89
  }
}
```

### GET /kpis/monthly/all (Admin only)
Obtener KPIs de todos los usuarios activos.

---

## Users (Admin only para crear/editar)

### GET /users
Listar usuarios activos.

### GET /users/{id}
Obtener usuario por ID.

### POST /users (Admin)
Crear usuario.

### PUT /users/{id} (Admin)
Actualizar usuario.

### DELETE /users/{id} (Admin)
Desactivar usuario.

---

## Clients (Admin only para crear/editar)

### GET /clients
Listar clientes activos.

### POST /clients (Admin)
Crear cliente.

### PUT /clients/{id} (Admin)
Actualizar cliente.

### DELETE /clients/{id} (Admin)
Desactivar cliente.

---

## Projects (Admin only para crear/editar)

### GET /projects
Listar proyectos activos.

### GET /projects/client/{clientId}
Listar proyectos de un cliente.

### POST /projects (Admin)
Crear proyecto.

### PUT /projects/{id} (Admin)
Actualizar proyecto.

### DELETE /projects/{id} (Admin)
Desactivar proyecto.

---

## Task Types

### GET /task-types
Listar tipos de tarea activos.

---

## Códigos de Error

| Código | Descripción |
|--------|-------------|
| 400 | Error de validación o regla de negocio |
| 401 | No autenticado |
| 403 | No autorizado (rol insuficiente) |
| 404 | Recurso no encontrado |
| 500 | Error interno del servidor |

**Formato de error:**
```json
{
  "status": 400,
  "message": "No se pueden editar tareas con más de 7 días de antigüedad",
  "timestamp": "2024-01-15T10:30:00"
}
```

**Error de validación:**
```json
{
  "status": 400,
  "message": "Error de validación",
  "errors": {
    "email": "El email es requerido",
    "hours": "Mínimo 0.25 horas"
  },
  "timestamp": "2024-01-15T10:30:00"
}
```
