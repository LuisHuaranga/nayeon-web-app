import express from 'express';
import { MainframeClient } from '../src/index.js';

/**
 * 🌐 Ejemplo de API REST para integración con mainframe
 * 
 * Esta API demuestra cómo integrar el cliente mainframe en una
 * aplicación web moderna, proporcionando endpoints REST para
 * operaciones comunes del mainframe.
 * 
 * Casos de uso empresariales:
 * - Portal web para operaciones de mainframe
 * - Integración con sistemas modernos
 * - Microservicios de mainframe
 * - APIs para aplicaciones móviles
 * 
 * Para ejecutar:
 * npm install express
 * node examples/api-integration.js
 */

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Cliente mainframe global (en producción usar pool de conexiones)
let mainframeClient = null;

// Middleware de autenticación simulado
const authMiddleware = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== 'demo-api-key-123') {
    return res.status(401).json({
      error: 'API key requerida',
      message: 'Incluye X-API-Key en los headers'
    });
  }
  next();
};

// Middleware para inicializar cliente mainframe
const ensureMainframeConnection = async (req, res, next) => {
  try {
    if (!mainframeClient) {
      mainframeClient = new MainframeClient({ timeout: 30 });
      await mainframeClient.connect();
    }
    req.mainframe = mainframeClient;
    next();
  } catch (error) {
    res.status(503).json({
      error: 'Mainframe no disponible',
      message: error.message
    });
  }
};

// Middleware de logging
const logRequest = (req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
};

app.use(logRequest);

// ================================
// ENDPOINTS DE LA API
// ================================

