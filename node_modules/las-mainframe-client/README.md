# 🏢 las-mainframe-client

[![npm version](https://badge.fury.io/js/las-mainframe-client.svg)](https://www.npmjs.com/package/las-mainframe-client)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js CI](https://github.com/your-org/las-mainframe-client/workflows/Node.js%20CI/badge.svg)](https://github.com/your-org/las-mainframe-client/actions)

Cliente Node.js moderno para interactuar con mainframes z/OS mediante FTP. Simplifica la integración de sistemas mainframe con aplicaciones web modernas, APIs REST y microservicios.

## ✨ Características principales

- 🔌 **Conexión simple y confiable** al mainframe z/OS vía FTP
- 📁 **Gestión completa de datasets** (PDS, miembros, datasets secuenciales)
- 🚀 **Ejecución de jobs JCL** con seguimiento de resultados
- 🌐 **APIs REST integradas** para aplicaciones web
- 🛡️ **Manejo robusto de errores** y reconexión automática
- 📊 **Monitoreo y logging** detallado para operaciones
- 🔧 **Compatible con CI/CD** y automatización de procesos

## 🚀 Instalación rápida

```bash
# Instalar como dependencia
npm install las-mainframe-client

# O instalar globalmente para CLI
npm install -g las-mainframe-client
```

## ⚙️ Configuración inicial

### 1. Variables de entorno

Crea un archivo `.env` en tu proyecto:

```env
MAINFRAME_HOST=tu-mainframe.example.com
MAINFRAME_USER=tu-usuario
MAINFRAME_PASSWORD=tu-password
```

### 2. Verificar conectividad

```bash
# Test de conexión básico
node -e "
import('las-mainframe-client').then(async ({ MainframeClient }) => {
  const client = new MainframeClient();
  await client.connect();
  console.log('✅ Conexión exitosa');
  await client.disconnect();
});
"
```

## 📖 Uso básico

### Operaciones esenciales

```javascript
import { MainframeClient } from 'las-mainframe-client';

// Inicializar cliente
const client = new MainframeClient({
  timeout: 30,    // 30 segundos de timeout
  debug: true     // Logs detallados
});

// Conectar al mainframe
await client.connect();

// Descargar un dataset
const archivo = await client.downloadDataset('E.LIB.PROC(CDCP075)');
console.log(`Descargado: ${archivo}`);

// Leer contenido de dataset
const contenido = await client.readDataset('X13924.AFIJAS(CREARFIL)');
console.log(`Contenido: ${contenido.length} caracteres`);

// Ejecutar JCL
const resultado = await client.executeDataset('X13924.AFIJAS(CREARFIL)', 'MI_JOB');
console.log(`Job ID: ${resultado.jobId}`);

// Desconectar
await client.disconnect();
```

### Operaciones avanzadas

```javascript
// Verificar existencia antes de procesar
const existe = await client.datasetExists('MI.DATASET(MIEMBRO)');
if (existe) {
  const contenido = await client.readDataset('MI.DATASET(MIEMBRO)');
  // Procesar contenido...
}

// Listar miembros de un PDS
const miembros = await client.listMembers('E.LIB.PROC');
console.log(`PDS contiene ${miembros.length} miembros`);

// Ejecutar JCL personalizado
const jcl = `//MYJOB JOB CLASS=A,MSGCLASS=X
//STEP1 EXEC PGM=IEFBR14`;

const resultado = await client.submitJob(jcl, 'CUSTOM_JOB');
```

## 🌐 Integración con APIs REST

### Servidor Express básico

```javascript
import express from 'express';
import { MainframeClient } from 'las-mainframe-client';

const app = express();
const client = new MainframeClient();

// Middleware de conexión
app.use(async (req, res, next) => {
  if (!client.connected) {
    await client.connect();
  }
  req.mainframe = client;
  next();
});

// Endpoint para listar PDS
app.get('/api/pds/:name/members', async (req, res) => {
  try {
    const members = await req.mainframe.listMembers(req.params.name);
    res.json({ pds: req.params.name, members });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Endpoint para ejecutar JCL
app.post('/api/jobs', async (req, res) => {
  try {
    const { jcl, jobName } = req.body;
    const result = await req.mainframe.submitJob(jcl, jobName);
    res.json({ jobId: result.jobId, status: 'submitted' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log('🌐 API mainframe disponible en http://localhost:3000');
});
```

### Microservicio completo

El paquete incluye un ejemplo completo de API REST con autenticación, documentación interactiva y manejo de errores:

```bash
# Ejecutar el ejemplo de API
node examples/api-integration.js

# Probar endpoints
curl -H "X-API-Key: demo-api-key-123" \
     http://localhost:3000/api/health
```

## 🔄 Automatización y monitoreo

### Pipeline de jobs automatizado

```javascript
import { MainframeClient } from 'las-mainframe-client';

const client = new MainframeClient();
await client.connect();

// Definir pipeline de jobs
const jobs = [
  { name: 'VALIDATE', dataset: 'USER.JOBS(VALIDATE)' },
  { name: 'PROCESS', dataset: 'USER.JOBS(PROCESS)' },
  { name: 'REPORT', dataset: 'USER.JOBS(REPORT)' }
];

// Ejecutar pipeline con manejo de errores
for (const job of jobs) {
  try {
    console.log(`🚀 Ejecutando ${job.name}...`);
    const result = await client.executeDataset(job.dataset, job.name);
    console.log(`✅ ${job.name} completado: ${result.jobId}`);
  } catch (error) {
    console.error(`❌ ${job.name} falló: ${error.message}`);
    // Decidir si continuar o detener pipeline
    break;
  }
}
```

### Monitoreo con reintentos

```javascript
async function ejecutarConReintentos(client, dataset, maxIntentos = 3) {
  for (let intento = 1; intento <= maxIntentos; intento++) {
    try {
      console.log(`🔄 Intento ${intento}/${maxIntentos}...`);
      const result = await client.executeDataset(dataset);
      console.log(`✅ Éxito en intento ${intento}`);
      return result;
    } catch (error) {
      console.log(`⚠️ Intento ${intento} falló: ${error.message}`);
      if (intento === maxIntentos) {
        throw error;
      }
      // Esperar antes del siguiente intento
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}
```

## 📱 Integración con aplicaciones móviles

### Backend para app móvil

```javascript
// API simplificada para aplicaciones móviles
app.get('/mobile/datasets', async (req, res) => {
  try {
    const datasets = ['E.LIB.PROC', 'USER.DATA.PROD'];
    const inventory = [];
    
    for (const pds of datasets) {
      const members = await client.listMembers(pds);
      inventory.push({ pds, count: members.length, members: members.slice(0, 10) });
    }
    
    res.json({ inventory, timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ error: 'Error accessing mainframe' });
  }
});

// Endpoint para ejecutar jobs predefinidos
app.post('/mobile/jobs/:jobType', async (req, res) => {
  const jobTemplates = {
    'backup': 'USER.JOBS(BACKUP)',
    'report': 'USER.JOBS(REPORT)',
    'validate': 'USER.JOBS(VALIDATE)'
  };
  
  const dataset = jobTemplates[req.params.jobType];
  if (!dataset) {
    return res.status(400).json({ error: 'Job type not supported' });
  }
  
  try {
    const result = await client.executeDataset(dataset);
    res.json({ 
      jobId: result.jobId,
      status: 'submitted',
      estimatedDuration: '5-10 minutes'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## 🔧 Configuración avanzada

### Opciones del cliente

```javascript
const client = new MainframeClient({
  host: 'mainframe.company.com',
  user: 'USERID',
  password: 'password',
  timeout: 60,        // Timeout en segundos
  debug: true,        // Logs detallados
  retries: 3,         // Reintentos automáticos
  retryDelay: 5000    // Delay entre reintentos (ms)
});
```

### Configuración de logging

```javascript
// Habilitar logs detallados
const client = new MainframeClient({ debug: true });

// O usar logger personalizado
client.log = (message, data) => {
  const timestamp = new Date().toISOString();
  console.log(`[MAINFRAME ${timestamp}] ${message}`);
  if (data) console.log(JSON.stringify(data, null, 2));
};
```

## 📚 Ejemplos completos

El paquete incluye ejemplos listos para usar:

```bash
# Ejemplo básico de todas las funcionalidades
npm run start

# Test de conectividad
npm run test:basic

# Gestión avanzada de datasets
node examples/dataset-management.js

# Sistema de monitoreo de jobs
node examples/job-monitoring.js

# API REST completa
node examples/api-integration.js
```

## 🛠️ Casos de uso empresariales

### 1. Portal web de mainframe
- Interfaz web para operadores de mainframe
- Monitoreo en tiempo real de jobs
- Gestión de datasets desde navegador

### 2. Integración con CI/CD
- Despliegue automático de cambios al mainframe
- Validación de datasets en pipelines
- Ejecución de jobs de testing automatizado

### 3. Microservicios de mainframe
- APIs REST para sistemas modernos
- Integración con arquitecturas cloud-native
- Datos de mainframe en aplicaciones web

### 4. Automatización de procesos
- Backups programados de datasets
- Generación automática de reportes
- Monitoreo proactivo de sistemas

## 🚨 Manejo de errores

### Errores comunes y soluciones

```javascript
try {
  await client.connect();
} catch (error) {
  if (error.message.includes('ENOTFOUND')) {
    console.error('❌ Host del mainframe no encontrado');
    // Verificar configuración de red
  } else if (error.message.includes('Login incorrect')) {
    console.error('❌ Credenciales incorrectas');
    // Verificar usuario y password
  } else if (error.message.includes('ETIMEDOUT')) {
    console.error('❌ Timeout de conexión');
    // Verificar conectividad de red
  }
}
```

### Reconexión automática

```javascript
async function operacionConReconexion(client, operacion) {
  try {
    return await operacion();
  } catch (error) {
    if (error.message.includes('connection')) {
      console.log('🔄 Reconectando...');
      await client.connect();
      return await operacion();
    }
    throw error;
  }
}
```

## 🧪 Testing y desarrollo

### Tests automatizados

```javascript
import { MainframeClient } from 'las-mainframe-client';
import assert from 'assert';

describe('MainframeClient', () => {
  let client;
  
  beforeEach(async () => {
    client = new MainframeClient();
    await client.connect();
  });
  
  afterEach(async () => {
    await client.disconnect();
  });
  
  it('should list PDS members', async () => {
    const members = await client.listMembers('E.LIB.PROC');
    assert(Array.isArray(members));
    assert(members.length > 0);
  });
  
  it('should check dataset existence', async () => {
    const exists = await client.datasetExists('E.LIB.PROC(CDCP075)');
    assert.strictEqual(typeof exists, 'boolean');
  });
});
```

### Mocking para desarrollo

```javascript
// Mock del cliente para desarrollo sin mainframe
class MockMainframeClient {
  async connect() { return true; }
  async disconnect() { return true; }
  async listMembers(pds) { return ['MEMBER1', 'MEMBER2', 'MEMBER3']; }
  async datasetExists(dataset) { return true; }
  async downloadDataset(dataset) { return `/mock/path/${dataset}.txt`; }
  async submitJob(jcl, jobName) { return { jobId: 'JOB12345', jobName }; }
}

// Usar mock en desarrollo
const client = process.env.NODE_ENV === 'development' 
  ? new MockMainframeClient() 
  : new MainframeClient();
```

## 📊 Monitoreo y métricas

### Dashboard básico

```javascript
class MainframeMetrics {
  constructor() {
    this.metrics = {
      connectionAttempts: 0,
      successfulConnections: 0,
      jobsSubmitted: 0,
      jobsSuccessful: 0,
      datasetsDownloaded: 0,
      errors: []
    };
  }
  
  recordConnection(success) {
    this.metrics.connectionAttempts++;
    if (success) this.metrics.successfulConnections++;
  }
  
  recordJob(success) {
    this.metrics.jobsSubmitted++;
    if (success) this.metrics.jobsSuccessful++;
  }
  
  getStats() {
    return {
      connectionRate: this.metrics.successfulConnections / this.metrics.connectionAttempts,
      jobSuccessRate: this.metrics.jobsSuccessful / this.metrics.jobsSubmitted,
      totalOperations: this.metrics.jobsSubmitted + this.metrics.datasetsDownloaded
    };
  }
}
```

## 🔒 Seguridad

### Mejores prácticas

```javascript
// 1. Nunca hardcodear credenciales
const client = new MainframeClient({
  host: process.env.MAINFRAME_HOST,
  user: process.env.MAINFRAME_USER,
  password: process.env.MAINFRAME_PASSWORD
});

// 2. Validar inputs antes de enviar al mainframe
function validateDatasetName(name) {
  if (!/^[A-Z0-9.()]+$/i.test(name)) {
    throw new Error('Nombre de dataset inválido');
  }
  return name.toUpperCase();
}

// 3. Limitar timeouts
const client = new MainframeClient({ timeout: 30 }); // Máximo 30 segundos

// 4. Logs sin información sensible
client.log = (message) => {
  console.log(message.replace(/password=[^&\s]+/gi, 'password=***'));
};
```

## 🚀 Optimización de rendimiento

### Pool de conexiones

```javascript
class MainframePool {
  constructor(config, size = 5) {
    this.pool = [];
    this.config = config;
    this.size = size;
  }
  
  async getClient() {
    if (this.pool.length > 0) {
      return this.pool.pop();
    }
    
    const client = new MainframeClient(this.config);
    await client.connect();
    return client;
  }
  
  releaseClient(client) {
    if (this.pool.length < this.size) {
      this.pool.push(client);
    } else {
      client.disconnect();
    }
  }
}

// Uso del pool
const pool = new MainframePool({ timeout: 30 }, 3);
const client = await pool.getClient();
// ... realizar operaciones
pool.releaseClient(client);
```

### Cache de resultados

```javascript
const cache = new Map();

async function cachedListMembers(client, pds, ttl = 300000) { // 5 minutos
  const key = `members:${pds}`;
  const cached = cache.get(key);
  
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data;
  }
  
  const members = await client.listMembers(pds);
  cache.set(key, { data: members, timestamp: Date.now() });
  return members;
}
```

## 📖 API Reference

### MainframeClient

#### Constructor
```javascript
new MainframeClient(options)
```

**Opciones:**
- `host` (string): Host del mainframe
- `user` (string): Usuario FTP
- `password` (string): Contraseña FTP
- `timeout` (number): Timeout en segundos (default: 30)
- `debug` (boolean): Habilitar logs detallados (default: false)

#### Métodos principales

##### `connect()`
Establece conexión al mainframe.
```javascript
await client.connect();
```

##### `disconnect()`
Cierra la conexión al mainframe.
```javascript
await client.disconnect();
```

##### `listMembers(pdsName)`
Lista miembros de un PDS.
```javascript
const members = await client.listMembers('E.LIB.PROC');
```

##### `datasetExists(datasetName)`
Verifica si un dataset existe.
```javascript
const exists = await client.datasetExists('USER.DATA(MEMBER)');
```

##### `downloadDataset(datasetName, localPath?)`
Descarga un dataset al sistema local.
```javascript
const path = await client.downloadDataset('USER.DATA', './downloads/');
```

##### `readDataset(datasetName)`
Lee el contenido de un dataset.
```javascript
const content = await client.readDataset('USER.JCL(MYJOB)');
```

##### `submitJob(jclContent, jobName?)`
Ejecuta JCL en el mainframe.
```javascript
const result = await client.submitJob(jclContent, 'MYJOB');
```

##### `executeDataset(datasetName, jobName?)`
Ejecuta un dataset como JCL.
```javascript
const result = await client.executeDataset('USER.JCL(MYJOB)', 'BATCH001');
```

## 🤝 Contribuir

### Desarrollo local

```bash
# Clonar repositorio
git clone https://github.com/your-org/las-mainframe-client.git
cd las-mainframe-client

# Instalar dependencias
npm install

# Configurar entorno
cp .env.example .env
# Editar .env con tus credenciales

# Ejecutar tests
npm test

# Ejecutar ejemplos
npm run start
```

### Estructura del proyecto

```
las-mainframe-client/
├── src/
│   ├── MainframeClient.js    # Clase principal
│   └── index.js              # Punto de entrada
├── examples/
│   ├── example.js            # Ejemplo básico
│   ├── test-connection.js    # Test de conectividad
│   ├── dataset-management.js # Gestión avanzada
│   ├── job-monitoring.js     # Monitoreo de jobs
│   └── api-integration.js    # API REST completa
├── tests/                    # Tests (excluidos del repo)
├── downloads/                # Archivos descargados
├── temp/                     # Archivos temporales
└── README.md                 # Esta documentación
```

## 📝 Changelog

### v2.3.0
- ✨ Nuevos ejemplos avanzados (gestión, monitoreo, API)
- 🐛 Mejoras en manejo de errores
- 📚 Documentación completamente reescrita
- 🔧 Métodos mejorados para verificación de datasets

### v2.2.0
- ✨ Método `listMembers()` para PDS
- 🐛 Corrección en formato de URLs FTP
- 🔧 Mejor manejo de timeouts

### v2.1.0
- ✨ Método `datasetExists()` mejorado
- 🔧 Soporte para miembros de PDS
- 📊 Logs más informativos

## 📄 Licencia

MIT © LAS Project

## 🆘 Soporte

- 📧 **Email**: soporte@las-project.com
- 📖 **Documentación**: [GitHub Wiki](https://github.com/your-org/las-mainframe-client/wiki)
- 🐛 **Issues**: [GitHub Issues](https://github.com/your-org/las-mainframe-client/issues)
- 💬 **Discusiones**: [GitHub Discussions](https://github.com/your-org/las-mainframe-client/discussions)

## 🌟 Proyectos relacionados

- [las-web-interface](https://github.com/your-org/las-web-interface) - Interfaz web para el cliente
- [las-monitoring-dashboard](https://github.com/your-org/las-monitoring-dashboard) - Dashboard de monitoreo
- [las-api-gateway](https://github.com/your-org/las-api-gateway) - Gateway API para mainframe

---

**Hecho con ❤️ para la comunidad de desarrollo mainframe**