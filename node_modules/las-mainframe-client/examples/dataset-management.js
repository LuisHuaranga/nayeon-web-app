import { MainframeClient } from '../src/index.js';

/**
 * 🗂️ Ejemplo de gestión avanzada de datasets
 * 
 * Este ejemplo demuestra operaciones avanzadas para administrar datasets
 * en el mainframe, incluyendo exploración de PDS, validación de contenido,
 * y operaciones batch.
 * 
 * Casos de uso empresariales:
 * - Inventario de datasets corporativos
 * - Validación de integridad de datos
 * - Migración y backup de datasets
 * - Auditoría de contenido de archivos
 */
async function datasetManagementExample() {
  console.log('🗂️ GESTIÓN AVANZADA DE DATASETS EN MAINFRAME z/OS');
  console.log('📊 Demostrando operaciones empresariales típicas\n');

  try {
    const client = new MainframeClient({ 
      timeout: 30,
      debug: true 
    });
    
    await client.connect();
    console.log('✅ Conectado al mainframe para gestión de datasets\n');

    // 1. Inventario de PDS corporativos
    console.log('📋 CASO 1: Inventario de librerías corporativas');
    const corporateLibraries = ['E.LIB.PROC', 'SYS1.PROCLIB'];
    
    for (const pdsName of corporateLibraries) {
      try {
        console.log(`\n   📂 Analizando PDS: ${pdsName}`);
        const members = await client.listMembers(pdsName);
        
        console.log(`   ✅ ${members.length} miembros encontrados`);
        console.log(`   📊 Primeros 5 miembros: ${members.slice(0, 5).join(', ')}`);
        
        // Crear reporte de inventario
        const reportPath = `./downloads/inventory_${pdsName.replace(/\./g, '_')}.txt`;
        const reportContent = [
          `REPORTE DE INVENTARIO - ${pdsName}`,
          `Fecha: ${new Date().toISOString()}`,
          `Total de miembros: ${members.length}`,
          ``,
          `LISTA DE MIEMBROS:`,
          ...members.map((member, i) => `${i + 1}. ${member}`)
        ].join('\n');
        
        await client.downloadDataset('X13924.AFIJAS(CREARFIL)'); // Para crear directorio
        require('fs').writeFileSync(reportPath, reportContent);
        console.log(`   📄 Reporte generado: ${reportPath}`);
        
      } catch (error) {
        console.log(`   ⚠️ No se pudo acceder a ${pdsName}: ${error.message}`);
      }
    }

    // 2. Validación de datasets críticos
    console.log('\n\n🔍 CASO 2: Validación de datasets críticos del sistema');
    const criticalDatasets = [
      'X13924.AFIJAS(CREARFIL)',
      'E.LIB.PROC(CDCP075)',
      'SYS1.PROCLIB(MYJOB)'  // Este probablemente no exista
    ];

    const validationResults = [];
    
    for (const dataset of criticalDatasets) {
      console.log(`\n   🔍 Validando: ${dataset}`);
      const exists = await client.datasetExists(dataset);
      
      if (exists) {
        try {
          const content = await client.readDataset(dataset);
          const lines = content.split('\n').length;
          const size = content.length;
          
          console.log(`   ✅ Dataset válido - ${lines} líneas, ${size} bytes`);
          
          // Validaciones específicas de JCL
          if (content.includes('//') && content.includes('JOB')) {
            console.log(`   📝 Detectado como JCL válido`);
          }
          
          validationResults.push({
            dataset,
            status: 'OK',
            lines,
            size,
            type: content.includes('//') ? 'JCL' : 'DATA'
          });
          
        } catch (readError) {
          console.log(`   ⚠️ Error leyendo dataset: ${readError.message}`);
          validationResults.push({
            dataset,
            status: 'READ_ERROR',
            error: readError.message
          });
        }
      } else {
        console.log(`   ❌ Dataset no existe o no es accesible`);
        validationResults.push({
          dataset,
          status: 'NOT_FOUND'
        });
      }
    }

    // 3. Reporte de validación
    console.log('\n\n📊 CASO 3: Generando reporte de validación');
    console.table(validationResults);

    // 4. Operación batch: backup de datasets importantes
    console.log('\n\n💾 CASO 4: Backup de datasets críticos');
    const backupResults = [];
    
    for (const result of validationResults) {
      if (result.status === 'OK') {
        try {
          console.log(`   💾 Respaldando ${result.dataset}...`);
          const backupPath = await client.downloadDataset(
            result.dataset, 
            './downloads/backup/'
          );
          
          console.log(`   ✅ Backup creado: ${backupPath}`);
          backupResults.push({
            dataset: result.dataset,
            backupPath,
            status: 'BACKED_UP'
          });
          
        } catch (backupError) {
          console.log(`   ❌ Error en backup: ${backupError.message}`);
          backupResults.push({
            dataset: result.dataset,
            status: 'BACKUP_FAILED',
            error: backupError.message
          });
        }
      }
    }

    // 5. Resumen final
    console.log('\n\n📈 RESUMEN DE GESTIÓN DE DATASETS:');
    console.log(`   📊 Datasets validados: ${validationResults.length}`);
    console.log(`   ✅ Datasets accesibles: ${validationResults.filter(r => r.status === 'OK').length}`);
    console.log(`   💾 Backups realizados: ${backupResults.filter(r => r.status === 'BACKED_UP').length}`);
    console.log(`   ❌ Datasets problemáticos: ${validationResults.filter(r => r.status !== 'OK').length}`);

    await client.disconnect();
    console.log('\n🔌 Gestión de datasets completada exitosamente');

  } catch (error) {
    console.error('\n❌ Error en gestión de datasets:', error.message);
    console.log('\n🔧 Recomendaciones:');
    console.log('   • Verifica permisos de lectura en los datasets');
    console.log('   • Confirma que los PDS especificados existan');
    console.log('   • Revisa conectividad de red al mainframe');
  }
}

// Función de utilidad para generar reporte CSV
function generateCSVReport(data, filename) {
  const headers = Object.keys(data[0] || {});
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => row[h] || '').join(','))
  ].join('\n');
  
  require('fs').writeFileSync(filename, csv);
  return filename;
}

export { datasetManagementExample };

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  datasetManagementExample().catch(console.error);
}