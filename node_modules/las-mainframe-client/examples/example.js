import { MainframeClient } from '../src/index.js';

/**
 * 📋 Ejemplo completo de uso del cliente mainframe
 * 
 * Este ejemplo demuestra las principales funcionalidades del cliente:
 * - Conexión al mainframe z/OS
 * - Descarga de datasets (PDS miembros y datasets secuenciales)
 * - Lectura de contenido de datasets
 * - Ejecución de JCL
 * - Gestión de errores y reconexión
 */
async function example() {
  console.log('📋 Ejemplo completo de uso del cliente mainframe');
  console.log('🏢 Demostrando operaciones típicas de mainframe en entorno empresarial\n');
  
  try {
    // Crear cliente con configuración personalizada
    const client = new MainframeClient({
      timeout: 30,    // 30 segundos de timeout para operaciones lentas
      debug: true     // Habilitar logs detallados para desarrollo
    });
    
    // Establecer conexión al mainframe
    console.log('🔗 Estableciendo conexión segura al mainframe z/OS...');
    await client.connect();
    console.log('✅ Conexión establecida exitosamente\n');
    
    // Ejemplo 1: Descargar un dataset de librería de procedimientos
    console.log('📥 CASO 1: Descargando procedimiento de librería del sistema...');
    console.log('   💼 Escenario: Obtener procedimiento CDCP075 para análisis');
    const procPath = await client.downloadDataset('E.LIB.PROC(CDCP075)');
    console.log(`   ✅ Procedimiento descargado: ${procPath}\n`);
    
    // Ejemplo 2: Verificar existencia de dataset antes de procesarlo
    console.log('🔍 CASO 2: Verificando existencia de datasets...');
    const userDataset = 'X13924.AFIJAS(CREARFIL)';
    const exists = await client.datasetExists(userDataset);
    
    if (exists) {
      console.log(`   ✅ Dataset ${userDataset} confirmado como existente`);
      
      // Leer contenido para validación
      console.log('   📖 Leyendo contenido para validación...');
      const content = await client.readDataset(userDataset);
      console.log(`   ✅ Dataset leído exitosamente (${content.length} caracteres)`);
      
      // Mostrar primeras líneas para verificación
      const lines = content.split('\n').slice(0, 3);
      console.log('   📄 Primeras líneas del JCL:');
      lines.forEach((line, i) => console.log(`      ${i + 1}: ${line.trim()}`));
      
    } else {
      console.log(`   ⚠️  Dataset ${userDataset} no existe o no es accesible`);
    }
    console.log('');
    
    // Ejemplo 3: Ejecutar JCL con seguimiento
    console.log('🚀 CASO 3: Ejecutando job JCL en el mainframe...');
    console.log('   💼 Escenario: Ejecutar job de creación de archivo');
    
    if (exists) {
      const result = await client.executeDataset(userDataset, 'DEMO_JOB');
      console.log(`   ✅ Job enviado exitosamente: ${result.jobName}`);
      
      if (result.jobId) {
        console.log(`   🎯 Job ID asignado: ${result.jobId}`);
        console.log('   📝 Nota: Usa el Job ID para verificar el estatus en el mainframe');
      }
    } else {
      console.log('   ⏭️  Saltando ejecución (dataset no disponible)');
    }
    console.log('');
    
    // Ejemplo 4: Listar miembros de un PDS
    console.log('📂 CASO 4: Explorando miembros de PDS...');
    console.log('   💼 Escenario: Inventario de procedimientos disponibles');
    try {
      const members = await client.listMembers('E.LIB.PROC');
      console.log(`   ✅ PDS contiene ${members.length} miembros`);
      console.log('   📋 Primeros 10 miembros disponibles:');
      members.slice(0, 10).forEach((member, i) => {
        console.log(`      ${i + 1}. ${member}`);
      });
      if (members.length > 10) {
        console.log(`      ... y ${members.length - 10} miembros más`);
      }
    } catch (error) {
      console.log(`   ⚠️  No se pudo listar PDS: ${error.message}`);
    }
    console.log('');
    
    // Ejemplo 5: Demostrar manejo de errores
    console.log('🛡️  CASO 5: Demostrando manejo robusto de errores...');
    try {
      await client.downloadDataset('DATASET.INEXISTENTE');
    } catch (error) {
      console.log('   ✅ Error capturado correctamente:', error.message);
      console.log('   💡 El cliente maneja elegantemente datasets inexistentes');
    }
    
    // Finalizar conexión
    await client.disconnect();
    console.log('\n🔌 Desconectado del mainframe de forma segura');
    console.log('✨ Ejemplo completado exitosamente');
    console.log('\n💡 Próximos pasos sugeridos:');
    console.log('   • Integra el cliente en tu aplicación web o API');
    console.log('   • Automatiza procesos de mainframe con scripts');
    console.log('   • Implementa monitoreo de jobs y datasets');
    
  } catch (error) {
    console.error('\n❌ Error en el ejemplo:', error.message);
    console.log('\n🔧 Soluciones sugeridas:');
    console.log('   • Verifica el archivo .env con credenciales válidas');
    console.log('   • Confirma conectividad de red al mainframe');
    console.log('   • Revisa permisos de usuario en el mainframe');
    console.log('   • Consulta logs detallados con debug: true');
  }
}

// Ejecutar ejemplo con manejo de errores global
example().catch(error => {
  console.error('💥 Error crítico:', error);
  process.exit(1);
});
