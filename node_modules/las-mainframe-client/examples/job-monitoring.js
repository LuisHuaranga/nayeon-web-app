import { MainframeClient } from '../src/index.js';

/**
 * 🔄 Ejemplo de monitoreo y automatización de jobs
 * 
 * Este ejemplo demuestra cómo implementar un sistema de monitoreo
 * de jobs del mainframe, incluyendo ejecución programada, seguimiento
 * de estado y notificaciones.
 * 
 * Casos de uso empresariales:
 * - Automatización de procesos nocturnos
 * - Monitoreo de jobs críticos
 * - Ejecución condicional de trabajos
 * - Sistema de alertas y notificaciones
 */
async function jobMonitoringExample() {
  console.log('🔄 SISTEMA DE MONITOREO Y AUTOMATIZACIÓN DE JOBS');
  console.log('⚡ Demostrando gestión empresarial de trabajos mainframe\n');

  try {
    const client = new MainframeClient({ 
      timeout: 45,
      debug: false  // Logs limpios para monitoreo
    });
    
    await client.connect();
    console.log('✅ Sistema de monitoreo conectado al mainframe\n');

    // 1. Definir jobs a monitorear/ejecutar
    const jobPipeline = [
      {
        name: 'DATA_VALIDATION',
        dataset: 'X13924.AFIJAS(CREARFIL)',
        description: 'Validación de integridad de datos',
        priority: 'HIGH',
        maxRetries: 3
      },
      {
        name: 'BACKUP_PROCESS',
        jcl: generateBackupJCL(),
        description: 'Proceso de backup nocturno',
        priority: 'MEDIUM',
        maxRetries: 2
      },
      {
        name: 'REPORT_GENERATION',
        jcl: generateReportJCL(),
        description: 'Generación de reportes diarios',
        priority: 'LOW',
        maxRetries: 1
      }
    ];

    // 2. Ejecutor de pipeline de jobs
    console.log('🚀 CASO 1: Ejecutando pipeline de jobs automatizado');
    const jobResults = [];
    
    for (const [index, job] of jobPipeline.entries()) {
      console.log(`\n   📋 Job ${index + 1}/${jobPipeline.length}: ${job.name}`);
      console.log(`   📝 ${job.description}`);
      console.log(`   ⚡ Prioridad: ${job.priority}`);
      
      let attempt = 0;
      let success = false;
      let lastError = null;
      
      while (attempt < job.maxRetries && !success) {
        attempt++;
        console.log(`   🔄 Intento ${attempt}/${job.maxRetries}...`);
        
        try {
          let result;
          const startTime = Date.now();
          
          if (job.dataset) {
            // Ejecutar dataset como JCL
            result = await client.executeDataset(job.dataset, job.name);
          } else if (job.jcl) {
            // Ejecutar JCL directo
            result = await client.submitJob(job.jcl, job.name);
          }
          
          const executionTime = Date.now() - startTime;
          
          console.log(`   ✅ Job completado exitosamente`);
          console.log(`   ⏱️  Tiempo de ejecución: ${executionTime}ms`);
          if (result.jobId) {
            console.log(`   🎯 Job ID: ${result.jobId}`);
          }
          
          jobResults.push({
            name: job.name,
            status: 'SUCCESS',
            attempts: attempt,
            executionTime,
            jobId: result.jobId,
            timestamp: new Date().toISOString()
          });
          
          success = true;
          
        } catch (error) {
          lastError = error;
          console.log(`   ⚠️ Intento ${attempt} falló: ${error.message}`);
          
          if (attempt < job.maxRetries) {
            console.log(`   ⏳ Esperando 5 segundos antes del siguiente intento...`);
            await sleep(5000);
          }
        }
      }
      
      if (!success) {
        console.log(`   ❌ Job ${job.name} falló después de ${job.maxRetries} intentos`);
        jobResults.push({
          name: job.name,
          status: 'FAILED',
          attempts: attempt,
          error: lastError.message,
          timestamp: new Date().toISOString()
        });
        
        // Para jobs de alta prioridad, detener pipeline
        if (job.priority === 'HIGH') {
          console.log(`   🛑 Deteniendo pipeline debido a fallo en job crítico`);
          break;
        }
      }
      
      // Pausa entre jobs para no sobrecargar el sistema
      if (index < jobPipeline.length - 1) {
        console.log(`   ⏸️  Pausa entre jobs (3 segundos)...`);
        await sleep(3000);
      }
    }

    // 3. Análisis de resultados
    console.log('\n\n📊 CASO 2: Análisis de resultados del pipeline');
    console.table(jobResults);
    
    const successfulJobs = jobResults.filter(r => r.status === 'SUCCESS');
    const failedJobs = jobResults.filter(r => r.status === 'FAILED');
    
    console.log(`\n   ✅ Jobs exitosos: ${successfulJobs.length}/${jobResults.length}`);
    console.log(`   ❌ Jobs fallidos: ${failedJobs.length}/${jobResults.length}`);
    
    if (successfulJobs.length > 0) {
      const avgTime = successfulJobs.reduce((sum, job) => sum + job.executionTime, 0) / successfulJobs.length;
      console.log(`   ⏱️  Tiempo promedio de ejecución: ${avgTime.toFixed(0)}ms`);
    }

    // 4. Sistema de alertas simulado
    console.log('\n\n🚨 CASO 3: Sistema de alertas y notificaciones');
    
    if (failedJobs.length > 0) {
      console.log('   🚨 ALERTA: Jobs fallidos detectados');
      failedJobs.forEach(job => {
        console.log(`      ❌ ${job.name}: ${job.error}`);
        // En un sistema real, aquí enviarías emails, SMS, etc.
        sendAlert(job.name, job.error);
      });
    }
    
    if (successfulJobs.length === jobPipeline.length) {
      console.log('   🎉 ÉXITO: Todos los jobs completados exitosamente');
      sendSuccessNotification(jobResults);
    }

    // 5. Generar reporte de monitoreo
    console.log('\n\n📄 CASO 4: Generando reporte de monitoreo');
    const reportData = {
      timestamp: new Date().toISOString(),
      pipeline: 'DAILY_BATCH',
      totalJobs: jobResults.length,
      successfulJobs: successfulJobs.length,
      failedJobs: failedJobs.length,
      details: jobResults
    };
    
    const reportPath = `./downloads/job_monitoring_report_${Date.now()}.json`;
    require('fs').writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
    console.log(`   📊 Reporte guardado: ${reportPath}`);

    // 6. Programación de próxima ejecución
    console.log('\n\n⏰ CASO 5: Programación de próxima ejecución');
    const nextRun = new Date();
    nextRun.setHours(nextRun.getHours() + 24); // Próximas 24 horas
    
    console.log(`   📅 Próxima ejecución programada: ${nextRun.toLocaleString()}`);
    console.log(`   🔄 Pipeline configurado para ejecución automática`);
    
    await client.disconnect();
    console.log('\n🔌 Sistema de monitoreo desconectado exitosamente');

  } catch (error) {
    console.error('\n❌ Error en sistema de monitoreo:', error.message);
    console.log('\n🔧 Acciones recomendadas:');
    console.log('   • Verificar conectividad al mainframe');
    console.log('   • Revisar permisos de ejecución de jobs');
    console.log('   • Validar sintaxis de JCL generado');
    console.log('   • Configurar sistema de alertas de respaldo');
  }
}

