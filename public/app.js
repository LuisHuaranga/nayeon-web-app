// Configuración de la API
const API_BASE = '/api';

// Referencias DOM
const elements = {
    // Conexión
    statusIndicator: document.getElementById('statusIndicator'),
    statusText: document.getElementById('statusText'),
    testConnectionBtn: document.getElementById('testConnectionBtn'),
    
    // Leer Dataset
    readDatasetName: document.getElementById('readDatasetName'),
    readDatasetBtn: document.getElementById('readDatasetBtn'),
    readDatasetResult: document.getElementById('readDatasetResult'),
    copyDatasetBtn: document.getElementById('copyDatasetBtn'),
    
    // Descargar Dataset
    downloadDatasetName: document.getElementById('downloadDatasetName'),
    downloadDatasetBtn: document.getElementById('downloadDatasetBtn'),
    downloadDatasetResult: document.getElementById('downloadDatasetResult'),
    
    // Ejecutar Dataset
    executeDatasetName: document.getElementById('executeDatasetName'),
    executeJobName: document.getElementById('executeJobName'),
    executeDatasetBtn: document.getElementById('executeDatasetBtn'),
    executeDatasetResult: document.getElementById('executeDatasetResult'),
    executeJobInfo: document.getElementById('executeJobInfo'),
    executeJobId: document.getElementById('executeJobId'),
    copyExecuteJobBtn: document.getElementById('copyExecuteJobBtn'),
    
    // JCL Personalizado
    customJcl: document.getElementById('customJcl'),
    customJobName: document.getElementById('customJobName'),
    submitJclBtn: document.getElementById('submitJclBtn'),
    submitJclResult: document.getElementById('submitJclResult'),
    customJobInfo: document.getElementById('customJobInfo'),
    customJobId: document.getElementById('customJobId'),
    copyCustomJobBtn: document.getElementById('copyCustomJobBtn'),
    
    // Log
    logArea: document.getElementById('logArea'),
    clearLogBtn: document.getElementById('clearLogBtn'),
    
    // Loading
    loadingOverlay: document.getElementById('loadingOverlay'),
    
    // Operation Tabs
    operationTabBtns: document.querySelectorAll('.operation-tab-btn'),
    operationPanels: document.querySelectorAll('.operation-panel')
};

// Estado de la aplicación
let isConnected = false;

// Utilidades
function showLoading() {
    elements.loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
    elements.loadingOverlay.classList.add('hidden');
}

function updateConnectionStatus(connected) {
    isConnected = connected;
    elements.statusText.textContent = connected ? 'Conectado' : 'Desconectado';
    elements.statusIndicator.classList.toggle('connected', connected);
    elements.testConnectionBtn.innerHTML = connected 
        ? '<i class="fas fa-check"></i> Conectado'
        : '<i class="fas fa-plug"></i> Conectar';
    
    logMessage(connected ? 'Conexión establecida exitosamente' : 'Conexión perdida', connected ? 'success' : 'warning');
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

function displayResult(elementId, content, type = 'info') {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = content;
        element.className = `result-area ${type}`;
    }
}

function displayError(elementId, error) {
    displayResult(elementId, `Error: ${error}`, 'error');
    logMessage(`Error: ${error}`, 'error');
}

function displaySuccess(elementId, message, jobId = null) {
    displayResult(elementId, message, 'success');
    
    if (jobId) {
        // Extraer solo el número del Job ID
        const jobNumber = jobId.replace(/^JOB/, '');
        
        // Mostrar Job ID según el tipo de operación
        if (elementId === 'executeDatasetResult') {
            elements.executeJobId.textContent = jobNumber;
            elements.executeJobInfo.style.display = 'flex';
        } else if (elementId === 'submitJclResult') {
            elements.customJobId.textContent = jobNumber;
            elements.customJobInfo.style.display = 'flex';
        }
        
        logMessage(`Operación completada - Job ID: ${jobId}`, 'success');
    } else {
        logMessage('Operación completada exitosamente', 'success');
    }
}

// Función para copiar al portapapeles
async function copyToClipboard(text, buttonElement) {
    try {
        await navigator.clipboard.writeText(text);
        
        // Feedback visual
        const originalHTML = buttonElement.innerHTML;
        buttonElement.innerHTML = '<i class="fas fa-check"></i>';
        buttonElement.style.background = 'var(--green-primary)';
        
        setTimeout(() => {
            buttonElement.innerHTML = originalHTML;
            buttonElement.style.background = '';
        }, 1000);
        
        logMessage(`Copiado al portapapeles: ${text}`, 'info');
    } catch (error) {
        logMessage('Error al copiar al portapapeles', 'error');
    }
}

