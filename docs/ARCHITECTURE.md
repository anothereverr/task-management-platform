# Arquitectura del Sistema

## 1. Diagrama de Arquitectura General

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (React)                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Pages     │  │ Components  │  │   Hooks     │  │   Context/State     │ │
│  │  - Login    │  │ - TaskForm  │  │ - useAuth   │  │  - AuthContext      │ │
│  │  - Tasks    │  │ - TaskList  │  │ - useTasks  │  │  - React Query      │ │
│  │  - Reports  │  │ - Calendar  │  │ - useKPIs   │  │    (Server State)   │ │
│  │  - Admin    │  │ - Charts    │  │             │  │                     │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│                                      │                                       │
│                          ┌───────────▼───────────┐                          │
│                          │   API Service Layer   │                          │
│                          │   (Axios + Interceptors)                         │
│                          └───────────────────────┘                          │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │ HTTP/HTTPS (JWT Bearer Token)
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         BACKEND (Spring Boot)                                │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐ │
│  │                        Security Layer (JWT)                            │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────────┐  │ │
│  │  │ JWT Filter   │  │ Auth Provider│  │ Security Config              │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                   │                                          │
│  ┌────────────────────────────────▼───────────────────────────────────────┐ │
│  │                         Controller Layer                               │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │ │
│  │  │ AuthController│ │TaskController│  │ KPIController│  │UserController│ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                  │ │
│  │  │ClientController│ProjectController│TaskTypeController              │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘                  │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                   │                                          │
│  ┌────────────────────────────────▼───────────────────────────────────────┐ │
│  │                          Service Layer                                 │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │ │
│  │  │ AuthService  │  │ TaskService  │  │ KPIService   │  │UserService │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │ │
│  │  - Validaciones de negocio                                             │ │
│  │  - Cálculo de KPIs                                                     │ │
│  │  - Restricciones de edición                                            │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
│                                   │                                          │
│  ┌────────────────────────────────▼───────────────────────────────────────┐ │
│  │                        Repository Layer (JPA)                          │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │ │
│  │  │TaskRepository│  │UserRepository│  │ClientRepo    │  │ProjectRepo │  │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └────────────┘  │ │
│  └────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────┬──────────────────────────────────────────┘
                                   │ JDBC
                                   ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          PostgreSQL Database                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────────┐   │
│  │  users  │  │ clients │  │projects │  │task_types│ │     tasks       │   │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────────────┘   │
│                                                                              │
│  Índices optimizados para:                                                   │
│  - Búsquedas por usuario y fecha                                            │
│  - Agregaciones mensuales para KPIs                                         │
│  - Filtros por cliente/proyecto                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## 2. Flujo de Datos

### Autenticación
```
Usuario → Login Form → POST /api/v1/auth/login → Validación → JWT Token → LocalStorage
                                                                              ↓
Peticiones subsecuentes ← Axios Interceptor ← Añade Bearer Token ←───────────┘
```

### Registro de Tareas
```
Usuario → TaskForm → POST /api/v1/tasks → Validación → TaskService → Repository → DB
                                              ↓
                                    - Verifica permisos
                                    - Valida fechas editables
                                    - Asocia relaciones
```

### Consulta de KPIs
```
Usuario → Reports Page → GET /api/v1/kpis/monthly?userId=X&month=Y
                                              ↓
                                    KPIService.calculateMonthlyKPIs()
                                              ↓
                                    Queries optimizadas con GROUP BY
                                              ↓
                                    DTO con métricas agregadas
```

## 3. Patrones de Diseño Aplicados

| Patrón | Uso |
|--------|-----|
| **Repository** | Abstracción de acceso a datos |
| **DTO** | Transferencia de datos entre capas |
| **Service Layer** | Lógica de negocio centralizada |
| **Builder** | Construcción de objetos complejos (DTOs) |
| **Factory** | Creación de respuestas estandarizadas |
| **Strategy** | Diferentes cálculos de KPIs |

## 4. Decisiones de Arquitectura

### Separación de Responsabilidades
- **Controllers**: Solo routing y validación de entrada
- **Services**: Toda la lógica de negocio
- **Repositories**: Solo acceso a datos

### Manejo de Fechas
- Backend: `LocalDate` y `LocalDateTime` (Java Time API)
- Base de datos: `TIMESTAMP WITH TIME ZONE`
- Frontend: `date-fns` para formateo
- Zona horaria: UTC en servidor, conversión en cliente

### Seguridad por Capas
1. HTTPS en producción
2. JWT con expiración configurable
3. Validación de roles por endpoint
4. Restricción de edición por fecha

## 5. Escalabilidad

### Horizontal
- Backend stateless (JWT)
- Múltiples instancias detrás de load balancer
- PostgreSQL con read replicas para reportes

### Vertical
- Índices optimizados
- Paginación en listados
- Caché de KPIs calculados (opcional)
