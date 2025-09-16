import fs from 'fs/promises';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import dotenv from 'dotenv';

dotenv.config();
const execAsync = promisify(exec);

export class MainframeClient {
  constructor(options = {}) {
    this.host = options.host || process.env.MAINFRAME_HOST;
    this.user = options.user || process.env.MAINFRAME_USER;
    this.password = options.password || process.env.MAINFRAME_PASSWORD;
    this.timeout = options.timeout || 500;
    this.connected = false;
    this.debug = options.debug || false;
    
    if (!this.host || !this.user || !this.password) {
      throw new Error('Se requieren host, user y password. Usa variables de entorno o pásalos como opciones.');
    }
  }

  log(message, data = null) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${message}`);
    if (data && this.debug) {
      console.log(JSON.stringify(data, null, 2));
    }
  }

  async connect() {
    try {
      this.log('🔗 Conectando al mainframe...');
      // Usar el mismo formato que funciona en PowerShell
      const testCommand = `curl.exe --connect-timeout ${this.timeout} --disable-epsv -u "${this.user}:${this.password}" "ftp://${this.host}/"`;
      await execAsync(testCommand);
      this.connected = true;
      this.log(`✅ Conectado al mainframe ${this.host}`);
      return true;
    } catch (error) {
      this.log(`❌ Error conectando: ${error.message}`);
      throw new Error(`No se pudo conectar al mainframe: ${error.message}`);
    }
  }

  // Nuevo método para listar miembros de un PDS
  async listMembers(pdsName) {
    try {
      if (!this.connected) {
        await this.connect();
      }

      this.log(`📂 Listando miembros de PDS: ${pdsName}`);
      const listCommand = `curl --connect-timeout ${this.timeout} -u "${this.user}:${this.password}" "ftp://${this.host}/${pdsName}/" --list-only`;
      const result = await execAsync(listCommand);
      
      const members = result.stdout.split('\n').filter(line => line.trim());
      this.log(`✅ PDS ${pdsName} contiene ${members.length} miembros`);
      
      return members;
    } catch (error) {
      this.log(`❌ Error listando miembros de ${pdsName}: ${error.message}`);
      throw error;
    }
  }

  // Método mejorado para verificar si un dataset existe
  async datasetExists(datasetName) {
    try {
      if (!this.connected) {
        await this.connect();
      }

      this.log(`🔍 Verificando existencia de dataset: ${datasetName}`);
      
      // Si contiene paréntesis, es un miembro de PDS
      if (datasetName.includes('(') && datasetName.includes(')')) {
        const pdsName = datasetName.split('(')[0];
        const memberName = datasetName.split('(')[1].replace(')', '');
        
        // Verificar si el PDS existe y contiene el miembro
        try {
          const members = await this.listMembers(pdsName);
          const memberExists = members.some(member => member.toUpperCase() === memberName.toUpperCase());
          
          if (memberExists) {
            this.log(`✅ Miembro ${memberName} existe en PDS ${pdsName}`);
            return true;
          } else {
            this.log(`❌ Miembro ${memberName} no existe en PDS ${pdsName}`);
            this.log(`📋 Miembros disponibles: ${members.slice(0, 5).join(', ')}${members.length > 5 ? '...' : ''}`);
            return false;
          }
        } catch (error) {
          this.log(`❌ PDS ${pdsName} no existe o no es accesible`);
          return false;
        }
      } else {
        // Es un dataset secuencial
        try {
          const checkCommand = `curl --connect-timeout ${this.timeout} -u "${this.user}:${this.password}" -I "ftp://${this.host}/${datasetName}"`;
          await execAsync(checkCommand);
          this.log(`✅ Dataset ${datasetName} existe`);
          return true;
        } catch (error) {
          this.log(`❌ Dataset ${datasetName} no existe o no es accesible: ${error.message}`);
          return false;
        }
      }
    } catch (error) {
      this.log(`❌ Error verificando dataset ${datasetName}: ${error.message}`);
      return false;
    }
  }

  async downloadDataset(datasetName, localPath = null) {
    try {
      if (!this.connected) {
        await this.connect();
      }

      this.log(`📥 Descargando dataset: ${datasetName}`);
      const downloadDir = localPath || path.join(process.cwd(), 'downloads');
      await fs.mkdir(downloadDir, { recursive: true });
      
      // Mantener nombre original con solo reemplazos mínimos necesarios para el sistema de archivos
      let filename = datasetName;
      // Solo reemplazar caracteres que Windows no permite en nombres de archivo
      filename = filename.replace(/[<>:"|?*]/g, '_');
      // Agregar extensión
      filename = filename + '.txt';
      
      const fullPath = path.join(downloadDir, filename);

      // Formatear dataset como en PowerShell
      let formattedDataset = datasetName.trim();
      if (!formattedDataset.startsWith("'")) {
        formattedDataset = `'${formattedDataset}'`;
      }

      // URL con formato igual al PowerShell que funciona
      const ftpUrl = `ftp://${this.host}/${formattedDataset};type=A`;
      
