#!/usr/bin/env node

/**
 * Ejemplo de Cliente MCP - JavaScript
 * 
 * Este archivo demuestra cómo conectarte a tu servidor MCP Calculator
 * desde una aplicación externa usando el protocolo JSON-RPC.
 */

import { spawn } from 'child_process';
import { join } from 'path';

class MCPClient {
    constructor(serverPath) {
        this.serverPath = serverPath;
        this.process = null;
        this.messageId = 1;
        this.pendingRequests = new Map();
    }

    // Inicializar conexión con el servidor MCP
    async initialize() {
        console.log('🚀 Inicializando cliente MCP...');
        
        // Iniciar el proceso del servidor MCP
        this.process = spawn('node', [this.serverPath], {
            stdio: ['pipe', 'pipe', 'pipe']
        });

        // Configurar listeners para la comunicación
        this.process.stdout.on('data', (data) => {
            this.handleServerResponse(data.toString());
        });

        this.process.stderr.on('data', (data) => {
            console.error('❌ Error del servidor:', data.toString());
        });

        // Enviar mensaje de inicialización
        const initMessage = {
            jsonrpc: "2.0",
            id: this.messageId++,
            method: "initialize",
            params: {
                protocolVersion: "2024-11-05",
                capabilities: {
                    tools: {}
                },
                clientInfo: {
                    name: "Mi Aplicación",
                    version: "1.0.0"
                }
            }
        };

        await this.sendMessage(initMessage);
        
        // Enviar notificación de inicialización
        const initializedMessage = {
            jsonrpc: "2.0",
            method: "notifications/initialized",
            params: {}
        };

        await this.sendMessage(initializedMessage);
        
        console.log('✅ Cliente MCP inicializado correctamente');
    }

    // Enviar mensaje al servidor
    async sendMessage(message) {
        return new Promise((resolve, reject) => {
            if (message.id) {
                this.pendingRequests.set(message.id, { resolve, reject });
            }
            
            const messageStr = JSON.stringify(message) + '\n';
            this.process.stdin.write(messageStr);
            
            // Si no hay ID, resolver inmediatamente (notificaciones)
            if (!message.id) {
                resolve();
            }
        });
    }

    // Manejar respuesta del servidor
    handleServerResponse(data) {
        const lines = data.trim().split('\n');
        
        for (const line of lines) {
            if (!line) continue;
            
            try {
                const response = JSON.parse(line);
                console.log('📨 Respuesta del servidor:', response);
                
                if (response.id && this.pendingRequests.has(response.id)) {
                    const { resolve, reject } = this.pendingRequests.get(response.id);
                    this.pendingRequests.delete(response.id);
                    
                    if (response.error) {
                        reject(new Error(response.error.message));
                    } else {
                        resolve(response.result);
                    }
                }
            } catch (error) {
                console.error('❌ Error parseando respuesta:', error);
            }
        }
    }

    // Listar herramientas disponibles
    async listTools() {
        const message = {
            jsonrpc: "2.0",
            id: this.messageId++,
            method: "tools/list"
        };
        
        return await this.sendMessage(message);
    }

    // Llamar una herramienta
    async callTool(name, arguments) {
        const message = {
            jsonrpc: "2.0",
            id: this.messageId++,
            method: "tools/call",
            params: {
                name: name,
                arguments: arguments
            }
        };
        
        return await this.sendMessage(message);
    }

    // Listar recursos disponibles
    async listResources() {
        const message = {
            jsonrpc: "2.0",
            id: this.messageId++,
            method: "resources/list"
        };
        
        return await this.sendMessage(message);
    }

    // Leer un recurso
    async readResource(uri) {
        const message = {
            jsonrpc: "2.0",
            id: this.messageId++,
            method: "resources/read",
            params: {
                uri: uri
            }
        };
        
        return await this.sendMessage(message);
    }

    // Cerrar conexión
    close() {
        if (this.process) {
            this.process.kill();
            this.process = null;
        }
    }
}

// Función principal de ejemplo
async function main() {
    const client = new MCPClient('./build/index.js');
    
    try {
        // 1. Inicializar conexión
        await client.initialize();
        
        // 2. Listar herramientas disponibles
        console.log('\n📋 Listando herramientas disponibles...');
        const tools = await client.listTools();
        console.log('Herramientas:', tools);
        
        // 3. Probar operaciones de calculadora
        console.log('\n🧮 Probando operaciones de calculadora...');
        
        // Suma
        const addResult = await client.callTool('add', { a: 15, b: 25 });
        console.log('15 + 25 =', addResult);
        
        // Multiplicación
        const multiplyResult = await client.callTool('multiply', { a: 6, b: 7 });
        console.log('6 × 7 =', multiplyResult);
        
        // División
        const divideResult = await client.callTool('divide', { a: 100, b: 4 });
        console.log('100 ÷ 4 =', divideResult);
        
        // Chat
        const chatResult = await client.callTool('chat', { query: "Hello, how are you?" });
        console.log('Chat:', chatResult);
        
        // 4. Listar recursos
        console.log('\n📄 Listando recursos disponibles...');
        const resources = await client.listResources();
        console.log('Recursos:', resources);
        
        // 5. Leer un recurso
        if (resources.resources && resources.resources.length > 0) {
            console.log('\n📖 Leyendo recurso...');
            const resourceContent = await client.readResource('greeting://World');
            console.log('Contenido del recurso:', resourceContent);
        }
        
        console.log('\n✅ Todas las operaciones completadas exitosamente!');
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        // Cerrar conexión
        client.close();
    }
}

// Ejecutar el ejemplo
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(console.error);
}

export { MCPClient };
