# 📚 Ejemplos de Clientes MCP

Esta carpeta contiene ejemplos de cómo conectarte a tu servidor MCP Calculator desde diferentes aplicaciones y lenguajes.

## 🎯 ¿Qué encontrarás aquí?

### **1. Cliente JavaScript Completo** (`client-example.js`)
- Cliente completo con clase `MCPClient`
- Manejo de promesas y respuestas asíncronas
- Ejemplo de uso en aplicaciones Node.js
- **Uso:** `node examples/client-example.js`

### **2. Cliente Simple** (`simple-client.js`)
- Ejemplo básico de comunicación JSON-RPC
- Muestra la secuencia completa de mensajes
- Ideal para entender el protocolo MCP
- **Uso:** `node examples/simple-client.js`

### **3. Cliente Python** (`python-client.py`)
- Ejemplo de cliente en Python
- Usa subprocess para comunicarse con el servidor
- Manejo de threads para respuestas asíncronas
- **Uso:** `python3 examples/python-client.py`

## 🔄 Secuencia de Comunicación MCP

Todos los ejemplos siguen esta secuencia estándar:

### **1. Inicialización**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": { "tools": {} },
    "clientInfo": {
      "name": "Mi Cliente",
      "version": "1.0.0"
    }
  }
}
```

### **2. Notificación de Inicialización**
```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized",
  "params": {}
}
```

### **3. Listar Herramientas**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list"
}
```

### **4. Llamar Herramienta**
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "add",
    "arguments": {
      "a": 10,
      "b": 20
    }
  }
}
```

## 🚀 Cómo usar los ejemplos

### **Prerrequisitos:**
1. Asegúrate de que tu servidor MCP esté compilado:
   ```bash
   npm run build:full
   ```

2. Verifica que el archivo `build/index.js` existe

### **Ejecutar ejemplos:**

#### **JavaScript Simple:**
```bash
node examples/simple-client.js
```

#### **JavaScript Completo:**
```bash
node examples/client-example.js
```

#### **Python:**
```bash
python3 examples/python-client.py
```

## 📋 Funciones disponibles para probar

### **Operaciones matemáticas:**
- `add(a, b)` - Suma dos números
- `subtract(a, b)` - Resta dos números
- `multiply(a, b)` - Multiplica dos números
- `divide(a, b)` - Divide dos números

### **Herramientas adicionales:**
- `help()` - Muestra información de ayuda
- `chat(query)` - Simula un chatbot simple

### **Recursos:**
- `greeting://{name}` - Genera un saludo personalizado

## 🔧 Personalización

### **Cambiar la ruta del servidor:**
En cada ejemplo, puedes cambiar la ruta del servidor:

```javascript
// JavaScript
const client = new MCPClient('./build/index.js');
```

```python
# Python
client = MCPClient('./build/index.js')
```

### **Agregar nuevas operaciones:**
Puedes agregar más llamadas a herramientas modificando los ejemplos:

```javascript
// Ejemplo de nueva operación
const result = await client.callTool('multiply', { a: 5, b: 6 });
console.log('5 × 6 =', result);
```

## 🐛 Troubleshooting

### **Error: "Cannot find module"**
- Asegúrate de que el servidor esté compilado: `npm run build:full`
- Verifica que la ruta al archivo `build/index.js` sea correcta

### **Error: "Connection closed"**
- El servidor puede estar tardando en iniciar
- Agrega un delay antes de enviar mensajes
- Verifica que no haya otro proceso usando el servidor

### **No se reciben respuestas**
- Verifica que el servidor esté funcionando: `npm run inspector`
- Revisa los logs de error del servidor
- Asegúrate de que el formato JSON sea correcto

## 📖 Recursos adicionales

- [Documentación oficial de MCP](https://modelcontextprotocol.io/)
- [Especificación del protocolo](https://spec.modelcontextprotocol.io/)
- [SDK de MCP para TypeScript](https://github.com/modelcontextprotocol/sdk-typescript)

---

**¡Usa estos ejemplos como base para integrar tu servidor MCP en tus aplicaciones! 🎉**
