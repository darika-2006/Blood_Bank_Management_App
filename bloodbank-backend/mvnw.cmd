@REM Maven Wrapper Script for Windows
@REM You can use this script to build the project without Maven installed

@echo off

set MAVEN_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.5/apache-maven-3.9.5-bin.zip
set MAVEN_VERSION=3.9.5
set MAVEN_HOME=%~dp0.mvn\maven
set PROJECT_ROOT=%~dp0

if not exist "%MAVEN_HOME%" (
  echo Downloading Maven %MAVEN_VERSION%...
  powershell -Command "New-Item -ItemType Directory -Force -Path '%MAVEN_HOME%' | Out-Null; (New-Object Net.WebClient).DownloadFile('%MAVEN_URL%', '%MAVEN_HOME%\..\maven.zip'); Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('%MAVEN_HOME%\..\maven.zip', '%MAVEN_HOME%\..\'); Move-Item '%MAVEN_HOME%\..\apache-maven-%MAVEN_VERSION%\*' '%MAVEN_HOME%' -Force; Remove-Item '%MAVEN_HOME%\..\maven.zip' -Force"
)

set JAVA_CMD=%JAVA_HOME%\bin\java.exe
if not defined JAVA_HOME (
  set JAVA_CMD=java
)

"%MAVEN_HOME%\bin\mvn.cmd" %*
