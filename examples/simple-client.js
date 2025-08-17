#!/usr/bin/env node

/**
 * Cliente MCP Simple - Ejemplo de Comunicación JSON-RPC
 * 
 * Este ejemplo muestra cómo comunicarte directamente con tu servidor MCP
 * usando el protocolo JSON-RPC sin usar el SDK de MCP.
 */

import { spawn } from 'child_process';

// Función para enviar mensaje JSON-RPC al servidor
function sendMessage(process, message) {
    const messageStr = JSON.stringify(message) + '\n';
    process.stdin.write(messageStr);
    console.log('📤 Enviando:', message);
}

// Función para manejar respuestas del servidor
function handleResponse(data) {
    const lines = data.toString().trim().split('\n');
    
    for (const line of lines) {
        if (!line) continue;
        
        try {
            const response = JSON.parse(line);
            console.log('📨 Respuesta:', response);
            
            // Extraer el resultado si existe
            if (response.result) {
                console.log('✅ Resultado:', response.result);
            }
            
            // Mostrar error si existe
            if (response.error) {
                console.error('❌ Error:', response.error);
            }
            
        } catch (error) {
            console.error('❌ Error parseando respuesta:', error);
        }
    }
}

// Función principal
async function main() {
    console.log('🚀 Iniciando cliente MCP simple...\n');
    
    // Iniciar el servidor MCP
    const serverProcess = spawn('node', ['./build/index.js'], {
        stdio: ['pipe', 'pipe', 'pipe']
    });
    
    // Configurar listeners
    serverProcess.stdout.on('data', handleResponse);
    serverProcess.stderr.on('data', (data) => {
        console.error('❌ Error del servidor:', data.toString());
    });
    
    // Esperar un momento para que el servidor se inicie
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('📋 === SECUENCIA DE COMUNICACIÓN MCP ===\n');
    
    // 1. INICIALIZACIÓN
    console.log('1️⃣ Inicializando conexión...');
    sendMessage(serverProcess, {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
            protocolVersion: "2024-11-05",
            capabilities: {
                tools: {}
            },
            clientInfo: {
                name: "Cliente Simple",
                version: "1.0.0"
            }
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 2. NOTIFICACIÓN DE INICIALIZACIÓN
    console.log('\n2️⃣ Enviando notificación de inicialización...');
    sendMessage(serverProcess, {
        jsonrpc: "2.0",
        method: "notifications/initialized",
        params: {}
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 3. LISTAR HERRAMIENTAS
    console.log('\n3️⃣ Listando herramientas disponibles...');
    sendMessage(serverProcess, {
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list"
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 4. LLAMAR HERRAMIENTA ADD
    console.log('\n4️⃣ Llamando herramienta add...');
    sendMessage(serverProcess, {
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: {
            name: "add",
            arguments: {
                a: 10,
                b: 20
            }
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 5. LLAMAR HERRAMIENTA MULTIPLY
    console.log('\n5️⃣ Llamando herramienta multiply...');
    sendMessage(serverProcess, {
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: {
            name: "multiply",
            arguments: {
                a: 5,
                b: 6
            }
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 6. LLAMAR HERRAMIENTA CHAT
    console.log('\n6️⃣ Llamando herramienta chat...');
    sendMessage(serverProcess, {
        jsonrpc: "2.0",
        id: 5,
        method: "tools/call",
        params: {
            name: "chat",
            arguments: {
                query: "Hello from simple client!"
            }
        }
    });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // 7. LISTAR RECURSOS
    console.log('\n7️⃣ Listando recursos...');
    sendMessage(serverProcess, {
        jsonrpc: "2.0",
        id: 6,
        method: "resources/list"
    });
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('\n✅ Secuencia completada. Cerrando conexión...');
    
    // Cerrar el proceso
    serverProcess.kill();
}

// Ejecutar el ejemplo
main().catch(console.error);
