// Configuración de la API
const API_BASE = '/api';

// Referencias DOM
const elements = {
    // Conexión
    connectionStatus: document.getElementById('connectionStatus'),
    statusText: document.getElementById('statusText'),
    testConnectionBtn: document.getElementById('testConnectionBtn'),
    
    // Leer Dataset
    readDatasetName: document.getElementById('readDatasetName'),
    readDatasetBtn: document.getElementById('readDatasetBtn'),
    readDatasetResult: document.getElementById('readDatasetResult'),
    
    // Descargar Dataset
    downloadDatasetName: document.getElementById('downloadDatasetName'),
    downloadDatasetBtn: document.getElementById('downloadDatasetBtn'),
    downloadDatasetResult: document.getElementById('downloadDatasetResult'),
    
    // Ejecutar Dataset
    executeDatasetName: document.getElementById('executeDatasetName'),
    executeJobName: document.getElementById('executeJobName'),
    executeDatasetBtn: document.getElementById('executeDatasetBtn'),
    executeDatasetResult: document.getElementById('executeDatasetResult'),
    
    // JCL Personalizado
    customJcl: document.getElementById('customJcl'),
    customJobName: document.getElementById('customJobName'),
    submitJclBtn: document.getElementById('submitJclBtn'),
    submitJclResult: document.getElementById('submitJclResult'),
    
    // Log
    logArea: document.getElementById('logArea'),
    clearLogBtn: document.getElementById('clearLogBtn'),
    
    // Loading
    loadingOverlay: document.getElementById('loadingOverlay')
};

// Estado de la aplicación
let isConnected = false;

// Utilidades
function showLoading() {
    elements.loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    elements.loadingOverlay.style.display = 'none';
}

function logMessage(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;
    logEntry.innerHTML = `
        <span class="timestamp">[${timestamp}]</span>
        <span class="message">${message}</span>
    `;
    elements.logArea.appendChild(logEntry);
    elements.logArea.scrollTop = elements.logArea.scrollHeight;
}

function showResult(element, content, type = 'info') {
    element.innerHTML = content;
    element.className = `result-area has-content`;
    
    if (type === 'error') {
        element.className = `result-area has-error`;
    }
}

function updateConnectionStatus(connected) {
    isConnected = connected;
    elements.statusText.textContent = connected ? 'Conectado' : 'Desconectado';
    elements.statusText.className = connected ? 'status-connected' : 'status-disconnected';
}

// API Calls
async function apiCall(endpoint, data = null) {
    try {
        const options = {
            method: data ? 'POST' : 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (data) {
            options.body = JSON.stringify(data);
        }
        
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || 'Error en la petición');
        }
        
        return result;
    } catch (error) {
        throw new Error(error.message || 'Error de conexión');
    }
}

// Event Handlers
async function testConnection() {
    try {
        showLoading();
        logMessage('Probando conexión al mainframe...', 'info');
        
        const result = await apiCall('/test-connection', {});
        
        updateConnectionStatus(true);
        logMessage(`✅ ${result.message} (${result.host})`, 'success');
        
        showResult(elements.testConnectionBtn.parentElement, `
            <div class="result-success">
                <strong>✅ Conexión Exitosa</strong><br>
                Host: ${result.host}<br>
                Usuario: ${result.user}<br>
                Hora: ${new Date(result.timestamp).toLocaleString()}
            </div>
        `, 'success');
        
    } catch (error) {
        updateConnectionStatus(false);
        logMessage(`❌ Error de conexión: ${error.message}`, 'error');
        
        showResult(elements.testConnectionBtn.parentElement, `
            <div class="result-error">
                <strong>❌ Error de Conexión</strong><br>
                ${error.message}
            </div>
        `, 'error');
    } finally {
        hideLoading();
    }
}

async function readDataset() {
    const datasetName = elements.readDatasetName.value.trim();
    
    if (!datasetName) {
        showResult(elements.readDatasetResult, `
            <div class="result-error">Por favor ingresa el nombre del dataset</div>
        `, 'error');
        return;
    }
    
    try {
        showLoading();
        logMessage(`Leyendo dataset: ${datasetName}`, 'info');
        
        const result = await apiCall('/read-dataset', { datasetName });
        
        logMessage(`✅ Dataset ${datasetName} leído exitosamente (${result.length} caracteres)`, 'success');
        
        showResult(elements.readDatasetResult, `
            <div class="result-success">
                <strong>✅ Dataset Leído Exitosamente</strong><br>
                Dataset: ${result.dataset}<br>
                Tamaño: ${result.length} caracteres<br>
                Hora: ${new Date(result.timestamp).toLocaleString()}
            </div>
            <div class="content-display">${result.content}</div>
        `, 'success');
        
    } catch (error) {
        logMessage(`❌ Error leyendo dataset ${datasetName}: ${error.message}`, 'error');
        
        showResult(elements.readDatasetResult, `
            <div class="result-error">
                <strong>❌ Error Leyendo Dataset</strong><br>
                ${error.message}
            </div>
        `, 'error');
    } finally {
        hideLoading();
    }
}

