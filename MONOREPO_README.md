# QA Automation Studio - Monorepo

An AI-Driven QA Automation Studio with a React frontend and Spring Boot backend.

## Project Structure

```
├── frontend/          # React + Vite + TypeScript frontend
│   ├── src/           # React source code
│   ├── public/        # Static assets
│   └── package.json   # Frontend dependencies
│
├── backend/           # Spring Boot Java backend
│   ├── src/
│   │   └── main/
│   │       ├── java/com/qaautomation/
│   │       │   ├── entity/        # JPA entities
│   │       │   ├── repository/    # Spring Data repositories
│   │       │   ├── controller/    # REST controllers
│   │       │   ├── config/        # Configuration classes
│   │       │   └── dto/           # Data transfer objects
│   │       └── resources/
│   │           └── application.properties
│   └── pom.xml        # Maven configuration
│
└── README.md          # This file
```

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- shadcn/ui component library
- React Query for data fetching
- React Router for navigation

### Backend
- Java 17+
- Spring Boot 3.2
- Spring Data JPA
- Spring Security with JWT
- PostgreSQL database
- OpenAPI/Swagger documentation

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Java 17+
- Maven 3.8+
- PostgreSQL 14+

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at http://localhost:8080

### Backend Development

```bash
cd backend

# Configure database in src/main/resources/application.properties
# Update: spring.datasource.url, username, password

mvn spring-boot:run
```

The backend runs at http://localhost:8080 (change port if running both)

### API Documentation

Once the backend is running, access Swagger UI at:
- http://localhost:8080/swagger-ui.html

## Database Schema

The application uses the following main entities:

| Entity | Description |
|--------|-------------|
| Organization | Top-level org container |
| Project | QA project within an org |
| Requirement | Project requirements |
| TestCase | Test cases linked to requirements |
| TestScenario | High-level test scenarios |
| Clarification | Q&A for requirements |
| AcceptanceCriteria | Criteria per requirement |
| SourceFile | Uploaded source documents |

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:8080/api
```

### Backend (application.properties)
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/qa_automation_studio
spring.datasource.username=postgres
spring.datasource.password=your_password
jwt.secret=your-256-bit-secret
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| POST | /api/auth/register | User registration |
| GET | /api/projects | List all projects |
| POST | /api/projects | Create project |
| GET | /api/requirements/project/{id} | Get project requirements |
| GET | /api/test-cases/project/{id} | Get project test cases |
| GET | /api/clarifications/project/{id} | Get project clarifications |

## Development Notes

### Lovable Integration
The root-level files (src/, index.html, etc.) are maintained for Lovable preview compatibility. For local development, use the `/frontend` folder.

### Database Migrations
The backend uses `spring.jpa.hibernate.ddl-auto=validate`. For schema changes, create migration scripts or use Flyway/Liquibase.

## License

MIT
