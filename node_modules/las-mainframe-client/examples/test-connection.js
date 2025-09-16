import { MainframeClient } from '../src/index.js';

/**
 * 🧪 Test de conectividad al mainframe z/OS
 * 
 * Este script valida la configuración básica del cliente y la conectividad
 * al mainframe. Es ideal para ejecutar antes de integrar el cliente en
 * aplicaciones de producción.
 * 
 * Casos de uso:
 * - Validación de credenciales
 * - Diagnóstico de problemas de red
 * - Verificación de configuración del entorno
 * - Pruebas de CI/CD
 */
async function testConnection() {
  console.log('🧪 Iniciando test de conectividad al mainframe z/OS');
  console.log('🔍 Validando configuración y credenciales...\n');
  
  try {
    // Verificar variables de entorno
    console.log('📋 Verificando configuración del entorno:');
    const requiredVars = ['MAINFRAME_HOST', 'MAINFRAME_USER', 'MAINFRAME_PASSWORD'];
    const config = {};
    
    for (const varName of requiredVars) {
      const value = process.env[varName];
      config[varName] = value;
      const status = value ? '✅' : '❌';
      const displayValue = varName.includes('PASSWORD') ? 
        (value ? '***' : 'NO CONFIGURADA') : 
        (value || 'NO CONFIGURADA');
      console.log(`   ${status} ${varName}: ${displayValue}`);
    }
    
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    if (missingVars.length > 0) {
      throw new Error(`Variables de entorno faltantes: ${missingVars.join(', ')}`);
    }
    
    console.log('\n🔗 Intentando conexión al mainframe...');
    console.log(`   🏢 Host: ${config.MAINFRAME_HOST}`);
    console.log(`   👤 Usuario: ${config.MAINFRAME_USER}`);
    
    // Crear cliente con timeout corto para test rápido
    const client = new MainframeClient({
      timeout: 15,  // 15 segundos timeout para test
      debug: false  // Sin logs detallados para test limpio
    });
    
    // Medir tiempo de conexión
    const startTime = Date.now();
    await client.connect();
    const connectionTime = Date.now() - startTime;
    
    console.log(`\n✅ ¡CONEXIÓN EXITOSA!`);
    console.log(`   ⏱️  Tiempo de conexión: ${connectionTime}ms`);
    console.log(`   🌐 Mainframe accesible en ${config.MAINFRAME_HOST}`);
    console.log(`   🔐 Autenticación válida para ${config.MAINFRAME_USER}`);
    
    // Test adicional: verificar capacidades básicas
    console.log('\n🔍 Verificando capacidades básicas del cliente...');
    
    try {
      // Test de listado de miembros en PDS conocido
      console.log('   📂 Probando listado de PDS...');
      const members = await client.listMembers('E.LIB.PROC');
      console.log(`   ✅ PDS accesible (${members.length} miembros encontrados)`);
    } catch (error) {
      console.log(`   ⚠️  Listado de PDS limitado: ${error.message}`);
    }
    
    await client.disconnect();
    console.log('\n🔌 Desconectado correctamente del mainframe');
    
    console.log('\n🎉 TEST DE CONECTIVIDAD COMPLETADO EXITOSAMENTE');
    console.log('✅ El cliente está listo para usar en tu aplicación');
    
    // Sugerencias para el siguiente paso
    console.log('\n💡 Próximos pasos sugeridos:');
    console.log('   • Ejecutar ejemplos completos: npm run start');
    console.log('   • Integrar en tu aplicación web o API');
    console.log('   • Revisar documentación en README.md');
    
  } catch (error) {
    console.error('\n❌ ERROR DE CONEXIÓN:', error.message);
    
    console.log('\n� DIAGNÓSTICO Y SOLUCIONES:');
    
    // Diagnóstico específico por tipo de error
    if (error.message.includes('ENOTFOUND') || error.message.includes('EHOSTUNREACH')) {
      console.log('   🌐 Problema de conectividad de red:');
      console.log('      • Verifica que el host del mainframe sea correcto');
      console.log('      • Confirma que hay conectividad de red al mainframe');
      console.log('      • Revisa firewalls o proxies corporativos');
    } else if (error.message.includes('ETIMEDOUT')) {
      console.log('   ⏰ Timeout de conexión:');
      console.log('      • El mainframe puede estar sobrecargado');
      console.log('      • Intenta incrementar el timeout');
      console.log('      • Verifica la disponibilidad del servicio FTP');
    } else if (error.message.includes('Login incorrect') || error.message.includes('530')) {
      console.log('   🔐 Problema de autenticación:');
      console.log('      • Verifica usuario y contraseña en el archivo .env');
      console.log('      • Confirma que el usuario tiene acceso FTP');
      console.log('      • Revisa si la contraseña ha expirado');
    } else if (error.message.includes('faltantes')) {
      console.log('   ⚙️  Problema de configuración:');
      console.log('      • Crea un archivo .env con las variables requeridas');
      console.log('      • Copia .env.example como plantilla');
      console.log('      • Asegúrate de que el archivo .env esté en la raíz del proyecto');
    } else {
      console.log('   🔍 Error no específico:');
      console.log('      • Ejecuta con debug: true para más detalles');
      console.log('      • Verifica que curl esté instalado en tu sistema');
      console.log('      • Revisa los logs del sistema');
    }
    
    console.log('\n📋 Checklist de verificación:');
    console.log('   □ Archivo .env existe y contiene las 3 variables requeridas');
    console.log('   □ Host del mainframe es accesible desde tu red');
    console.log('   □ Credenciales de usuario son válidas y tienen permisos FTP');
    console.log('   □ curl está instalado (ejecuta: curl --version)');
    console.log('   □ No hay bloqueos de firewall o proxy');
    
    process.exit(1);
  }
}

// Ejecutar test con manejo de errores de Node.js
testConnection().catch(error => {
  console.error('\n💥 Error crítico del sistema:', error);
  console.log('🆘 Contacta al administrador del sistema si el problema persiste');
  process.exit(1);
});
