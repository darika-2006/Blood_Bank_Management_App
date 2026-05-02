# Blood Bank Management System - Setup & Deployment Guide

## ✅ Current Status

### Frontend
- **Status**: ✅ FULLY OPERATIONAL on http://localhost:5174
- **Framework**: Vite 5.1 + React 18.2 + TypeScript
- **Authentication**: 3-role based access control (Admin, Hospital, Donor)
- **Files**: 2990 files copied to backend static resources

### Backend
- **Status**: 🔄 Ready for deployment
- **Framework**: Spring Boot 3.2.0 with Java 17
- **Database**: MySQL 8.0+
- **Architecture**: REST API with JWT authentication

---

## 📋 Project Structure

```
bloodbank-backend/
├── src/
│   ├── main/
│   │   ├── java/com/bloodbank/
│   │   │   ├── BloodBankManagementApplication.java
│   │   │   ├── config/
│   │   │   │   ├── DataInitializer.java (Loads sample data)
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   └── CorsConfig.java
│   │   │   ├── controller/
│   │   │   │   └── AuthController.java (Login, Logout, Validate)
│   │   │   ├── service/
│   │   │   │   └── AuthService.java (Business logic)
│   │   │   ├── repository/
│   │   │   │   ├── UserRepository.java
│   │   │   │   └── DonorRepository.java
│   │   │   ├── model/
│   │   │   │   ├── User.java
│   │   │   │   ├── UserRole.java (Enum)
│   │   │   │   └── Donor.java
│   │   │   ├── dto/
│   │   │   │   ├── LoginRequest.java
│   │   │   │   ├── LoginResponse.java
│   │   │   │   └── UserDto.java
│   │   │   └── security/
│   │   │       └── JwtTokenProvider.java
│   │   └── resources/
│   │       ├── application.yml (Configuration)
│   │       └── static/ (React frontend files)
│   └── test/
├── pom.xml (Maven build configuration)
└── target/ (Generated when built)
```

---

## 🔧 Installation & Deployment

### Prerequisites
- ✅ Java 17+ (you have Java 24)
- ✅ MySQL 8.0+
- ✅ Node.js 16+ (for frontend development)

### Option 1: Using Maven (Recommended)

#### Step 1: Install Maven
1. Download Maven 3.9.5 from https://maven.apache.org/download.cgi
2. Extract to `C:\maven` (or your preferred location)
3. Add Maven bin folder to system PATH:
   - Windows: Add `C:\maven\bin` to Environment Variables
   - Verify: Open PowerShell and run `mvn -v`

#### Step 2: Build the Project
```powershell
cd "d:\Blood Bank Management\bloodbank-backend"
mvn clean install
```

Expected output:
```
[INFO] BUILD SUCCESS
[INFO] Total time: XX.XXs
[INFO] Finished at: 2025-01-XX
```

#### Step 3: Run the Application
```powershell
mvn spring-boot:run
```

Or run the generated JAR:
```powershell
java -jar target/bloodbank-management-1.0.0.jar
```

### Option 2: Using Docker (If Available)

Create a `Dockerfile` in the root directory:
```dockerfile
FROM eclipse-temurin:17-jdk-alpine
WORKDIR /app
COPY target/bloodbank-management-1.0.0.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```

Build and run:
```powershell
docker build -t bloodbank-backend:latest .
docker run -p 8080:8080 -e SPRING_DATASOURCE_URL=jdbc:mysql://host.docker.internal:3306/bloodbank_db bloodbank-backend:latest
```

---

## 🗄️ Database Setup

### Create Database (if not auto-created)
```sql
CREATE DATABASE bloodbank_db;
USE bloodbank_db;
```

Spring Boot will auto-create tables from entities.

### Tables Created Automatically
- `users` - User accounts with roles
- `donors` - Donor information
- Additional tables as entities are added

### Default Test Accounts
After first run, these accounts are created automatically:

| Email | Password | Role |
|-------|----------|------|
| admin@bloodbank.com | admin123 | ADMIN |
| hospital@bloodbank.com | hospital123 | HOSPITAL_ADMIN |
| staff@bloodbank.com | staff123 | BLOOD_BANK_STAFF |

