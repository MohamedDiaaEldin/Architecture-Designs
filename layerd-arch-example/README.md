# User Management System - Layered Architecture

A TypeScript Node.js backend demonstrating **strict Layered Architecture** with three distinct layers: Controller → Service → Repository. Each layer has a single responsibility, and dependencies flow unidirectionally downward.

## Architecture Overview

This project implements a **strict three-layer architecture** to demonstrate separation of concerns and proper dependency management:

```
┌─────────────────────────────────────────┐
│   Layer 3: Controller (Presentation)   │  ← HTTP requests/responses
│   • Request handling                    │
│   • Response formatting                 │
│   • NO business logic                   │
└──────────────┬──────────────────────────┘
               │ depends on
               ▼
┌─────────────────────────────────────────┐
│   Layer 2: Service (Business Logic)    │  ← Validation & rules
│   • Validation                          │
│   • Business rules                      │
│   • NO HTTP concerns                    │
└──────────────┬──────────────────────────┘
               │ depends on
               ▼
┌─────────────────────────────────────────┐
│   Layer 1: Repository (Data Access)    │  ← Data operations
│   • CRUD operations                     │
│   • Data storage                        │
│   • NO business logic                   │
└─────────────────────────────────────────┘
```

### Key Principles

1. **Unidirectional Dependencies**: Controller → Service → Repository (never reversed)
2. **Interface-Based**: Each layer depends on interfaces, not concrete implementations
3. **Single Responsibility**: Each layer has one clear purpose
4. **Dependency Injection**: Dependencies are injected through constructors
5. **No Skip-Layer Access**: Controller NEVER calls Repository directly

## Project Structure

```
arch-course/
├── src/
│   ├── interfaces/           # Data contracts and type definitions
│   │   └── User.interface.ts  # User, DTOs, IUserRepository, IUserService
│   ├── repositories/          # Layer 1: Data Access
│   │   └── UserRepository.ts  # In-memory CRUD operations
│   ├── services/             # Layer 2: Business Logic
│   │   └── UserService.ts    # Validation and business rules
│   ├── controllers/          # Layer 3: Presentation (HTTP)
│   │   └── UserController.ts # HTTP request/response handling
│   ├── routes/
│   │   └── user.routes.ts    # Express route definitions
│   ├── middleware/
│   │   └── errorHandler.ts   # Error to HTTP response mapping
│   ├── utils/
│   │   └── validators.ts     # Reusable validation functions
│   └── server.ts             # Entry point with manual DI
├── package.json
├── tsconfig.json
└── README.md
```

## Layer Responsibilities

### Layer 1: Repository (Data Access)

**File**: `src/repositories/UserRepository.ts`

**Responsibilities**:
- Pure data storage operations
- In-memory array storage (easily replaceable with database)
- Generates IDs (uuid) and timestamps
- Returns `null` or `boolean` for not-found cases

**NOT Responsible For**:
- ❌ Validation
- ❌ Business logic
- ❌ Error messages

### Layer 2: Service (Business Logic)

**File**: `src/services/UserService.ts`

**Responsibilities**:
- All validation logic (required fields, formats, constraints)
- Business rules (email uniqueness, age validation)
- Orchestration of repository calls
- Throws descriptive errors

**NOT Responsible For**:
- ❌ HTTP status codes
- ❌ Request/response formatting
- ❌ Direct data access

### Layer 3: Controller (Presentation)

**File**: `src/controllers/UserController.ts`

**Responsibilities**:
- Extracts data from HTTP requests
- Calls service methods
- Formats HTTP responses with status codes
- Delegates errors to middleware

**NOT Responsible For**:
- ❌ Validation
- ❌ Business logic
- ❌ Data access

## Dependency Injection

The project uses **manual dependency injection** to demonstrate proper layer construction:

```typescript
// src/server.ts - Bottom-to-top construction

// Layer 1: No dependencies
const userRepository = new UserRepository();

// Layer 2: Depends on Layer 1 interface
const userService = new UserService(userRepository);

// Layer 3: Depends on Layer 2 interface
const userController = new UserController(userService);
```

This pattern ensures:
- Dependencies flow downward only
- Each layer can be tested independently
- Implementations can be swapped easily

## API Endpoints

