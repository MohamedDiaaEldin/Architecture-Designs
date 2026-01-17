# Hexagonal Architecture - User Management System

This project demonstrates **Hexagonal Architecture** (also known as **Ports and Adapters**) implementation in TypeScript with Express.

## Architecture Overview

Hexagonal Architecture separates the application into two main parts:

### 1. Domain (Hexagon Core)
The **domain** is the core business logic that is completely independent of external frameworks and infrastructure.

- **Entities**: Pure domain models (`User.ts`)
- **Ports**: Interfaces that define boundaries
  - **Input Ports** (Driving): What the domain offers (`IUserService`)
  - **Output Ports** (Driven): What the domain needs (`IUserRepository`)
- **Services**: Business logic implementation (`UserService`)
- **Utils**: Domain utilities (`validators.ts`)

**Key Principle**: Domain has **ZERO** dependencies on external frameworks (no Express, no HTTP, no infrastructure).

### 2. Shell (Adapters)
The **shell** contains adapters that implement the ports defined by the domain.

- **Primary Adapters** (Driving/Inbound): Translate external input to domain calls
  - HTTP Controllers (`UserController`)
  - Routes (`user.routes.ts`)
  - Middleware (`errorHandler.ts`)
  
- **Secondary Adapters** (Driven/Outbound): Translate domain needs to external systems
  - Repository implementations (`UserRepository`)
  
- **Infrastructure**: Dependency injection and app setup (`app.ts`)

## Directory Structure

```
src/
├── domain/                    # Core business logic (hexagon)
│   ├── entities/
│   │   └── User.ts            # User entity (pure domain model)
│   ├── ports/                 # Interfaces (what domain needs/offers)
│   │   ├── IUserRepository.ts # Output port (domain defines what it needs)
│   │   └── IUserService.ts    # Input port (domain defines what it offers)
│   ├── services/
│   │   └── UserService.ts     # Domain service (business logic)
│   └── utils/
│       └── validators.ts      # Domain validation utilities
│
└── shell/                     # Adapters (implementations)
    ├── adapters/
    │   ├── primary/           # Driving adapters (inbound)
    │   │   ├── http/
    │   │   │   ├── UserController.ts    # HTTP controller
    │   │   │   └── user.routes.ts       # Express routes
    │   │   └── middleware/
    │   │       └── errorHandler.ts      # HTTP error handling
    │   │
    │   └── secondary/         # Driven adapters (outbound)
    │       └── persistence/
    │           └── UserRepository.ts    # Repository implementation
    │
    └── infrastructure/
        └── app.ts             # Express app setup, DI container
```

## Dependency Flow

```
HTTP Request
    ↓
Primary Adapter (UserController)
    ↓ (calls IUserService port)
Domain Service (UserService)
    ↓ (calls IUserRepository port)
Secondary Adapter (UserRepository)
    ↓
Data Storage
```

**Key**: Domain defines ports (interfaces), adapters implement them. Domain never depends on adapters.

## Key Principles

### 1. Dependency Inversion
- Domain defines interfaces (ports)
- Adapters implement these interfaces
- Domain never depends on concrete implementations

### 2. Domain Independence
- Domain has zero external dependencies
- No Express, HTTP, or infrastructure code in domain
- Domain is framework-agnostic

### 3. Ports and Adapters
- **Input Ports**: What domain offers (e.g., `IUserService`)
- **Output Ports**: What domain needs (e.g., `IUserRepository`)
- **Primary Adapters**: Implement input ports (HTTP controllers)
- **Secondary Adapters**: Implement output ports (repositories)

### 4. Single Responsibility
- Each component has one clear responsibility
- Domain: Business logic only
- Adapters: Translation between domain and external world

## Installation

```bash
npm install
```

## Running the Application

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Production
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `PORT` environment variable).

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Testing Strategy

- Domain services can be tested in isolation (mock `IUserRepository`)
- Adapters can be tested independently
- Domain has no framework dependencies, making it easily testable

## Benefits of Hexagonal Architecture

1. **Testability**: Domain logic can be tested without HTTP or database
2. **Flexibility**: Easy to swap adapters (e.g., replace in-memory storage with database)
3. **Independence**: Domain is independent of frameworks and infrastructure
4. **Maintainability**: Clear separation of concerns
5. **Scalability**: Easy to add new adapters (e.g., GraphQL, gRPC)

## Comparison with Layered Architecture

| Aspect | Layered | Hexagonal |
|--------|---------|-----------|
| Dependency Direction | Top to bottom | Inward (toward domain) |
| Domain Dependencies | May depend on infrastructure | Zero external dependencies |
| Ports | Interfaces are just contracts | Ports define boundaries |
| Adapters | Not explicitly separated | Primary vs Secondary adapters |
| Testability | Requires mocking frameworks | Domain is framework-free |

## License

ISC
