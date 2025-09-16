# 📦 LAS Mainframe Client# LAS Mainframe Client# 📦 las-mainframe-client



Cliente simple y fácil de usar para interactuar con mainframes z/OS usando curl. Permite descargar datasets, ejecutar JCL y gestionar archivos del mainframe desde Node.js.



## 🚀 InstalaciónCliente simple para interactuar con mainframes z/OS usando curl. Permite descargar datasets, ejecutar JCL y gestionar archivos del mainframe desde Node.js.Cliente Node.js para gestionar datasets JCL de mainframe z/OS mediante curl. Este paquete te permite integrar funcionalidades de mainframe en cualquier proyecto Node.js.



```bash

npm install las-mainframe-client

```## 🚀 Instalación## ⚡ Instalación



## ⚙️ Configuración



Crea un archivo `.env` en la raíz de tu proyecto:```bash```bash



```envnpm install las-mainframe-clientnpm install las-mainframe-client

MAINFRAME_HOST=tu-mainframe.com

MAINFRAME_USER=tu-usuario``````

MAINFRAME_PASSWORD=tu-password

```



## 📖 Uso Básico## ⚙️ Configuración## 🚀 Uso Rápido



### Importar y conectar



```javascriptCrea un archivo `.env` en la raíz de tu proyecto:### Como CLI (línea de comandos)

import { MainframeClient } from 'las-mainframe-client';



// Crear cliente (usa variables de entorno automáticamente)

const client = new MainframeClient();```env```bash



// O pasar credenciales directamenteMAINFRAME_HOST=tu-mainframe.com# Instalar globalmente para usar desde cualquier lugar

const client = new MainframeClient({

  host: 'mi-mainframe.com',MAINFRAME_USER=tu-usuarionpm install -g las-mainframe-client

  user: 'usuario',

  password: 'password'MAINFRAME_PASSWORD=tu-password

});

```# Usar el CLI

// Conectar al mainframe

await client.connect();las test-connection

```

## 📖 Uso Básicolas download "E.LIB.PROC(CDCP075)"

### Descargar un dataset

las submit job.jcl

```javascript

// Descargar dataset a ./downloads/### Importar y conectarlas execute "X13924.AFIJAS(CREARFIL)" jcl

const filePath = await client.downloadDataset('E.LIB.PROC(CDCP075)');

console.log(`Dataset descargado en: ${filePath}`);```



// Descargar a ubicación específica```javascript

const filePath = await client.downloadDataset('MI.DATASET', './mi-carpeta/');

```import { MainframeClient } from 'las-mainframe-client';### Como librería en tu proyecto



### Leer contenido de un dataset



```javascriptconst client = new MainframeClient();```javascript

// Leer el contenido como texto

const content = await client.readDataset('X13924.AFIJAS(CREARFIL)');await client.connect();import { MainframeClient } from 'las-mainframe-client';

console.log(content);

``````



### Ejecutar JCLconst client = new MainframeClient({



```javascript### Descargar un dataset  host: process.env.MAINFRAME_HOST,

// Ejecutar un dataset como JCL

const result = await client.executeDataset('X13924.AFIJAS(CREARFIL)');  user: process.env.MAINFRAME_USER,

console.log(`Job enviado: ${result.jobName}`);

```javascript  password: process.env.MAINFRAME_PASSWORD

// O enviar JCL directamente

const jclContent = `//MYJOB JOB// Descargar dataset a la carpeta 'downloads'});

//STEP1 EXEC PGM=IEFBR14`;

const archivo = await client.downloadDataset('E.LIB.PROC(CDCP075)');

const result = await client.submitJob(jclContent, 'MYJOB');

```console.log(`Descargado: ${archivo}`);await client.connect();



### Cerrar conexión```const filePath = await client.downloadDataset('E.LIB.PROC(CDCP075)');



```javascriptawait client.disconnect();

await client.disconnect();

```### Leer contenido de un dataset```



## 🔧 Funciones Disponibles



| Función | Descripción | Ejemplo |```javascript## 🔧 Configuración

|---------|-------------|---------|

| `connect()` | Conectar al mainframe | `await client.connect()` |// Leer contenido directamente

| `downloadDataset(name, path?)` | Descargar dataset | `await client.downloadDataset('MI.DATASET')` |

| `readDataset(name)` | Leer contenido como texto | `await client.readDataset('MI.DATASET')` |const contenido = await client.readDataset('MI.DATASET(MIEMBRO)');### Variables de Entorno

| `submitJob(jcl, jobName?)` | Enviar JCL | `await client.submitJob(jclContent, 'MYJOB')` |

| `executeDataset(name, jobName?)` | Ejecutar dataset como JCL | `await client.executeDataset('MI.JCL')` |console.log(contenido);

| `disconnect()` | Cerrar conexión | `await client.disconnect()` |

```Crea un archivo `.env` en tu proyecto:

