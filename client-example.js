#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class MCPCalculatorClient {
  constructor() {
    this.serverProcess = null;
    this.requestId = 1;
  }

  // Iniciar el servidor MCP
  startServer() {
    console.log('🚀 Iniciando servidor MCP Calculator...');
    
    const serverPath = join(__dirname, 'build', 'index.js');
    this.serverProcess = spawn('node', [serverPath], {
      stdio: ['pipe', 'pipe', 'pipe']
    });

    // Configurar listeners para la comunicación
    this.serverProcess.stdout.on('data', (data) => {
      const response = data.toString().trim();
      if (response) {
        console.log('📥 Respuesta del servidor:', response);
        this.handleResponse(response);
      }
    });

    this.serverProcess.stderr.on('data', (data) => {
      console.log('⚠️  Error del servidor:', data.toString());
    });

    this.serverProcess.on('close', (code) => {
      console.log(`🔴 Servidor cerrado con código: ${code}`);
    });

    // Enviar handshake inicial
    this.sendHandshake();
  }

  // Enviar handshake inicial al servidor
  sendHandshake() {
    const handshake = {
      jsonrpc: "2.0",
      id: this.requestId++,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: {
          tools: {}
        },
        clientInfo: {
          name: "Calculator Client Example",
          version: "1.0.0"
        }
      }
    };

    this.sendRequest(handshake);
  }

  // Enviar una solicitud al servidor
  sendRequest(request) {
    const message = JSON.stringify(request) + '\n';
    console.log('📤 Enviando:', message.trim());
    this.serverProcess.stdin.write(message);
  }

  // Manejar respuestas del servidor
  handleResponse(response) {
    try {
      const data = JSON.parse(response);
      
      if (data.method === "notifications/initialized") {
        console.log('✅ Servidor inicializado correctamente');
        this.listTools();
      } else if (data.result && data.result.tools) {
        console.log('🛠️  Herramientas disponibles:', data.result.tools);
        this.runExampleCalculations();
      } else if (data.result && data.result.content) {
        console.log('📊 Resultado del cálculo:', data.result.content[0].text);
      }
    } catch (error) {
      console.log('❌ Error al procesar respuesta:', error.message);
    }
  }

  // Listar herramientas disponibles
  listTools() {
    const request = {
      jsonrpc: "2.0",
      id: this.requestId++,
      method: "tools/list"
    };
    this.sendRequest(request);
  }

  // Ejecutar cálculos de ejemplo
  runExampleCalculations() {
    console.log('\n🧮 Ejecutando cálculos de ejemplo...\n');
    
    const examples = [
      { name: "Suma", input: { a: 15, b: 25 } },
      { name: "Resta", input: { a: 50, b: 20 } },
      { name: "Multiplicación", input: { a: 6, b: 7 } },
      { name: "División", input: { a: 100, b: 5 } },
      { name: "Potencia", input: { base: 2, exponent: 8 } },
      { name: "Raíz cuadrada", input: { number: 16 } }
    ];

    examples.forEach((example, index) => {
      setTimeout(() => {
        this.runCalculation(example.name, example.input);
      }, index * 1000); // Ejecutar cada cálculo con 1 segundo de diferencia
    });
  }

  // Ejecutar un cálculo específico
  runCalculation(operation, params) {
    console.log(`\n🔢 Ejecutando: ${operation}`);
    console.log(`📝 Parámetros:`, params);

    const request = {
      jsonrpc: "2.0",
      id: this.requestId++,
      method: "tools/call",
      params: {
        name: operation.toLowerCase(),
        arguments: params
      }
    };
    
    this.sendRequest(request);
  }

  // Detener el servidor
  stopServer() {
    if (this.serverProcess) {
      console.log('\n🛑 Deteniendo servidor...');
      this.serverProcess.kill();
    }
  }
}

// Función principal
async function main() {
  const client = new MCPCalculatorClient();
  
  // Manejar cierre limpio
  process.on('SIGINT', () => {
    console.log('\n👋 Cerrando cliente...');
    client.stopServer();
    process.exit(0);
  });

  // Iniciar el cliente
  client.startServer();
}

// Ejecutar si es el archivo principal
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export default MCPCalculatorClient;
