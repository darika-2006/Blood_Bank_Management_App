@echo off
REM Blood Bank Management System - Quick Start Script

echo.
echo ============================================================
echo   Blood Bank Management System - Quick Start
echo ============================================================
echo.

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install Java 17 or higher
    pause
    exit /b 1
)

echo [OK] Java is installed
java -version

echo.
echo.
REM Check if Maven is available
mvn -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Maven is not installed
    echo Please follow the DEPLOYMENT_GUIDE.md for Maven setup
    echo.
    echo Downloading and installing Maven...
    REM Optional: Add automatic Maven installation here
) else (
    echo [OK] Maven is installed
    mvn -v
    echo.
    echo.
    echo Building the backend...
    cd /d "%~dp0"
    call mvn clean install -DskipTests
    if %errorlevel% equ 0 (
        echo.
        echo [SUCCESS] Build completed!
        echo.
        echo Starting the backend server...
        echo Backend will run on: http://localhost:8080/api
        echo Frontend is running on: http://localhost:5174
        echo.
        pause
        call mvn spring-boot:run
    ) else (
        echo.
        echo [ERROR] Build failed!
        pause
        exit /b 1
    )
)

pause