## 💡 Casos de Uso



### 1. Automatizar backups de datasets

### Ejecutar JCL```env

```javascript

import { MainframeClient } from 'las-mainframe-client';MAINFRAME_HOST=130.30.30.6



const client = new MainframeClient();```javascriptMAINFRAME_USER=TU_USUARIO

await client.connect();

// Ejecutar un dataset como job JCLMAINFRAME_PASSWORD=TU_PASSWORD

// Lista de datasets importantes

const datasets = [const resultado = await client.executeDataset('X13924.AFIJAS(CREARFIL)');```

  'PROD.DATA.MASTER',

  'PROD.CONFIG.PARAMS',console.log(`Job enviado: ${resultado.jobName}`);

  'PROD.JCL.LIBRARY'

];```### Usando configuración directa



// Descargar todos

for (const dataset of datasets) {

  await client.downloadDataset(dataset, './backups/');## 📋 Casos de Uso```javascript

  console.log(`✅ Backup creado para ${dataset}`);

}import { createQuickClient } from 'las-mainframe-client';



await client.disconnect();### 1. Automatización de descargas

```

const client = createQuickClient('130.30.30.6', 'usuario', 'password');

### 2. Ejecutar jobs programados

```javascript```

```javascript

import { MainframeClient } from 'las-mainframe-client';import { MainframeClient } from 'las-mainframe-client';



const client = new MainframeClient();## 📚 API Reference

await client.connect();

async function descargarDatasets() {

// Ejecutar job diario

const result = await client.executeDataset('DAILY.BATCH.JOB');  const client = new MainframeClient();### MainframeClient

console.log(`Job diario ejecutado: ${result.jobName}`);

  await client.connect();

await client.disconnect();

```  ```javascript



### 3. Monitorear y procesar datasets  const datasets = [import { MainframeClient } from 'las-mainframe-client';



```javascript    'E.LIB.PROC(CDCP075)',

import { MainframeClient } from 'las-mainframe-client';

    'USER.DATA(REPORT1)',// Constructor

const client = new MainframeClient();

await client.connect();    'USER.DATA(REPORT2)'const client = new MainframeClient(options);



// Leer configuración del mainframe  ];

const config = await client.readDataset('SYSTEM.CONFIG');

  // Métodos principales

// Procesar y aplicar cambios

if (config.includes('MAINTENANCE_MODE=ON')) {  for (const dataset of datasets) {await client.connect();                              // Conectar al mainframe

  console.log('Sistema en mantenimiento');

  // Ejecutar job de mantenimiento    await client.downloadDataset(dataset);await client.disconnect();                           // Desconectar

  await client.executeDataset('MAINT.CLEANUP.JOB');

}    console.log(`✅ Descargado: ${dataset}`);await client.testConnection();                       // Test de conexión



await client.disconnect();  }await client.downloadDataset(dataset, localPath);    // Descargar dataset

```

  await client.submitJob(jobPath);                     // Enviar job JCL

## ⚙️ Opciones de Configuración

  await client.disconnect();await client.executeDataset(dataset, action);        // Gestionar dataset JCL

```javascript

const client = new MainframeClient({}```

  host: 'mainframe.empresa.com',

  user: 'usuario',```

  password: 'password',

  timeout: 60,        // Timeout en segundos (default: 30)### Opciones del Constructor

  debug: true         // Mostrar logs detallados (default: false)

});### 2. Procesamiento automatizado de JCL

```

```javascript

## 🔍 Debugging

```javascriptconst client = new MainframeClient({

Para ver logs detallados, activa el modo debug:

async function ejecutarJobs() {  // Opción 1: Usar credenciales directas

```javascript

const client = new MainframeClient({ debug: true });  const client = new MainframeClient();  host: '130.30.30.6',

```

  await client.connect();  user: 'USUARIO',

## 📋 Requisitos

    password: 'PASSWORD',

- Node.js 16.0.0 o superior

- curl instalado en el sistema  // Ejecutar múltiples jobs  

- Acceso FTP al mainframe z/OS

  const jobs = ['JOB1.JCL', 'JOB2.JCL', 'JOB3.JCL'];  // Opción 2: Usar config y logger personalizados

## 🛠️ Ejemplos Completos

    config: new ConfigManager(),

Ver la carpeta `examples/` para ejemplos completos:

  for (const job of jobs) {  logger: new Logger(),

- `test-connection.js` - Probar conexión al mainframe

- `example.js` - Ejemplo completo de uso    try {  



## 📄 Licencia      const resultado = await client.executeDataset(job);  // Opciones adicionales



MIT - Ver archivo LICENSE para más detalles.      console.log(`✅ Job ${job} ejecutado: ${resultado.jobName}`);  timeout: 30000



## 🤝 Contribuir    } catch (error) {});



1. Fork el proyecto      console.error(`❌ Error en ${job}: ${error.message}`);```

2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)

3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)    }

4. Push a la rama (`git push origin feature/AmazingFeature`)

5. Abre un Pull Request  }### Funciones de Conveniencia



---  



**Nota**: Este cliente usa curl internamente para comunicarse con el mainframe via FTP. Asegúrate de que curl esté instalado y disponible en tu PATH.  await client.disconnect();```javascript

}import { createQuickClient, createClient } from 'las-mainframe-client';

```

// Cliente rápido con credenciales directas

### 3. Validación y análisis de contenidoconst quickClient = createQuickClient(host, user, password);



```javascript// Cliente con configuración avanzada

async function analizarDatasets() {const advancedClient = await createClient({

  const client = new MainframeClient();  configPath: './config/.env',

  await client.connect();  logPath: './logs/mainframe.log'

  });

  // Leer y analizar contenido```

  const contenido = await client.readDataset('USER.CONFIG(SETTINGS)');

  ## 🎯 Comandos CLI

  if (contenido.includes('ERROR')) {

    console.log('❌ Se encontraron errores en la configuración');| Comando | Descripción | Ejemplo |

  } else {|---------|-------------|---------|

    console.log('✅ Configuración válida');| `las test-connection` | Probar conexión | `las test-connection` |

  }| `las download <dataset>` | Descargar dataset | `las download "E.LIB.PROC(CDCP075)"` |

  | `las submit <archivo.jcl>` | Enviar job JCL | `las submit job.jcl` |

  await client.disconnect();| `las execute <dataset> [view\|jcl]` | Gestionar dataset | `las execute "DATASET" jcl` |

}

```## 📋 Ejemplos de Uso



## 🛠️ API Completa### Ejemplo 1: Uso Básico



### Constructor```javascript

import { MainframeClient } from 'las-mainframe-client';

```javascript

const client = new MainframeClient({async function ejemploBasico() {

  host: 'mainframe.com',     // opcional si está en .env  const client = new MainframeClient({

  user: 'usuario',           // opcional si está en .env    host: process.env.MAINFRAME_HOST,

  password: 'contraseña',    // opcional si está en .env    user: process.env.MAINFRAME_USER,

  timeout: 30,               // timeout en segundos (default: 30)    password: process.env.MAINFRAME_PASSWORD

  debug: false               // mostrar logs detallados (default: false)  });

});

```  try {

    await client.connect();

### Métodos    

    // Descargar dataset

| Método | Descripción | Ejemplo |    const filePath = await client.downloadDataset('E.LIB.PROC(CDCP075)');

|--------|-------------|---------|    console.log(`Dataset descargado: ${filePath}`);

| `connect()` | Conecta al mainframe | `await client.connect()` |    

| `downloadDataset(nombre, ruta?)` | Descarga un dataset | `await client.downloadDataset('MY.DATA')` |    // Ejecutar dataset como JCL

| `readDataset(nombre)` | Lee contenido de un dataset | `const texto = await client.readDataset('MY.DATA')` |    const result = await client.executeDataset('X13924.AFIJAS(CREARFIL)', 'jcl');

| `submitJob(jcl, nombre?)` | Envía JCL como job | `await client.submitJob(jclContent, 'MYJOB')` |    console.log(`Job enviado: ${result.jobId}`);

| `executeDataset(nombre, jobName?)` | Ejecuta dataset como JCL | `await client.executeDataset('MY.JCL')` |    

| `disconnect()` | Desconecta del mainframe | `await client.disconnect()` |    await client.disconnect();

  } catch (error) {

## 🔧 Configuración Avanzada    console.error('Error:', error.message);

  }

### Con credenciales directas}

```

```javascript

const client = new MainframeClient({### Ejemplo 2: Múltiples Operaciones

  host: 'mainframe.ejemplo.com',

  user: 'mi-usuario',```javascript

  password: 'mi-password',import { createQuickClient } from 'las-mainframe-client';

  debug: true

});async function procesarDatasets() {

```  const client = createQuickClient('130.30.30.6', 'USUARIO', 'PASSWORD');

  

### Con función de conveniencia  await client.connect();

  

```javascript  // Procesar múltiples datasets

import { createClient } from 'las-mainframe-client';  const datasets = ['DATASET1', 'DATASET2', 'DATASET3'];

  

const client = createClient('host', 'user', 'password', { debug: true });  for (const dataset of datasets) {

```    try {

      // Ver contenido

## 📁 Estructura de archivos      const content = await client.executeDataset(dataset, 'view');

      console.log(`Contenido de ${dataset}:`, content.output);

- **downloads/**: Datasets descargados      

- **temp/**: Archivos temporales para jobs      // Ejecutar como JCL si es necesario

- **.env**: Variables de entorno      if (content.output.includes('JOB')) {

        const result = await client.executeDataset(dataset, 'jcl');

## ⚠️ Requisitos        console.log(`Job ${dataset} enviado: ${result.jobId}`);

      }

- Node.js 16+    } catch (error) {

- curl instalado en el sistema      console.error(`Error procesando ${dataset}:`, error.message);

- Acceso FTP al mainframe z/OS    }

  }

## 🚨 Problemas Comunes  

  await client.disconnect();

### Error de conexión}

``````

❌ No se pudo conectar al mainframe

```### Ejemplo 3: Con Configuración Personalizada

**Solución**: Verifica las credenciales y que el mainframe sea accesible.

```javascript

### Dataset no encontradoimport { MainframeClient, ConfigManager, Logger } from 'las-mainframe-client';

```

❌ El dataset está vacío o no existeasync function ejemploAvanzado() {

```  // Logger personalizado

**Solución**: Verifica que el nombre del dataset sea correcto y que tengas permisos.  const logger = new Logger('./logs/mi-app.log');

  

### Timeout  // Configuración personalizada

```  const config = new ConfigManager('./config/.env');

❌ Error conectando: timeout  

```  const client = new MainframeClient({ config, logger });

**Solución**: Aumenta el timeout o verifica la conectividad de red.  

  // Test de conexión

## 📚 Ejemplos  const connected = await client.testConnection();

  if (!connected) {

Ejecuta los ejemplos incluidos:    throw new Error('No se pudo conectar');

  }

```bash  

# Probar conexión  await client.connect();

npm run test  // ... operaciones

  await client.disconnect();

# Ejemplo completo}

npm start```

```

## 🔍 Troubleshooting

## 📄 Licencia

### Error: "Credenciales no configuradas"

MIT```bash
# Asegúrate de tener las variables de entorno configuradas
echo $MAINFRAME_HOST
echo $MAINFRAME_USER
# No imprimas la password por seguridad
```

### Error: "curl.exe no encontrado"
```bash
# En Windows, asegúrate de que curl.exe esté en el PATH
where curl.exe

# O instala curl si no lo tienes
```

### Error de conexión al mainframe
```javascript
// Usar test de conexión para diagnosticar
const client = new MainframeClient({ host, user, password });
const connected = await client.testConnection();
console.log('Conexión:', connected ? 'OK' : 'FALLO');
```

## ⚙️ Requisitos

- Node.js >= 16.0.0
- curl.exe disponible en el sistema (Windows incluye curl por defecto)
- Credenciales válidas del mainframe z/OS

## 🤝 Compatibilidad

- ✅ Windows (curl.exe nativo)
- ✅ Linux (curl estándar)
- ✅ macOS (curl estándar)
- ✅ Compatible con proyectos existentes Node.js
- ✅ Compatible con TypeScript (tipos incluidos)

## 📄 Licencia

MIT

## 🛠️ Desarrollo

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/las-mainframe-client.git

# Instalar dependencias
npm install

# Ejecutar ejemplos
node examples/ejemplo-basico.js
```

## 🚀 ¿Por qué usar este paquete?

- **Simple**: API clara y fácil de usar
- **Eficiente**: Usa curl nativo, sin dependencias pesadas
- **Flexible**: CLI + Librería en un solo paquete
- **Real**: Probado en entornos de producción con mainframes z/OS
- **Mantenible**: Código limpio y bien documentado