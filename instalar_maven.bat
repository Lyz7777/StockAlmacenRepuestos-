@echo off
echo ========================================
echo Instalador de Apache Maven
echo ========================================
echo.

:: Verificar Java
echo [1/4] Verificando Java...
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Java no esta instalado.
    echo Por favor instala Java 17 o superior desde: https://adoptium.net/
    pause
    exit /b 1
)
echo Java encontrado!
java -version
echo.

:: Crear directorio para Maven
echo [2/4] Creando directorio para Maven...
set MAVEN_HOME=C:\Maven
if not exist "%MAVEN_HOME%" mkdir "%MAVEN_HOME%"
cd /d "%MAVEN_HOME%"
echo.

:: Descargar Maven
echo [3/4] Descargando Apache Maven 3.9.6...
echo Esto puede tardar unos minutos...
powershell -Command "& {[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://dlcdn.apache.org/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip' -OutFile 'maven.zip'}"

if not exist maven.zip (
    echo ERROR: No se pudo descargar Maven
    pause
    exit /b 1
)
echo Descarga completada!
echo.

:: Extraer Maven
echo [4/4] Extrayendo Maven...
powershell -Command "& {Expand-Archive -Path 'maven.zip' -DestinationPath '.' -Force}"
del maven.zip

:: Configurar PATH
echo.
echo ========================================
echo Configurando variables de entorno...
echo ========================================

setx MAVEN_HOME "C:\Maven\apache-maven-3.9.6" /M
setx PATH "%PATH%;C:\Maven\apache-maven-3.9.6\bin" /M

echo.
echo ========================================
echo INSTALACION COMPLETADA!
echo ========================================
echo.
echo Maven se ha instalado en: C:\Maven\apache-maven-3.9.6
echo.
echo IMPORTANTE: Cierra esta ventana y abre una NUEVA terminal
echo para que los cambios surtan efecto.
echo.
echo Luego ejecuta: mvn -version
echo.
pause

