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
    downloadReadBtn: document.getElementById('downloadReadBtn'),
    copyDatasetBtn: document.getElementById('copyDatasetBtn'),
    
    // Descargar Dataset
    downloadDatasetName: document.getElementById('downloadDatasetName'),
    downloadDatasetBtn: document.getElementById('downloadDatasetBtn'),
    downloadDatasetResult: document.getElementById('downloadDatasetResult'),
    
    // Ejecutar Dataset
    executeDatasetName: document.getElementById('executeDatasetName'),
    executeDatasetBtn: document.getElementById('executeDatasetBtn'),
    executeDatasetResult: document.getElementById('executeDatasetResult'),
    executeJobInfo: document.getElementById('executeJobInfo'),
    executeJobId: document.getElementById('executeJobId'),
    copyExecuteJobBtn: document.getElementById('copyExecuteJobBtn'),
    
    // JCL Personalizado
    customJcl: document.getElementById('customJcl'),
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
    // Show toast for non-info messages
    if (type === 'error' || type === 'success') {
        showToast(message, type);
    }
}

// Toast notifications
function showToast(message, type = 'info', timeout = 3500) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(6px)'; }, timeout - 400);
    setTimeout(() => container.removeChild(toast), timeout);
}

// Simple confirm modal helper
function confirmAction(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById('confirmModal');
        const msg = document.getElementById('confirmMessage');
        const ok = document.getElementById('confirmOk');
        const cancel = document.getElementById('confirmCancel');
        msg.textContent = message || '¿Estás seguro?';
        modal.classList.remove('hidden');

        const cleanup = (result) => {
            modal.classList.add('hidden');
            ok.removeEventListener('click', onOk);
            cancel.removeEventListener('click', onCancel);
            resolve(result);
        };

        const onOk = () => cleanup(true);
        const onCancel = () => cleanup(false);
        ok.addEventListener('click', onOk);
        cancel.addEventListener('click', onCancel);
    });
}

function displayResult(elementId, content, type = 'info') {
    const element = document.getElementById(elementId);
    if (!element) return;

    // If there is an inner container for content, update it instead of replacing the whole area
    const inner = element.querySelector('.result-content');
    if (inner) {
        inner.textContent = content;
    } else {
        element.textContent = content;
    }
    // apply type class to the area
    element.className = `result-area ${type}`;
}

function displayError(elementId, error) {
    displayResult(elementId, `Error: ${error}`, 'error');
    logMessage(`Error: ${error}`, 'error');
}

function displaySuccess(elementId, message, jobId = null) {
    displayResult(elementId, message, 'success');
    
    if (jobId) {
        // Extraer solo los dígitos del Job ID (ej. JOB45508 -> 45508)
        const jobNumber = String(jobId).replace(/\D/g, '');
        
        // Mostrar Job ID según el tipo de operación
        if (elementId === 'executeDatasetResult') {
            elements.executeJobId.textContent = jobNumber;
            elements.executeJobInfo.style.display = 'flex';
        } else if (elementId === 'submitJclResult') {
            elements.customJobId.textContent = jobNumber;
            elements.customJobInfo.style.display = 'flex';
        }
        
        logMessage(`Operación completada - Job ID: ${jobNumber}`, 'success');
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
    // Mostrar botones de copiar y descargar en la UI (alineados en header)
    elements.copyDatasetBtn.style.display = 'inline-flex';
    elements.downloadReadBtn.style.display = 'inline-flex';
        logMessage(`Dataset leído exitosamente: ${datasetName}`, 'success');
    } catch (error) {
        displayError('readDatasetResult', error.message);
    elements.copyDatasetBtn.style.display = 'none';
    elements.downloadReadBtn.style.display = 'none';
    }
}