// Función para manejar llamadas a la API
async function apiCall(endpoint, options = {}) {
    try {
        showLoading();
        const response = await fetch(`${API_BASE}${endpoint}`, {
            headers: {
                'Content-Type': 'application/json',
            },
            ...options
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || `HTTP ${response.status}`);
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    } finally {
        hideLoading();
    }
}

// Funcionalidades principales
async function testConnection() {
    try {
        logMessage('Probando conexión al mainframe...', 'info');
        const result = await apiCall('/test-connection', { method: 'POST' });
        updateConnectionStatus(true);
        return result;
    } catch (error) {
        updateConnectionStatus(false);
        throw error;
    }
}

async function readDataset() {
    const datasetName = elements.readDatasetName.value.trim();
    if (!datasetName) {
        displayError('readDatasetResult', 'Por favor ingresa el nombre del dataset');
        return;
    }

    try {
        logMessage(`Leyendo dataset: ${datasetName}`, 'info');
        const result = await apiCall('/read-dataset', {
            method: 'POST',
            body: JSON.stringify({ datasetName })
        });
        
        displaySuccess('readDatasetResult', result.content);
        elements.copyDatasetBtn.style.display = 'block';
        logMessage(`Dataset leído exitosamente: ${datasetName}`, 'success');
    } catch (error) {
        displayError('readDatasetResult', error.message);
        elements.copyDatasetBtn.style.display = 'none';
    }
}

async function downloadDataset() {
    const datasetName = elements.downloadDatasetName.value.trim();
    if (!datasetName) {
        displayError('downloadDatasetResult', 'Por favor ingresa el nombre del dataset');
        return;
    }

    try {
        logMessage(`Descargando dataset: ${datasetName}`, 'info');
        const result = await apiCall('/download-dataset', {
            method: 'POST',
            body: JSON.stringify({ datasetName })
        });
        
        displaySuccess('downloadDatasetResult', `Dataset descargado:\n${result.filename}\nUbicación: ${result.filepath}`);
        logMessage(`Dataset descargado: ${result.filename}`, 'success');
    } catch (error) {
        displayError('downloadDatasetResult', error.message);
    }
}

async function executeDataset() {
    const datasetName = elements.executeDatasetName.value.trim();
    const jobName = elements.executeJobName.value.trim() || undefined;
    
    if (!datasetName) {
        displayError('executeDatasetResult', 'Por favor ingresa el nombre del dataset');
        return;
    }

    try {
        logMessage(`Ejecutando dataset: ${datasetName}${jobName ? ` con job: ${jobName}` : ''}`, 'info');
        const result = await apiCall('/execute-dataset', {
            method: 'POST',
            body: JSON.stringify({ datasetName, jobName })
        });
        
        const message = `JCL ejecutado exitosamente.\n\nOutput:\n${result.output || 'Sin output disponible'}`;
        displaySuccess('executeDatasetResult', message, result.jobId);
        
        logMessage(`JCL ejecutado - Dataset: ${datasetName}${result.jobId ? ` - Job ID: ${result.jobId}` : ''}`, 'success');
    } catch (error) {
        displayError('executeDatasetResult', error.message);
        elements.executeJobInfo.style.display = 'none';
    }
}

async function submitCustomJcl() {
    const jclContent = elements.customJcl.value.trim();
    const jobName = elements.customJobName.value.trim() || undefined;
    
    if (!jclContent) {
        displayError('submitJclResult', 'Por favor ingresa el código JCL');
        return;
    }

    try {
        logMessage(`Enviando JCL personalizado${jobName ? ` con job: ${jobName}` : ''}`, 'info');
        const result = await apiCall('/submit-jcl', {
            method: 'POST',
            body: JSON.stringify({ jclContent, jobName })
        });
        
        const message = `JCL enviado exitosamente.\n\nOutput:\n${result.output || 'Sin output disponible'}`;
        displaySuccess('submitJclResult', message, result.jobId);
        
        logMessage(`JCL personalizado enviado${result.jobId ? ` - Job ID: ${result.jobId}` : ''}`, 'success');
    } catch (error) {
        displayError('submitJclResult', error.message);
        elements.customJobInfo.style.display = 'none';
    }
}

function clearLog() {
    elements.logArea.innerHTML = `
        <div class="log-entry info">
            <span class="timestamp">[Inicio]</span>
            <span class="message">Sistema iniciado - Listo para operaciones</span>
        </div>
    `;
    logMessage('Log limpiado', 'info');
}

// Sistema de tabs para operaciones
function initializeOperationTabs() {
    elements.operationTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetOperation = btn.dataset.operation;
            
            // Desactivar todos los tabs
            elements.operationTabBtns.forEach(b => b.classList.remove('active'));
            elements.operationPanels.forEach(p => p.classList.remove('active'));
            
            // Activar tab seleccionado
            btn.classList.add('active');
            document.getElementById(`${targetOperation}-operation`).classList.add('active');
        });
    });
}

