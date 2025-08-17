#!/usr/bin/env python3

"""
Cliente MCP - Python
====================

Este ejemplo muestra cómo conectarte a tu servidor MCP Calculator
desde una aplicación Python usando el protocolo JSON-RPC.
"""

import json
import subprocess
import time
import threading
import queue

class MCPClient:
    def __init__(self, server_path):
        self.server_path = server_path
        self.process = None
        self.message_id = 1
        self.pending_requests = {}
        self.response_queue = queue.Queue()
        
    def initialize(self):
        """Inicializar conexión con el servidor MCP"""
        print("🚀 Inicializando cliente MCP...")
        
        # Iniciar el proceso del servidor MCP
        self.process = subprocess.Popen(
            ['node', self.server_path],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            bufsize=1
        )
        
        # Iniciar thread para leer respuestas
        self.reader_thread = threading.Thread(target=self._read_responses)
        self.reader_thread.daemon = True
        self.reader_thread.start()
        
        # Enviar mensaje de inicialización
        init_message = {
            "jsonrpc": "2.0",
            "id": self.message_id,
            "method": "initialize",
            "params": {
                "protocolVersion": "2024-11-05",
                "capabilities": {
                    "tools": {}
                },
                "clientInfo": {
                    "name": "Python Client",
                    "version": "1.0.0"
                }
            }
        }
        
        self.send_message(init_message)
        self.message_id += 1
        
        # Enviar notificación de inicialización
        initialized_message = {
            "jsonrpc": "2.0",
            "method": "notifications/initialized",
            "params": {}
        }
        
        self.send_message(initialized_message)
        print("✅ Cliente MCP inicializado correctamente")
        
    def send_message(self, message):
        """Enviar mensaje JSON-RPC al servidor"""
        message_str = json.dumps(message) + '\n'
        print(f"📤 Enviando: {message}")
        self.process.stdin.write(message_str)
        self.process.stdin.flush()
        
    def _read_responses(self):
        """Thread para leer respuestas del servidor"""
        while True:
            try:
                line = self.process.stdout.readline()
                if not line:
                    break
                    
                line = line.strip()
                if not line:
                    continue
                    
                response = json.loads(line)
                print(f"📨 Respuesta: {response}")
                
                # Si es una respuesta con ID, procesarla
                if 'id' in response:
                    if response['id'] in self.pending_requests:
                        self.pending_requests[response['id']] = response
                        
            except Exception as e:
                print(f"❌ Error leyendo respuesta: {e}")
                break
                
    def call_tool(self, name, arguments):
        """Llamar una herramienta del servidor"""
        message = {
            "jsonrpc": "2.0",
            "id": self.message_id,
            "method": "tools/call",
            "params": {
                "name": name,
                "arguments": arguments
            }
        }
        
        self.send_message(message)
        self.message_id += 1
        
        # Esperar respuesta
        time.sleep(0.5)
        return self.pending_requests.get(message['id'])
        
    def list_tools(self):
        """Listar herramientas disponibles"""
        message = {
            "jsonrpc": "2.0",
            "id": self.message_id,
            "method": "tools/list"
        }
        
        self.send_message(message)
        self.message_id += 1
        
        # Esperar respuesta
        time.sleep(0.5)
        return self.pending_requests.get(message['id'])
        
    def close(self):
        """Cerrar conexión"""
        if self.process:
            self.process.terminate()
            self.process.wait()

def main():
    """Función principal de ejemplo"""
    client = MCPClient('./build/index.js')
    
    try:
        # 1. Inicializar conexión
        client.initialize()
        time.sleep(1)
        
        # 2. Listar herramientas
        print("\n📋 Listando herramientas disponibles...")
        tools = client.list_tools()
        print(f"Herramientas: {tools}")
        
        # 3. Probar operaciones de calculadora
        print("\n🧮 Probando operaciones de calculadora...")
        
        # Suma
        add_result = client.call_tool('add', {'a': 15, 'b': 25})
        print(f"15 + 25 = {add_result}")
        
        # Multiplicación
        multiply_result = client.call_tool('multiply', {'a': 6, 'b': 7})
        print(f"6 × 7 = {multiply_result}")
        
        # División
        divide_result = client.call_tool('divide', {'a': 100, 'b': 4})
        print(f"100 ÷ 4 = {divide_result}")
        
        # Chat
        chat_result = client.call_tool('chat', {'query': 'Hello from Python!'})
        print(f"Chat: {chat_result}")
        
        print("\n✅ Todas las operaciones completadas exitosamente!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    main()
