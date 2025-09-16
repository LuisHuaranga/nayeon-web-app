// Exportar la clase principal
export { MainframeClient } from './MainframeClient.js';

// Función de conveniencia para crear un cliente rápidamente
export function createClient(host, user, password, options = {}) {
  return new MainframeClient({
    host,
    user,
    password,
    ...options
  });
}