// Event Listeners
function initializeEventListeners() {
    // Conexión
    elements.testConnectionBtn.addEventListener('click', async () => {
        try {
            await testConnection();
        } catch (error) {
            // Error ya manejado en testConnection
        }
    });

    // Leer Dataset
    elements.readDatasetBtn.addEventListener('click', readDataset);
    elements.readDatasetName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') readDataset();
    });
    
    // Copiar Dataset
    elements.copyDatasetBtn.addEventListener('click', () => {
        const content = elements.readDatasetResult.textContent;
        copyToClipboard(content, elements.copyDatasetBtn);
    });

    // Descargar Dataset
    elements.downloadDatasetBtn.addEventListener('click', downloadDataset);
    elements.downloadDatasetName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') downloadDataset();
    });

    // Ejecutar Dataset
    elements.executeDatasetBtn.addEventListener('click', executeDataset);
    elements.executeDatasetName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') executeDataset();
    });
    elements.executeJobName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') executeDataset();
    });
    
    // Copiar Job ID de ejecución
    elements.copyExecuteJobBtn.addEventListener('click', () => {
        const jobId = elements.executeJobId.textContent;
        copyToClipboard(`JOB${jobId}`, elements.copyExecuteJobBtn);
    });

    // JCL Personalizado
    elements.submitJclBtn.addEventListener('click', submitCustomJcl);
    elements.customJobName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') submitCustomJcl();
    });
    
    // Copiar Job ID personalizado
    elements.copyCustomJobBtn.addEventListener('click', () => {
        const jobId = elements.customJobId.textContent;
        copyToClipboard(`JOB${jobId}`, elements.copyCustomJobBtn);
    });

    // Log
    elements.clearLogBtn.addEventListener('click', clearLog);

    // Atajos de teclado
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey) {
            switch(e.key) {
                case '1':
                    e.preventDefault();
                    document.querySelector('[data-operation="read"]').click();
                    setTimeout(() => elements.readDatasetName.focus(), 100);
                    break;
                case '2':
                    e.preventDefault();
                    document.querySelector('[data-operation="download"]').click();
                    setTimeout(() => elements.downloadDatasetName.focus(), 100);
                    break;
                case '3':
                    e.preventDefault();
                    document.querySelector('[data-operation="execute"]').click();
                    setTimeout(() => elements.executeDatasetName.focus(), 100);
                    break;
                case '4':
                    e.preventDefault();
                    document.querySelector('[data-operation="custom"]').click();
                    setTimeout(() => elements.customJcl.focus(), 100);
                    break;
                case '5':
                    e.preventDefault();
                    document.querySelector('[data-operation="logs"]').click();
                    break;
            }
        }
    });
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initializeOperationTabs();
    initializeEventListeners();
    updateConnectionStatus(false);
    logMessage('Aplicación inicializada - Mainframe Web Client v2.3.0', 'info');
    
    // Auto-test de conexión al cargar
    setTimeout(() => {
        testConnection().catch(() => {
            // Silenciar error de conexión inicial
        });
    }, 1000);
});

// Manejo de errores globales
window.addEventListener('error', (e) => {
    logMessage(`Error global: ${e.message}`, 'error');
    console.error('Global error:', e.error);
});

window.addEventListener('unhandledrejection', (e) => {
    logMessage(`Promise rechazada: ${e.reason}`, 'error');
    console.error('Unhandled promise rejection:', e.reason);
});