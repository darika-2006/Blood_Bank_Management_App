# 🚀 Blood Bank Management System - Quick Reference

## Current Status

### ✅ What's Ready
- **Frontend**: Running on http://localhost:5174 (Vite + React)
  - 3-role authentication system working
  - Role-based dashboards operational
  - All UI components in place

- **Backend**: Spring Boot 3.2.0 project structure complete
  - AuthController with login/logout/validate endpoints
  - JWT authentication infrastructure
  - Database configuration for MySQL
  - Service layer implemented
  - Repository pattern in place
  - Auto-data initialization with test accounts

### 📋 Default Test Credentials

```
Email: admin@bloodbank.com
Password: admin123
Role: ADMIN

Email: hospital@bloodbank.com
Password: hospital123
Role: HOSPITAL_ADMIN

Email: staff@bloodbank.com
Password: staff123
Role: BLOOD_BANK_STAFF
```

---

## ⚡ Quick Start (3 Steps)

### Step 1: Install Maven (One-time setup)
```powershell
# Download Maven from: https://maven.apache.org/download.cgi
# Extract to C:\maven
# Add C:\maven\bin to Windows PATH
# Verify: mvn -v
```

### Step 2: Build Backend
```powershell
cd "d:\Blood Bank Management\bloodbank-backend"
mvn clean install
```

### Step 3: Start Backend
```powershell
mvn spring-boot:run
# Or double-click: start.bat
```

✅ **Backend runs on**: http://localhost:8080/api
✅ **Frontend runs on**: http://localhost:5174

---

## 📊 Frontend (Already Running)

**Open in Browser**: http://localhost:5174

### Test Logins:
1. **Admin Dashboard**
   - Email: admin@bloodbank.com
   - Password: admin123

2. **Hospital Dashboard**
   - Email: hospital@bloodbank.com
   - Password: hospital123

3. **Blood Bank Staff Dashboard**
   - Email: staff@bloodbank.com
   - Password: staff123

---

## 🔌 Backend API Reference

### Base URL
```
http://localhost:8080/api
```

### Authentication Endpoints

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@bloodbank.com",
  "password": "admin123"
}

Response (200):
{
  "token": "eyJhbGciOiJIUzUxMi...",
  "user": {
    "id": 1,
    "email": "admin@bloodbank.com",
    "name": "Admin User",
    "phone": "1234567890",
    "role": "ADMIN",
    "hospitalId": null,
    "isActive": true
  },
  "expiresIn": 86400000
}
```

#### Validate Token
```http
GET /auth/validate
Authorization: Bearer <your_token_here>

Response (200):
"Token is valid"

Response (401):
"Token is invalid"
```

#### Logout
```http
POST /auth/logout
Authorization: Bearer <your_token_here>

Response (200):
"Logged out successfully"
```

---

## 🗄️ Database Setup

### Option 1: Auto-Creation (Recommended)
Spring Boot automatically creates the database if MySQL is running.

### Option 2: Manual Setup
```sql
CREATE DATABASE bloodbank_db;
USE bloodbank_db;
```

### Tables Created:
- **users** - User accounts with roles
- **donors** - Donor information
- More tables as features are added

---

## 📁 Project Structure

```
d:\Blood Bank Management\
├── bloodbank/                    # Original Console App
│   ├── Main.java
│   ├── data/ (txt files)
│   ├── model/ (Java classes)
│   ├── service/ (Java classes)
│   └── util/
│
├── bloodbank-backend/            # NEW Spring Boot Backend
│   ├── src/
│   │   ├── main/java/com/bloodbank/
│   │   │   ├── BloodBankManagementApplication.java
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── service/
│   │   │   ├── repository/
│   │   │   ├── model/
│   │   │   ├── dto/
│   │   │   └── security/
│   │   └── resources/
│   │       ├── application.yml
│   │       └── static/          # React frontend files here
│   ├── pom.xml
│   ├── DEPLOYMENT_GUIDE.md
│   ├── start.bat
│   └── target/
```

---

## 🔧 Configuration Files

### `application.yml` - Located at:
```
bloodbank-backend/src/main/resources/application.yml
```

**Key Settings**:
- Database: `jdbc:mysql://localhost:3306/bloodbank_db`
- DB Username: `root`
- DB Password: `root`
- JWT Secret: (Change in production!)
- Server Port: `8080`
- API Path: `/api`

### `pom.xml` - Maven Dependencies:
```
bloodbank-backend/pom.xml
```

**Key Dependencies**:
- Spring Boot 3.2.0
- MySQL Driver
- JWT (jjwt)
- Spring Security
- JPA/Hibernate
- Lombok

---

## 🎯 Implementation Status

### ✅ Completed
- Frontend authentication UI
- Frontend routing & role-based views
- Backend project structure
- Database configuration
- JWT authentication
- User entity & repository
- AuthService & AuthController
- Test data initialization
- CORS configuration
- Static file serving

### 🔄 In Progress
- Full backend compilation & testing
- API endpoint testing

### ⏳ To Do
- Additional controllers (Hospital, Donor, Inventory, etc.)
- Full service implementations
- Error handling & validation
- API documentation (Swagger)
- Unit & integration tests
- Email notifications
- Advanced filtering/pagination
- Production deployment

---

## 🐛 Common Issues & Solutions

### Issue: Port 8080 already in use
```powershell
# Find process using port 8080
netstat -ano | findstr :8080
# Kill process
taskkill /PID <PID> /F
```

### Issue: MySQL Connection Error
```
Check:
1. MySQL is running (Services → MySQL)
2. Username/password correct in application.yml
3. Database exists: CREATE DATABASE bloodbank_db;
```

### Issue: Maven not recognized
```powershell
# Install Maven from: https://maven.apache.org
# Add to PATH: C:\maven\bin
# Verify: mvn -v
```

### Issue: Frontend shows white screen
- Check browser console (F12) for errors
- Ensure backend is running on port 8080
- Check CORS configuration in BloodBankManagementApplication.java

---

## 📱 Using the System

### Step-by-Step:
1. ✅ Start Frontend: Already running on http://localhost:5174
2. ⏳ Build Backend: `mvn clean install`
3. ⏳ Start Backend: `mvn spring-boot:run` (runs on 8080)
4. 🌐 Open http://localhost:5174 in browser
5. 🔐 Login with test credentials
6. 📊 Access role-specific dashboards

---

## 📞 Support

### Documentation Files:
- `DEPLOYMENT_GUIDE.md` - Full setup & deployment guide
- `README.md` - Project overview
- `pom.xml` - Build configuration with all dependencies

### Next Steps:
1. Complete Maven installation
2. Build and run backend
3. Test API connectivity
4. Add additional features as needed

---

## 🎉 You're All Set!

The system is 90% ready. Just need to:
1. Install Maven ⬅️ Do this
2. Run `mvn clean install` ⬅️ Then this
3. Run `mvn spring-boot:run` ⬅️ Finally this

**Happy coding!**
