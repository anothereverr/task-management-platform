# Task Management Platform

Plataforma interna para el registro y gestión de tareas de un equipo de trabajo, con foco en trazabilidad diaria y obtención de KPIs mensuales por usuario.

## Stack Tecnológico

- **Frontend:** React 18 con TypeScript
- **Backend:** Java 17 + Spring Boot 3.x
- **Base de datos:** PostgreSQL 15+
- **Autenticación:** JWT

## Estructura del Proyecto

```
task-management-platform/
├── backend/                 # API REST Spring Boot
│   ├── src/main/java/
│   │   └── com/taskmanager/
│   │       ├── config/      # Configuraciones
│   │       ├── controller/  # Endpoints REST
│   │       ├── dto/         # Data Transfer Objects
│   │       ├── entity/      # Entidades JPA
│   │       ├── repository/  # Repositorios JPA
│   │       ├── service/     # Lógica de negocio
│   │       ├── security/    # JWT y seguridad
│   │       └── exception/   # Manejo de errores
│   └── src/main/resources/
│       └── application.yml
├── frontend/                # Aplicación React
│   └── src/
│       ├── components/      # Componentes reutilizables
│       ├── pages/           # Páginas/vistas
│       ├── services/        # Llamadas API
│       ├── hooks/           # Custom hooks
│       ├── context/         # Context API
│       ├── utils/           # Utilidades
│       └── styles/          # Estilos CSS
└── docs/                    # Documentación
```

## Inicio Rápido

### Backend
```bash
cd backend
./mvnw spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## Documentación
- [Arquitectura](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Modelo de Datos](docs/DATA_MODEL.md)