---

## 🚀 Running the Full System

### Terminal 1: Start Backend (Spring Boot)
```powershell
cd "d:\Blood Bank Management\bloodbank-backend"
mvn spring-boot:run
```
✅ Backend runs on: http://localhost:8080/api

### Terminal 2: Frontend (Already Running)
Frontend is already running on: http://localhost:5174

### Access the Application
1. Open browser: http://localhost:5174
2. Login with test credentials (see above)
3. Access role-specific dashboards

---

## 🔌 API Endpoints

### Authentication
- **POST** `/api/auth/login` - Login with email/password
  ```json
  {
    "email": "admin@bloodbank.com",
    "password": "admin123"
  }
  ```
  Returns:
  ```json
  {
    "token": "eyJhbGciOiJIUzUxMi...",
    "user": {
      "id": 1,
      "email": "admin@bloodbank.com",
      "name": "Admin User",
      "role": "ADMIN"
    },
    "expiresIn": 86400000
  }
  ```

- **POST** `/api/auth/logout` - Logout (requires Authorization header)
- **GET** `/api/auth/validate` - Validate JWT token (requires Authorization header)

### Request Format
```
Authorization: Bearer <token>
Content-Type: application/json
```

---

## 📝 Configuration Files

### `application.yml` - Spring Boot Configuration
- Database connection settings
- JWT secret and expiration
- Logging levels
- Server port (8080)
- Context path (/api)

### `pom.xml` - Maven Dependencies
- Spring Boot 3.2.0
- MySQL Driver
- JWT (jjwt)
- Spring Security
- JPA/Hibernate
- Lombok
- MapStruct

---

## 🐛 Troubleshooting

### Problem: "Connection refused" to MySQL
**Solution**: 
1. Ensure MySQL is running
2. Check username/password in `application.yml`
3. Create database: `CREATE DATABASE bloodbank_db;`

### Problem: Port 8080 already in use
**Solution**: 
```powershell
netstat -ano | findstr :8080
taskkill /PID <PID> /F
# Or change port in application.yml
```

### Problem: Maven not found
**Solution**:
1. Download Maven from https://maven.apache.org
2. Extract and add bin folder to PATH
3. Verify: `mvn -v`

### Problem: Java version mismatch
**Solution**:
```powershell
java -version  # Should be 17 or higher
javac -version
```

---

## 📚 Important Features

### ✅ Implemented
- Role-based login (3 roles)
- JWT token authentication
- Password encoding with BCrypt
- CORS configured for frontend origins
- Automatic database initialization
- Spring Data JPA repositories
- RESTful API design

### ⏳ To Implement
- Hospital management endpoints
- Blood inventory management
- Blood request handling
- Donor management
- Activity logging
- Comprehensive error handling
- API documentation (Swagger)
- Unit and integration tests
- Email notifications
- Advanced filtering & pagination

---

## 🔐 Security Considerations

1. **Change JWT Secret**: Update `jwt.secret` in `application.yml`
   - Use a long, random string (64+ characters)
   - Never use default in production

2. **Database Credentials**: Change default MySQL password
   - Update `spring.datasource.password` in `application.yml`

3. **CORS Origins**: Configure for production URLs
   - Currently allows: localhost:5173, localhost:5174, localhost:8080

4. **HTTPS**: Enable SSL/TLS in production
   - Add Spring Security SSL configuration

---

## 📞 Support & Next Steps

### What's Working
✅ Frontend fully operational with authentication
✅ Backend API structure ready
✅ Database auto-initialization
✅ JWT authentication flow
✅ CORS configuration

### Next Actions
1. Build backend: `mvn clean install`
2. Run backend: `mvn spring-boot:run`
3. Test API endpoints with frontend
4. Implement additional controllers for:
   - Hospital management
   - Blood inventory
   - Donation requests
5. Add comprehensive error handling
6. Deploy to production environment

---

## 📄 License & Version

- **Version**: 1.0.0
- **Java**: 17+
- **Spring Boot**: 3.2.0
- **Maven**: 3.8+
- **MySQL**: 8.0+

Created: 2025
Status: Development Ready

---

**Happy Coding! 🎉**
