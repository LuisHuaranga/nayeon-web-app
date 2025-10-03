import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { MainframeClient } from 'las-mainframe-client';

// Configuración ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cargar variables de entorno
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Cliente del mainframe (singleton)
let mainframeClient = null;

// Función para obtener cliente
async function getMainframeClient() {
  if (!mainframeClient) {
    mainframeClient = new MainframeClient();
  }
  return mainframeClient;
}

// Middleware para manejo de errores del mainframe
function handleMainframeError(error, res) {
  console.error('Error del mainframe:', error.message);
  res.status(500).json({
    success: false,
    error: error.message,
    timestamp: new Date().toISOString()
  });
}

// RUTAS API

// 1. Probar conexión al mainframe
app.post('/api/test-connection', async (req, res) => {
  try {
    const client = await getMainframeClient();
    await client.connect();
    
    res.json({
      success: true,
      message: 'Conexión al mainframe exitosa',
      host: client.host,
      user: client.user,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleMainframeError(error, res);
  }
});

// 2. Descargar dataset
app.post('/api/download-dataset', async (req, res) => {
  try {
    const { datasetName } = req.body;
    
    if (!datasetName) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere el nombre del dataset'
      });
    }

    const client = await getMainframeClient();
    const filePath = await client.downloadDataset(datasetName);
    
    res.json({
      success: true,
      message: `Dataset ${datasetName} descargado exitosamente`,
      filePath: filePath,
      dataset: datasetName,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleMainframeError(error, res);
  }
});

// 3. Leer contenido de un dataset
app.post('/api/read-dataset', async (req, res) => {
  try {
    const { datasetName } = req.body;
    
    if (!datasetName) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere el nombre del dataset'
      });
    }

    const client = await getMainframeClient();
    const content = await client.readDataset(datasetName);
    
    res.json({
      success: true,
      message: `Dataset ${datasetName} leído exitosamente`,
      content: content,
      length: content.length,
      dataset: datasetName,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleMainframeError(error, res);
  }
});

// 4. Ejecutar dataset como JCL
app.post('/api/execute-dataset', async (req, res) => {
  try {
    const { datasetName, jobName } = req.body;
    
    if (!datasetName) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere el nombre del dataset'
      });
    }

    const client = await getMainframeClient();
    const result = await client.executeDataset(datasetName, jobName);
    
    res.json({
      success: true,
      message: `Dataset ${datasetName} ejecutado como JCL`,
      jobName: result.jobName,
      jobId: result.jobId,
      dataset: datasetName,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleMainframeError(error, res);
  }
});

// 5. Enviar JCL personalizado
app.post('/api/submit-jcl', async (req, res) => {
  try {
    const { jclContent, jobName } = req.body;
    
    if (!jclContent) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere el contenido JCL'
      });
    }

    const client = await getMainframeClient();
    const result = await client.submitJob(jclContent, jobName || 'WEBJOB');
    
    res.json({
      success: true,
      message: 'JCL enviado exitosamente',
      jobName: result.jobName,
      jobId: result.jobId,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    handleMainframeError(error, res);
  }
});

// 6. Obtener estado del servidor
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    status: 'running',
    mainframeConnected: mainframeClient?.connected || false,
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Ruta principal - servir la aplicación web
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error del servidor:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor iniciado en http://localhost:${PORT}`);
  console.log(`📡 API disponible en http://localhost:${PORT}/api/`);
  console.log(`🖥️  Interfaz web en http://localhost:${PORT}/`);
  
  // Verificar configuración del mainframe
  if (!process.env.MAINFRAME_HOST || !process.env.MAINFRAME_USER || !process.env.MAINFRAME_PASSWORD) {
    console.warn('⚠️  ADVERTENCIA: Variables de entorno del mainframe no configuradas');
    console.log('   Configura MAINFRAME_HOST, MAINFRAME_USER y MAINFRAME_PASSWORD');
  }
});

// Manejo de cierre graceful
process.on('SIGINT', async () => {
  console.log('\n🔌 Cerrando servidor...');
  if (mainframeClient) {
    await mainframeClient.disconnect();
  }
  process.exit(0);
});


// (La descarga por POST ya está implementada más arriba y guarda archivos en la carpeta 'downloads')