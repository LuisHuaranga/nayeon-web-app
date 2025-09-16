# 🌐 Mainframe Web App

Aplicación web para interactuar con mainframes z/OS de forma visual y sencilla usando el paquete `las-mainframe-client`.

## 🚀 Características

- **Interfaz Web Moderna**: Diseño responsive y amigable
- **Casos de Uso Prácticos**: 4 operaciones principales del mainframe
- **Tiempo Real**: Feedback inmediato de las operaciones
- **Log de Actividades**: Seguimiento completo de todas las acciones
- **Manejo de Errores**: Mensajes claros y útiles

## 📋 Casos de Uso Implementados

### 1. 📖 Leer Contenido de Dataset
- Lee y muestra el contenido completo de un dataset
- Ideal para revisar configuraciones y archivos
- **Ejemplo**: `E.LIB.PROC(CDCP075)`

### 2. 📥 Descargar Dataset
- Descarga datasets del mainframe al servidor local
- Perfecto para backups y análisis offline
- **Ejemplo**: `X13924.AFIJAS(CREARFIL)`

### 3. ▶️ Ejecutar Dataset como JCL
- Ejecuta datasets existentes como jobs JCL
- Automatización de procesos rutinarios
- **Ejemplo**: Ejecutar `X13924.AFIJAS(CREARFIL)` como `MYJOB01`

### 4. 📝 Enviar JCL Personalizado
- Envía código JCL personalizado al mainframe
- Máxima flexibilidad para operaciones específicas
- **Ejemplo**: Jobs de mantenimiento, limpieza, etc.

## 🛠️ Instalación y Configuración

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar con tus credenciales del mainframe
MAINFRAME_HOST=tu-mainframe.empresa.com
MAINFRAME_USER=tu-usuario
MAINFRAME_PASSWORD=tu-password
PORT=3000
```

### 3. Iniciar el servidor
```bash
npm start
```

### 4. Abrir en el navegador
```
http://localhost:3000
```

## 🎯 Uso de la Aplicación

### Interfaz Principal
- **Header**: Estado de conexión y botón de prueba
- **Casos de Uso**: 4 tarjetas con diferentes operaciones
- **Log**: Historial de todas las actividades
- **Resultados**: Área de respuesta para cada operación

### Flujo de Trabajo Típico

1. **Probar Conexión**: Verificar acceso al mainframe
2. **Leer Dataset**: Revisar contenido de archivos importantes
3. **Descargar Dataset**: Hacer backup de datos críticos
4. **Ejecutar JCL**: Automatizar procesos rutinarios

### Ejemplos Prácticos

#### Caso 1: Backup Diario
```
1. Leer: PROD.CONFIG.PARAMS (verificar configuración)
2. Descargar: PROD.DATA.MASTER (backup de datos)
3. Ejecutar: DAILY.BACKUP.JOB (proceso automatizado)
```

#### Caso 2: Mantenimiento
```
1. JCL Personalizado: Job de limpieza de temporales
2. Leer: SYSTEM.LOG (verificar resultados)
3. Ejecutar: MAINT.CLEANUP.JOB (limpieza final)
```

## 🔧 API Endpoints

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/test-connection` | POST | Probar conexión al mainframe |
| `/api/read-dataset` | POST | Leer contenido de dataset |
| `/api/download-dataset` | POST | Descargar dataset |
| `/api/execute-dataset` | POST | Ejecutar dataset como JCL |
| `/api/submit-jcl` | POST | Enviar JCL personalizado |
| `/api/status` | GET | Estado del servidor |

## 📁 Estructura del Proyecto

```
mainframe-web-app/
├── public/                 # Archivos estáticos
│   ├── index.html         # Interfaz principal
│   ├── styles.css         # Estilos CSS
│   └── app.js            # JavaScript del frontend
├── server.js             # Servidor Express
├── package.json          # Dependencias y scripts
├── .env.example          # Plantilla de configuración
└── README.md            # Documentación
```

## 🎨 Tecnologías Utilizadas

- **Backend**: Node.js + Express.js
- **Frontend**: HTML5 + CSS3 + JavaScript ES6
- **Mainframe**: las-mainframe-client (curl)
- **Estilos**: CSS Grid/Flexbox + Font Awesome
- **Variables**: dotenv para configuración

## 🔍 Solución de Problemas

### Error de Conexión
```
❌ No se pudo conectar al mainframe
```
**Solución**: Verificar credenciales en `.env` y conectividad de red

### Dataset No Encontrado
```
❌ El dataset está vacío o no existe
```
**Solución**: Verificar nombre del dataset y permisos de acceso

### JCL Inválido
```
❌ Error enviando JCL
```
**Solución**: Revisar sintaxis del JCL y permisos de ejecución

## 📊 Monitoreo

La aplicación incluye:
- **Log en tiempo real** de todas las operaciones
- **Estado de conexión** visual
- **Timestamps** de cada actividad
- **Manejo de errores** descriptivo

## 🚀 Comandos Disponibles

```bash
# Desarrollo (auto-restart)
npm run dev

# Producción
npm start

# Instalar paquete local
npm install ../las-mainframe-client
```

## 🔐 Seguridad

- Variables de entorno para credenciales
- Validación de entrada en el servidor
- Manejo seguro de errores
- Sin exposición de passwords en logs

## 📈 Casos de Uso Empresariales

### 1. **Centro de Operaciones**
- Monitoreo visual de sistemas críticos
- Ejecución rápida de procedimientos de emergencia
- Backup on-demand de datasets importantes

### 2. **Desarrollo y Testing**
- Pruebas rápidas de JCL
- Verificación de configuraciones
- Descarga de logs para análisis

### 3. **Automatización**
- Interface para scripts automatizados
- Programación de jobs rutinarios
- Monitoreo de procesos batch

---

**💡 Tip**: Mantén siempre un backup de tus datasets críticos usando la función de descarga.

**⚠️ Nota**: Esta aplicación requiere acceso FTP al mainframe z/OS y curl instalado en el servidor.