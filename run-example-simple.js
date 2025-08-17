#!/usr/bin/env node

/**
 * Script simple para ejecutar el cliente de ejemplo MCP
 * 
 * Este script ejecuta directamente el cliente de ejemplo
 * sin verificar compilación (asume que ya está compilado)
 */

import { execSync } from 'child_process';

console.log('🚀 Ejecutando cliente de ejemplo MCP...\n');

try {
    console.log('🎯 Iniciando cliente de ejemplo...');
    console.log('=' .repeat(50));
    
    execSync('node examples/client-example.js', { stdio: 'inherit' });
    
    console.log('=' .repeat(50));
    console.log('✅ Cliente de ejemplo ejecutado exitosamente!');
    
} catch (error) {
    console.error('❌ Error ejecutando cliente de ejemplo:', error.message);
    console.log('\n💡 Si hay errores de compilación, ejecuta primero:');
    console.log('   npm run build:full');
    process.exit(1);
}