async function downloadDataset() {
    const datasetName = elements.downloadDatasetName.value.trim();
    if (!datasetName) {
        displayError('downloadDatasetResult', 'Por favor ingresa el nombre del dataset');
        return;
    }

    try {
        logMessage(`Iniciando descarga del dataset: ${datasetName}`, 'info');
        // Llamada POST al servidor para que descargue y guarde el dataset en la carpeta 'downloads'
        const result = await apiCall('/download-dataset', { datasetName });

        if (result && result.filePath) {
            displaySuccess('downloadDatasetResult', `Dataset descargado en el servidor: ${result.filePath}`);
            logMessage(`Dataset ${datasetName} descargado en ${result.filePath}`, 'success');
        } else {
            displaySuccess('downloadDatasetResult', `Operación completada para ${datasetName}`);
            logMessage(`Operación de descarga completada para ${datasetName}`, 'success');
        }
    } catch (error) {
        displayError('downloadDatasetResult', error.message);
    }
}

async function executeDataset() {
    const datasetName = elements.executeDatasetName.value.trim();
    if (!datasetName) {
        displayError('executeDatasetResult', 'Por favor ingresa el nombre del dataset');
        return;
    }

    try {
        logMessage(`Ejecutando dataset: ${datasetName}`, 'info');
        const result = await apiCall('/execute-dataset', {
            method: 'POST',
            body: JSON.stringify({ datasetName })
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
    if (!jclContent) {
        displayError('submitJclResult', 'Por favor ingresa el código JCL');
        return;
    }

    try {
        logMessage(`Enviando JCL personalizado`, 'info');
        const result = await apiCall('/submit-jcl', {
            method: 'POST',
            body: JSON.stringify({ jclContent })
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
            const content = getReadResultContent();
            copyToClipboard(content, elements.copyDatasetBtn);
    });

    // Descargar contenido leído como .txt
    elements.downloadReadBtn.addEventListener('click', () => {
        try {
            const content = getReadResultContent();
            const datasetName = elements.readDatasetName.value.trim() || 'dataset';
            // Preserve letters, numbers, dot, parentheses, underscore, dash
            const safeName = datasetName.replace(/[^a-z0-9.()_\-]/gi, '_');
            const filename = `${safeName}.txt`;

            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);

            // Only log success; do NOT change the content area
            logMessage(`Descarga iniciada (lectura): ${filename}`, 'success');
        } catch (err) {
            displayError('readDatasetResult', 'Error preparando descarga');
            logMessage('Error al preparar descarga: ' + err.message, 'error');
        }
    });

// Helper: return the displayed read result content normalized
function getReadResultContent() {
    const area = document.getElementById('readDatasetResult');
    if (!area) return '';
    const inner = area.querySelector('.result-content');
    let text = inner ? inner.textContent : area.textContent || '';
    // Normalize: remove leading/trailing blank lines, but preserve internal indentation
    // Split into lines, remove leading/trailing empty lines
    const lines = text.split(/\r?\n/);
    // Trim leading empty lines
    while (lines.length && lines[0].trim() === '') lines.shift();
    // Trim trailing empty lines
    while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
    return lines.join('\n');
}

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
    
    // Copiar Job ID de ejecución (solo número)
    elements.copyExecuteJobBtn.addEventListener('click', () => {
        const jobIdText = elements.executeJobId.textContent || '';
        const digits = jobIdText.replace(/\D/g, '');
        copyToClipboard(digits, elements.copyExecuteJobBtn);
    });

    // JCL Personalizado
    elements.submitJclBtn.addEventListener('click', submitCustomJcl);

    // Copiar Job ID personalizado (solo número)
    elements.copyCustomJobBtn.addEventListener('click', () => {
        const jobIdText = elements.customJobId.textContent || '';
        const digits = jobIdText.replace(/\D/g, '');
        copyToClipboard(digits, elements.copyCustomJobBtn);
    });

    // Auto-resize textarea(s)
    const autoTextareas = document.querySelectorAll('textarea.auto-resize');
    autoTextareas.forEach(t => {
        const resize = () => {
            t.style.height = 'auto';
            t.style.height = Math.min(t.scrollHeight, 800) + 'px';
        };
        t.addEventListener('input', resize);
        // initial
        setTimeout(resize, 0);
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