// 1. Health check y estado del sistema
app.get('/api/health', async (req, res) => {
  try {
    const client = new MainframeClient({ timeout: 10 });
    await client.connect();
    await client.disconnect();
    
    res.json({
      status: 'healthy',
      mainframe: 'connected',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      mainframe: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// 2. Listar miembros de un PDS
app.get('/api/pds/:pdsName/members', authMiddleware, ensureMainframeConnection, async (req, res) => {
  try {
    const { pdsName } = req.params;
    const members = await req.mainframe.listMembers(pdsName);
    
    res.json({
      pds: pdsName,
      memberCount: members.length,
      members: members,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(400).json({
      error: 'Error listando PDS',
      message: error.message,
      pds: req.params.pdsName
    });
  }
});

// 3. Verificar existencia de dataset
app.get('/api/dataset/:datasetName/exists', authMiddleware, ensureMainframeConnection, async (req, res) => {
  try {
    const { datasetName } = req.params;
    const exists = await req.mainframe.datasetExists(datasetName);
    
    res.json({
      dataset: datasetName,
      exists: exists,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(400).json({
      error: 'Error verificando dataset',
      message: error.message,
      dataset: req.params.datasetName
    });
  }
});

// 4. Descargar dataset
app.get('/api/dataset/:datasetName/download', authMiddleware, ensureMainframeConnection, async (req, res) => {
  try {
    const { datasetName } = req.params;
    const filePath = await req.mainframe.downloadDataset(datasetName);
    
    // En un entorno real, podrías servir el archivo directamente
    const fs = require('fs');
    const content = fs.readFileSync(filePath, 'utf8');
    
    res.json({
      dataset: datasetName,
      content: content,
      size: content.length,
      downloadPath: filePath,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(400).json({
      error: 'Error descargando dataset',
      message: error.message,
      dataset: req.params.datasetName
    });
  }
});

// 5. Leer contenido de dataset
app.get('/api/dataset/:datasetName/content', authMiddleware, ensureMainframeConnection, async (req, res) => {
  try {
    const { datasetName } = req.params;
    const { lines } = req.query; // Parámetro opcional para limitar líneas
    
    const content = await req.mainframe.readDataset(datasetName);
    const allLines = content.split('\n');
    
    const result = {
      dataset: datasetName,
      totalLines: allLines.length,
      totalSize: content.length,
      timestamp: new Date().toISOString()
    };
    
    if (lines) {
      const limitLines = parseInt(lines);
      result.lines = allLines.slice(0, limitLines);
      result.partial = allLines.length > limitLines;
    } else {
      result.content = content;
    }
    
    res.json(result);
  } catch (error) {
    res.status(400).json({
      error: 'Error leyendo dataset',
      message: error.message,
      dataset: req.params.datasetName
    });
  }
});

// 6. Ejecutar job JCL
app.post('/api/jobs/submit', authMiddleware, ensureMainframeConnection, async (req, res) => {
  try {
    const { jcl, jobName } = req.body;
    
    if (!jcl) {
      return res.status(400).json({
        error: 'JCL requerido',
        message: 'Incluye el contenido JCL en el body'
      });
    }
    
    const result = await req.mainframe.submitJob(jcl, jobName || 'API_JOB');
    
    res.json({
      jobName: result.jobName,
      jobId: result.jobId,
      status: 'submitted',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(400).json({
      error: 'Error ejecutando job',
      message: error.message
    });
  }
});

// 7. Ejecutar dataset como JCL
app.post('/api/dataset/:datasetName/execute', authMiddleware, ensureMainframeConnection, async (req, res) => {
  try {
    const { datasetName } = req.params;
    const { jobName } = req.body;
    
    const result = await req.mainframe.executeDataset(datasetName, jobName);
    
    res.json({
      dataset: datasetName,
      jobName: result.jobName,
      jobId: result.jobId,
      status: 'submitted',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(400).json({
      error: 'Error ejecutando dataset',
      message: error.message,
      dataset: req.params.datasetName
    });
  }
});

// 8. Inventario de datasets (operación batch)
app.get('/api/inventory', authMiddleware, ensureMainframeConnection, async (req, res) => {
  try {
    const { pds } = req.query; // Lista de PDS separada por comas
    
    if (!pds) {
      return res.status(400).json({
        error: 'Parámetro requerido',
        message: 'Incluye ?pds=PDS1,PDS2,PDS3 en la URL'
      });
    }
    
    const pdsList = pds.split(',');
    const inventory = [];
    
    for (const pdsName of pdsList) {
      try {
        const members = await req.mainframe.listMembers(pdsName.trim());
        inventory.push({
          pds: pdsName.trim(),
          status: 'accessible',
          memberCount: members.length,
          members: members
        });
      } catch (error) {
        inventory.push({
          pds: pdsName.trim(),
          status: 'error',
          error: error.message
        });
      }
    }
    
    res.json({
      totalPDS: pdsList.length,
      accessible: inventory.filter(i => i.status === 'accessible').length,
      inventory: inventory,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: 'Error generando inventario',
      message: error.message
    });
  }
});

// ================================
// PÁGINAS WEB DE DEMOSTRACIÓN
// ================================

// Página principal con documentación
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Mainframe API - Demo</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
            .endpoint { background: #f5f5f5; padding: 10px; margin: 10px 0; border-radius: 5px; }
            .method { font-weight: bold; color: #0066cc; }
            code { background: #eee; padding: 2px 5px; border-radius: 3px; }
        </style>
    </head>
    <body>
        <h1>🌐 Mainframe API - Documentación</h1>
        <p>Esta API proporciona acceso REST al mainframe z/OS usando las-mainframe-client.</p>
        
        <h2>🔑 Autenticación</h2>
        <p>Incluye el header: <code>X-API-Key: demo-api-key-123</code></p>
        
        <h2>📋 Endpoints Disponibles</h2>
        
        <div class="endpoint">
            <span class="method">GET</span> <code>/api/health</code><br>
            Estado del sistema y conectividad al mainframe
        </div>
        
        <div class="endpoint">
            <span class="method">GET</span> <code>/api/pds/{pdsName}/members</code><br>
            Lista miembros de un PDS
        </div>
        
        <div class="endpoint">
            <span class="method">GET</span> <code>/api/dataset/{datasetName}/exists</code><br>
            Verifica si un dataset existe
        </div>
        
        <div class="endpoint">
            <span class="method">GET</span> <code>/api/dataset/{datasetName}/content?lines=10</code><br>
            Lee contenido de un dataset (opcionalmente limitado)
        </div>
        
        <div class="endpoint">
            <span class="method">POST</span> <code>/api/jobs/submit</code><br>
            Ejecuta JCL personalizado<br>
            Body: <code>{"jcl": "//JOB...", "jobName": "MYJOB"}</code>
        </div>
        
        <div class="endpoint">
            <span class="method">POST</span> <code>/api/dataset/{datasetName}/execute</code><br>
            Ejecuta un dataset como JCL
        </div>
        
        <div class="endpoint">
            <span class="method">GET</span> <code>/api/inventory?pds=E.LIB.PROC,SYS1.PROCLIB</code><br>
            Inventario de múltiples PDS
        </div>
        
        <h2>🧪 Probar la API</h2>
        <p><a href="/test" target="_blank">Página de pruebas interactivas</a></p>
        
        <h2>💡 Ejemplo de uso</h2>
        <pre>
curl -H "X-API-Key: demo-api-key-123" \\
     http://localhost:3000/api/health
        </pre>
    </body>
    </html>
  `);
});

// Página de pruebas interactivas
app.get('/test', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Mainframe API - Pruebas</title>
        <style>
            body { font-family: Arial, sans-serif; max-width: 1000px; margin: 0 auto; padding: 20px; }
            .test-section { background: #f9f9f9; padding: 15px; margin: 15px 0; border-radius: 5px; }
            button { background: #0066cc; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; }
            button:hover { background: #0052a3; }
            textarea, input { width: 100%; padding: 5px; margin: 5px 0; }
            .result { background: #eee; padding: 10px; margin: 10px 0; border-radius: 5px; white-space: pre-wrap; }
        </style>
    </head>
    <body>
        <h1>🧪 Pruebas Interactivas de la API</h1>
        
        <div class="test-section">
            <h3>🏥 Estado del Sistema</h3>
            <button onclick="testHealth()">Verificar Estado</button>
            <div id="health-result" class="result"></div>
        </div>
        
        <div class="test-section">
            <h3>📂 Listar Miembros de PDS</h3>
            <input id="pds-name" placeholder="Nombre del PDS (ej: E.LIB.PROC)" value="E.LIB.PROC">
            <button onclick="testListMembers()">Listar Miembros</button>
            <div id="members-result" class="result"></div>
        </div>
        
        <div class="test-section">
            <h3>🔍 Verificar Dataset</h3>
            <input id="dataset-name" placeholder="Nombre del dataset" value="X13924.AFIJAS(CREARFIL)">
            <button onclick="testDatasetExists()">Verificar Existencia</button>
            <div id="exists-result" class="result"></div>
        </div>
        
        <script>
            const API_KEY = 'demo-api-key-123';
            
            async function apiCall(url, options = {}) {
                const headers = { 'X-API-Key': API_KEY, ...options.headers };
                try {
                    const response = await fetch(url, { ...options, headers });
                    const data = await response.json();
                    return { status: response.status, data };
                } catch (error) {
                    return { error: error.message };
                }
            }
            
            async function testHealth() {
                const result = await apiCall('/api/health');
                document.getElementById('health-result').textContent = JSON.stringify(result, null, 2);
            }
            
            async function testListMembers() {
                const pdsName = document.getElementById('pds-name').value;
                const result = await apiCall(\`/api/pds/\${pdsName}/members\`);
                document.getElementById('members-result').textContent = JSON.stringify(result, null, 2);
            }
            
            async function testDatasetExists() {
                const datasetName = document.getElementById('dataset-name').value;
                const result = await apiCall(\`/api/dataset/\${datasetName}/exists\`);
                document.getElementById('exists-result').textContent = JSON.stringify(result, null, 2);
            }
        </script>
    </body>
    </html>
  `);
});

// Manejo de errores global
app.use((error, req, res, next) => {
  console.error('Error no manejado:', error);
  res.status(500).json({
    error: 'Error interno del servidor',
    message: error.message
  });
});

// Endpoint no encontrado
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint no encontrado',
    message: `${req.method} ${req.originalUrl} no existe`,
    availableEndpoints: [
      'GET /api/health',
      'GET /api/pds/{pdsName}/members',
      'GET /api/dataset/{datasetName}/exists',
      'GET /api/dataset/{datasetName}/content',
      'POST /api/jobs/submit',
      'POST /api/dataset/{datasetName}/execute',
      'GET /api/inventory?pds=PDS1,PDS2'
    ]
  });
});

// Iniciar servidor
async function startServer() {
  console.log('🌐 Iniciando API de integración con mainframe...');
  
  app.listen(PORT, () => {
    console.log(`✅ Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📖 Documentación disponible en http://localhost:${PORT}`);
    console.log(`🧪 Pruebas interactivas en http://localhost:${PORT}/test`);
    console.log(`🔑 API Key para pruebas: demo-api-key-123`);
    console.log('\n💡 Ejemplo de uso:');
    console.log(`curl -H "X-API-Key: demo-api-key-123" http://localhost:${PORT}/api/health`);
  });
}

// Manejo de cierre graceful
process.on('SIGINT', async () => {
  console.log('\n🔌 Cerrando servidor y conexiones...');
  if (mainframeClient) {
    await mainframeClient.disconnect();
  }
  process.exit(0);
});

// Exportar para testing
export { app, startServer };

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  startServer().catch(console.error);
}