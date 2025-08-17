#!/usr/bin/env node

/**
 * Script para ejecutar el cliente de ejemplo MCP
 * 
 * Este script:
 * 1. Compila todo el proyecto
 * 2. Ejecuta el cliente de ejemplo
 * 3. Muestra los resultados
 */

import { execSync } from 'child_process';
import { existsSync } from 'fs';

console.log('🚀 Iniciando cliente de ejemplo MCP...\n');

try {
    // 1. Verificar que el servidor esté compilado
    console.log('🔨 Verificando build del servidor...');
    
    if (!existsSync('./build/index.js')) {
        console.log('📦 Compilando servidor...');
        execSync('npm run build:server', { stdio: 'inherit' });
        console.log('✅ Servidor compilado exitosamente');
    } else {
        console.log('✅ Servidor ya está compilado');
    }
    
    // 2. Verificar que el cliente esté compilado
    console.log('\n🖥️  Verificando build del cliente...');
    
    if (!existsSync('./build/client/client_example_typescript.js')) {
        console.log('📦 Compilando cliente...');
        execSync('npm run build:client', { stdio: 'inherit' });
        console.log('✅ Cliente compilado exitosamente');
    } else {
        console.log('✅ Cliente ya está compilado');
    }
    
    // 3. Ejecutar el cliente de ejemplo
    console.log('\n🎯 Ejecutando cliente de ejemplo...');
    console.log('=' .repeat(50));
    
    execSync('node examples/client-example.js', { stdio: 'inherit' });
    
    console.log('=' .repeat(50));
    console.log('✅ Cliente de ejemplo ejecutado exitosamente!');
    
} catch (error) {
    console.error('❌ Error ejecutando cliente de ejemplo:', error.message);
    process.exit(1);
}