      // Comando igual al PowerShell con --disable-epsv
      const downloadCommand = `curl.exe --connect-timeout ${this.timeout} --disable-epsv -u "${this.user}:${this.password}" "${ftpUrl}" -o "${fullPath}"`;
      
      this.log(`🔧 Ejecutando: ${downloadCommand.replace(this.password, '***')}`);
      await execAsync(downloadCommand);
      
      const stats = await fs.stat(fullPath);
      if (stats.size === 0) {
        throw new Error('El dataset está vacío o no existe');
      }
      
      this.log(`✅ Dataset descargado: ${fullPath} (${stats.size} bytes)`);
      return fullPath;
    } catch (error) {
      this.log(`❌ Error descargando ${datasetName}: ${error.message}`);
      throw error;
    }
  }

  async submitJob(jclContent, jobName = 'TESTJOB') {
    try {
      if (!this.connected) {
        await this.connect();
      }

      this.log(`📤 Enviando job: ${jobName}`);
      const tempDir = path.join(process.cwd(), 'temp');
      await fs.mkdir(tempDir, { recursive: true });
      
      const tempFile = path.join(tempDir, `${jobName}_${Date.now()}.jcl`);
      await fs.writeFile(tempFile, jclContent, 'utf8');

      // Usar el mismo formato que funciona en PowerShell para JES
      const finalJobName = jobName.endsWith('.jcl') ? jobName : `${jobName}.jcl`;
      const ftpUrl = `ftp://${this.host}/${finalJobName};type=A`;
      
      const submitCommand = `curl.exe --connect-timeout ${this.timeout} --disable-epsv -v -u "${this.user}:${this.password}" --quote "SITE FILETYPE=JES" --quote "SITE JESOWNER=*" --quote "SITE JESSTATUS=ALL" --upload-file "${tempFile}" "${ftpUrl}"`;
      
      this.log(`🔧 Ejecutando: ${submitCommand.replace(this.password, '***')}`);
      const result = await execAsync(submitCommand);
      
      await fs.unlink(tempFile);
      
      // Extraer Job ID de la respuesta
      let jobId = null;
      const output = result.stdout + result.stderr;
      const jobIdMatch = output.match(/It is known to JES as (JOB\d+)/i) || output.match(/\b(JOB\d+)\b/);
      if (jobIdMatch) {
        jobId = jobIdMatch[1];
      }
      
      this.log(`✅ Job enviado: ${finalJobName}${jobId ? ` (ID: ${jobId})` : ''}`);
      return {
        jobName: finalJobName,
        jobId: jobId,
        success: true,
        output: output
      };
    } catch (error) {
      this.log(`❌ Error enviando job ${jobName}: ${error.message}`);
      throw error;
    }
  }

  async readDataset(datasetName) {
    try {
      const filePath = await this.downloadDataset(datasetName);
      const content = await fs.readFile(filePath, 'utf8');
      return content;
    } catch (error) {
      this.log(`❌ Error leyendo dataset ${datasetName}: ${error.message}`);
      throw error;
    }
  }

  async executeDataset(datasetName, jobName = null) {
    try {
      this.log(`🚀 Ejecutando dataset como JCL: ${datasetName}`);
      const jclContent = await this.readDataset(datasetName);
      const finalJobName = jobName || datasetName.split('.').pop() || 'DATASET_JOB';
      return await this.submitJob(jclContent, finalJobName);
    } catch (error) {
      this.log(`❌ Error ejecutando dataset ${datasetName}: ${error.message}`);
      throw error;
    }
  }

  async disconnect() {
    this.connected = false;
    this.log('🔌 Desconectado del mainframe');
  }
}
