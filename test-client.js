#!/usr/bin/env node

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🧮 Cliente de prueba para MCP Calculator Server\n');

// Iniciar el servidor MCP
const serverPath = join(__dirname, 'build', 'index.js');
console.log(`📂 Ruta del servidor: ${serverPath}`);

const server = spawn('node', [serverPath], {
  stdio: ['pipe', 'pipe', 'pipe']
});

// Configurar listeners
server.stdout.on('data', (data) => {
  const response = data.toString().trim();
  if (response) {
    console.log('📥 Servidor:', response);
  }
});

server.stderr.on('data', (data) => {
  console.log('⚠️  Error:', data.toString());
});

server.on('close', (code) => {
  console.log(`🔴 Servidor cerrado (código: ${code})`);
});

// Función para enviar mensajes al servidor
function sendMessage(message) {
  const jsonMessage = JSON.stringify(message) + '\n';
  console.log('📤 Enviando:', jsonMessage.trim());
  server.stdin.write(jsonMessage);
}

// Handshake inicial
console.log('🤝 Enviando handshake inicial...');
sendMessage({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2024-11-05",
    capabilities: {
      tools: {}
    },
    clientInfo: {
      name: "Test Client",
      version: "1.0.0"
    }
  }
});

// Esperar un poco y enviar notificación de inicialización
setTimeout(() => {
  console.log('✅ Enviando notificación de inicialización...');
  sendMessage({
    jsonrpc: "2.0",
    method: "notifications/initialized",
    params: {}
  });
}, 1000);

// Esperar y listar herramientas
setTimeout(() => {
  console.log('🛠️  Solicitando lista de herramientas...');
  sendMessage({
    jsonrpc: "2.0",
    id: 2,
    method: "tools/list"
  });
}, 2000);

// Esperar y hacer un cálculo de prueba
setTimeout(() => {
  console.log('🧮 Probando cálculo de suma...');
  sendMessage({
    jsonrpc: "2.0",
    id: 3,
    method: "tools/call",
    params: {
      name: "add",
      arguments: {
        a: 15,
        b: 25
      }
    }
  });
}, 4000);

// Cerrar después de 6 segundos
setTimeout(() => {
  console.log('\n👋 Cerrando cliente de prueba...');
  server.kill();
  process.exit(0);
}, 6000);

// Manejar Ctrl+C
process.on('SIGINT', () => {
  console.log('\n🛑 Interrumpido por el usuario');
  server.kill();
  process.exit(0);
});
