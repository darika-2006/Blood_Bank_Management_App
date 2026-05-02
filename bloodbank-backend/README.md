# Blood Bank Management System - Spring Boot Backend

## Project Structure

```
bloodbank-backend/
├── src/
│   └── main/
│       ├── java/com/bloodbank/
│       │   ├── controller/      # REST Controllers
│       │   ├── service/         # Business Logic
│       │   ├── repository/      # Data Access Layer
│       │   ├── model/           # JPA Entities
│       │   ├── dto/             # Data Transfer Objects
│       │   ├── config/          # Configuration Classes
│       │   ├── security/        # Security Components
│       │   └── BloodBankManagementApplication.java
│       └── resources/
│           └── application.yml  # Configuration File
├── pom.xml                      # Maven Configuration
└── README.md
```

## Prerequisites

- Java 17 or higher
- Maven 3.8+
- MySQL 8.0+
- Git

## Installation & Setup

### 1. Clone or Extract Project
```bash
cd bloodbank-backend
```

### 2. Update MySQL Connection (if needed)
Edit `src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/bloodbank_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
    username: root  # Change if different
    password: root  # Change if different
```

### 3. Build the Project
```bash
mvn clean install
```

### 4. Run the Application
```bash
mvn spring-boot:run
```

Or run JAR file:
```bash
java -jar target/bloodbank-management-1.0.0.jar
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email & password
- `POST /api/auth/logout` - Logout
- `GET /api/auth/validate` - Validate token

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user (Admin only)
- `PUT /api/users/{id}` - Update user (Admin only)
- `DELETE /api/users/{id}` - Delete user (Admin only)

### Donors
- `GET /api/donors` - Get all donors
- `GET /api/donors/{id}` - Get donor by ID
- `POST /api/donors` - Create donor
- `PUT /api/donors/{id}` - Update donor
- `DELETE /api/donors/{id}` - Delete donor

### Hospitals
- `GET /api/hospitals` - Get all hospitals
- `GET /api/hospitals/{id}` - Get hospital by ID
- `POST /api/hospitals` - Create hospital (Admin)
- `PUT /api/hospitals/{id}` - Update hospital
- `DELETE /api/hospitals/{id}` - Delete hospital (Admin)

### Blood Inventory
- `GET /api/inventory` - Get all blood units
- `POST /api/inventory` - Create blood unit
- `PUT /api/inventory/{id}` - Update blood unit
- `DELETE /api/inventory/{id}` - Delete blood unit (Admin)

### Blood Requests
- `GET /api/requests` - Get all requests
- `GET /api/requests/{id}` - Get request by ID
- `POST /api/requests` - Create request
- `PUT /api/requests/{id}` - Update request status
- `DELETE /api/requests/{id}` - Delete request

## User Roles & Permissions

### ADMIN
- Full system access
- Manage all users
- Approve/deny requests
- View audit logs

### HOSPITAL_ADMIN
- Manage own hospital
- Create requests
- View hospital inventory
- Limited staff management

### BLOOD_BANK_STAFF
- Register donors
- Create blood units
- Process requests
- View inventory

### HOSPITAL_STAFF
- Create requests
- View own hospital data
- View blood availability

## Database Models

### Users
- id, email, password, name, phone, role, hospitalId, isActive, createdAt, updatedAt

### Donors
- id, name, age, gender, bloodGroup, phone, email, lastDonationDate, totalDonations, createdAt, updatedAt

### Blood Units (Inventory)
- id, bloodGroup, quantity, expiryDate, donorId, hospitalId, status, createdAt, updatedAt

### Blood Requests
- id, hospitalId, bloodGroup, quantity, reason, status, requestDate, fulfilmentDate, createdAt, updatedAt

### Hospitals
- id, name, address, city, state, phone, email, contactPerson, isActive, createdAt, updatedAt

## Configuration

### JWT Settings (application.yml)
```yaml
jwt:
  secret: your-secret-key-change-this-in-production
  expiration: 86400000  # 24 hours
```

### CORS Settings
Configured for:
- http://localhost:5173 (Frontend Dev)
- http://localhost:5174 (Frontend Dev)
- http://localhost:3000 (Frontend Prod)

## Development

### Using IDE

#### IntelliJ IDEA
1. Open project
2. Maven will auto-download dependencies
3. Run `BloodBankManagementApplication.java`

#### VS Code
1. Install Spring Boot Extension Pack
2. Open project
3. Run Debug configuration

### Testing

```bash
# Run tests
mvn test

# Run with coverage
mvn clean test jacoco:report
```

## Troubleshooting

### Database Connection Error
```
Error: Unable to connect to MySQL
Solution:
- Verify MySQL is running
- Check credentials in application.yml
- Ensure database exists: CREATE DATABASE bloodbank_db;
```

### Port Already in Use
```
Error: Port 8080 already in use
Solution:
- Change port in application.yml: server.port: 8081
- Or kill process: lsof -ti:8080 | xargs kill -9
```

### Maven Build Fails
```
Solution:
mvn clean install -U
mvn clean compile
```

## Performance Tips

- Enable query caching for read-heavy operations
- Use pagination for large datasets
- Index frequently queried fields
- Implement request logging for debugging

## Security

- Change JWT secret in production
- Use HTTPS in production
- Implement rate limiting
- Add request validation
- Use parameterized queries (JPA prevents SQL injection)
- Keep dependencies updated

## Deployment

### Production Checklist
- [ ] Update JWT secret
- [ ] Configure HTTPS
- [ ] Set environment variables for sensitive data
- [ ] Enable SQL logging in DEBUG only
- [ ] Configure proper database backups
- [ ] Set up monitoring and logging
- [ ] Test all endpoints
- [ ] Review security settings

### Docker Deployment
```dockerfile
FROM openjdk:17-jdk-slim
COPY target/bloodbank-management-1.0.0.jar app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]
```

## Support & Documentation

- Swagger UI: http://localhost:8080/swagger-ui.html
- API Docs: http://localhost:8080/v3/api-docs

## License

MIT License - See LICENSE file for details

## Author

Blood Bank Management Team