| Method | Path | Description | Status Codes |
|--------|------|-------------|--------------|
| GET | `/api/users` | Get all users | 200 OK |
| GET | `/api/users/:id` | Get user by ID | 200 OK, 404 Not Found |
| POST | `/api/users` | Create new user | 201 Created, 400 Bad Request, 409 Conflict |
| PUT | `/api/users/:id` | Update user | 200 OK, 400 Bad Request, 404 Not Found |
| DELETE | `/api/users/:id` | Delete user | 204 No Content, 404 Not Found |
| GET | `/api/health` | Health check | 200 OK |

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Start development server:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

### Build for Production

```bash
npm run build
npm start
```

## Testing the API

### Create a User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30
  }'
```

**Expected Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "name": "John Doe",
    "email": "john@example.com",
    "age": 30,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "User created successfully"
}
```

### Get All Users

```bash
curl http://localhost:3000/api/users
```

### Get User by ID

```bash
curl http://localhost:3000/api/users/{id}
```

### Update User

```bash
curl -X PUT http://localhost:3000/api/users/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe"
  }'
```

### Delete User

```bash
curl -X DELETE http://localhost:3000/api/users/{id}
```

## Validation Examples

### Missing Required Field

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

**Response** (400 Bad Request):
```json
{
  "success": false,
  "error": "Bad Request",
  "message": "Name is required"
}
```

### Invalid Email Format

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Test", "email": "invalid-email"}'
```

**Response** (400 Bad Request):
```json
{
  "success": false,
  "error": "Bad Request",
  "message": "Invalid email format"
}
```

### Duplicate Email

```bash
# Create first user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "User1", "email": "test@example.com"}'

# Try to create second user with same email
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "User2", "email": "test@example.com"}'
```

**Response** (409 Conflict):
```json
{
  "success": false,
  "error": "Conflict",
  "message": "User with this email already exists"
}
```

### User Not Found

```bash
curl http://localhost:3000/api/users/non-existent-id
```

**Response** (404 Not Found):
```json
{
  "success": false,
  "error": "Not Found",
  "message": "User with ID non-existent-id not found"
}
```

## Architecture Verification

### Verify No Architecture Violations

```bash
# Controller should NOT import Repository
grep -r "from '../repositories'" src/controllers/
# Expected: No results

# Service should NOT import Express
grep -r "from 'express'" src/services/
# Expected: No results
```

### Count SIGNAL Comments

```bash
grep -r "// SIGNAL:" src/ | wc -l
# Expected: 30+ comments explaining architecture decisions
```

## SIGNAL Comments

Throughout the codebase, you'll find `// SIGNAL:` comments that explain key architectural decisions:

- **Interface definitions**: How contracts enforce layer boundaries
- **Constructor dependencies**: Dependency injection points
- **Layer separation**: Why certain code belongs in specific layers
- **Validation placement**: Business logic in Service, not Repository
- **HTTP formatting**: Presentation concerns in Controller only

## Why This Architecture?

### Benefits

1. **Testability**: Each layer can be tested independently
2. **Maintainability**: Changes are localized to specific layers
3. **Scalability**: Easy to swap implementations (e.g., database)
4. **Clarity**: Clear separation of concerns
5. **Reusability**: Service layer can be used by different controllers (REST, GraphQL, CLI)

### Trade-offs

- More files and boilerplate
- Requires discipline to maintain boundaries
- May be overkill for very simple applications

## Common Mistakes to Avoid

❌ **Skip-layer access**:
```typescript
// WRONG - Controller accessing Repository directly
import { UserRepository } from '../repositories';
```

❌ **HTTP in Service**:
```typescript
// WRONG - Service shouldn't know about HTTP
import { Request, Response } from 'express';
```

❌ **Validation in Repository**:
```typescript
// WRONG - Validation is business logic
async create(user: CreateUserDTO): Promise<User> {
  if (!validateEmail(user.email)) throw new Error();
}
```

✅ **Correct pattern**:
- Controller depends on `IUserService` (interface)
- Service depends on `IUserRepository` (interface)
- Repository has no dependencies

## Extending the System

### Adding a New Field

1. Update `User` interface in `src/interfaces/User.interface.ts`
2. Add validation in `src/services/UserService.ts`
3. No changes needed in Controller or Repository!

### Switching to Database

1. Create new `DatabaseUserRepository` implementing `IUserRepository`
2. Update `src/server.ts`:
   ```typescript
   const userRepository = new DatabaseUserRepository();
   ```
3. No changes needed in Service or Controller!

## License

ISC