async function downloadDataset() {
    const datasetName = elements.downloadDatasetName.value.trim();
    
    if (!datasetName) {
        showResult(elements.downloadDatasetResult, `
            <div class="result-error">Por favor ingresa el nombre del dataset</div>
        `, 'error');
        return;
    }
    
    try {
        showLoading();
        logMessage(`Descargando dataset: ${datasetName}`, 'info');
        
        const result = await apiCall('/download-dataset', { datasetName });
        
        logMessage(`✅ Dataset ${datasetName} descargado en ${result.filePath}`, 'success');
        
        showResult(elements.downloadDatasetResult, `
            <div class="result-success">
                <strong>✅ Dataset Descargado Exitosamente</strong><br>
                Dataset: ${result.dataset}<br>
                Archivo: ${result.filePath}<br>
                Hora: ${new Date(result.timestamp).toLocaleString()}
            </div>
        `, 'success');
        
    } catch (error) {
        logMessage(`❌ Error descargando dataset ${datasetName}: ${error.message}`, 'error');
        
        showResult(elements.downloadDatasetResult, `
            <div class="result-error">
                <strong>❌ Error Descargando Dataset</strong><br>
                ${error.message}
            </div>
        `, 'error');
    } finally {
        hideLoading();
    }
}

async function executeDataset() {
    const datasetName = elements.executeDatasetName.value.trim();
    const jobName = elements.executeJobName.value.trim();
    
    if (!datasetName) {
        showResult(elements.executeDatasetResult, `
            <div class="result-error">Por favor ingresa el nombre del dataset</div>
        `, 'error');
        return;
    }
    
    try {
        showLoading();
        logMessage(`Ejecutando dataset como JCL: ${datasetName}`, 'info');
        
        const result = await apiCall('/execute-dataset', { datasetName, jobName });
        
        const jobIdText = result.jobId ? ` (ID: ${result.jobId})` : '';
        logMessage(`✅ Dataset ${datasetName} ejecutado como job ${result.jobName}${jobIdText}`, 'success');
        
        showResult(elements.executeDatasetResult, `
            <div class="result-success">
                <strong>✅ Dataset Ejecutado como JCL</strong><br>
                Dataset: ${result.dataset}<br>
                Job Name: ${result.jobName}<br>
                ${result.jobId ? `Job ID: <span class="job-id">${result.jobId}</span><br>` : ''}
                Hora: ${new Date(result.timestamp).toLocaleString()}
            </div>
        `, 'success');
        
    } catch (error) {
        logMessage(`❌ Error ejecutando dataset ${datasetName}: ${error.message}`, 'error');
        
        showResult(elements.executeDatasetResult, `
            <div class="result-error">
                <strong>❌ Error Ejecutando Dataset</strong><br>
                ${error.message}
            </div>
        `, 'error');
    } finally {
        hideLoading();
    }
}

async function submitCustomJcl() {
    const jclContent = elements.customJcl.value.trim();
    const jobName = elements.customJobName.value.trim() || 'WEBJOB';
    
    if (!jclContent) {
        showResult(elements.submitJclResult, `
            <div class="result-error">Por favor ingresa el código JCL</div>
        `, 'error');
        return;
    }
    
    try {
        showLoading();
        logMessage(`Enviando JCL personalizado: ${jobName}`, 'info');
        
        const result = await apiCall('/submit-jcl', { jclContent, jobName });
        
        const jobIdText = result.jobId ? ` (ID: ${result.jobId})` : '';
        logMessage(`✅ JCL enviado exitosamente como job ${result.jobName}${jobIdText}`, 'success');
        
        showResult(elements.submitJclResult, `
            <div class="result-success">
                <strong>✅ JCL Enviado Exitosamente</strong><br>
                Job Name: ${result.jobName}<br>
                ${result.jobId ? `Job ID: <span class="job-id">${result.jobId}</span><br>` : ''}
                Hora: ${new Date(result.timestamp).toLocaleString()}
            </div>
            <div class="content-display">${jclContent}</div>
        `, 'success');
        
    } catch (error) {
        logMessage(`❌ Error enviando JCL: ${error.message}`, 'error');
        
        showResult(elements.submitJclResult, `
            <div class="result-error">
                <strong>❌ Error Enviando JCL</strong><br>
                ${error.message}
            </div>
        `, 'error');
    } finally {
        hideLoading();
    }
}

function clearLog() {
    elements.logArea.innerHTML = `
        <div class="log-entry info">
            <span class="timestamp">[${new Date().toLocaleTimeString()}]</span>
            <span class="message">Log limpiado</span>
        </div>
    `;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Conexión
    elements.testConnectionBtn.addEventListener('click', testConnection);
    
    // Casos de uso
    elements.readDatasetBtn.addEventListener('click', readDataset);
    elements.downloadDatasetBtn.addEventListener('click', downloadDataset);
    elements.executeDatasetBtn.addEventListener('click', executeDataset);
    elements.submitJclBtn.addEventListener('click', submitCustomJcl);
    
    // Log
    elements.clearLogBtn.addEventListener('click', clearLog);
    
    // Enter key support
    elements.readDatasetName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') readDataset();
    });
    
    elements.downloadDatasetName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') downloadDataset();
    });
    
    // Verificar estado inicial del servidor
    apiCall('/status')
        .then(result => {
            logMessage(`🚀 Servidor conectado - Versión ${result.version}`, 'success');
            updateConnectionStatus(result.mainframeConnected);
        })
        .catch(error => {
            logMessage(`❌ Error conectando al servidor: ${error.message}`, 'error');
        });
    
    // Log inicial
    logMessage('Aplicación web iniciada correctamente', 'success');
    logMessage('💡 Usa los formularios arriba para interactuar con el mainframe', 'info');
});