// Funciones auxiliares para generar JCL
function generateBackupJCL() {
  return `//BACKUP   JOB CLASS=A,MSGCLASS=X,NOTIFY=&SYSUID
//STEP1    EXEC PGM=IEBGENER
//SYSPRINT DD SYSOUT=*
//SYSUT1   DD DSN=USER.DATA.INPUT,DISP=SHR
//SYSUT2   DD DSN=USER.DATA.BACKUP,DISP=(NEW,CATLG),
//         UNIT=SYSDA,SPACE=(TRK,(10,5))
//SYSIN    DD DUMMY`;
}

function generateReportJCL() {
  return `//REPORT   JOB CLASS=A,MSGCLASS=X,NOTIFY=&SYSUID
//STEP1    EXEC PGM=SORT
//SYSOUT   DD SYSOUT=*
//SORTIN   DD DSN=USER.DATA.INPUT,DISP=SHR
//SORTOUT  DD DSN=USER.REPORT.OUTPUT,DISP=(NEW,CATLG),
//         UNIT=SYSDA,SPACE=(TRK,(5,2))
//SYSIN    DD *
 SORT FIELDS=COPY
/*`;
}

// Funciones de notificación simuladas
function sendAlert(jobName, error) {
  console.log(`   📧 [SIMULADO] Email de alerta enviado para ${jobName}`);
  console.log(`      Destinatarios: admin@empresa.com, ops@empresa.com`);
  console.log(`      Asunto: FALLO EN JOB ${jobName}`);
}

function sendSuccessNotification(results) {
  console.log(`   📧 [SIMULADO] Notificación de éxito enviada`);
  console.log(`      ${results.length} jobs completados exitosamente`);
}

// Función de utilidad para pausas
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export { jobMonitoringExample };

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  jobMonitoringExample().catch(console.error);
}