#!/usr/bin/env node

import { spawn } from 'child_process';
import { join } from 'path';

console.log('🧪 Testing Calculator MCP Application...\n');

// Start server in background
console.log('⚙️  Starting MCP server...');
const serverProcess = spawn('node', ['./build/index.js'], {
    stdio: 'pipe',
    detached: false
});

// Wait for server to start
setTimeout(async () => {
    try {
        console.log('🖥️  Starting client test...');
        
        // Start client
        const clientProcess = spawn('node', ['./build/client/client_example_typescript.js'], {
            stdio: 'inherit',
            detached: false
        });
        
        clientProcess.on('close', (code) => {
            console.log(`\n✅ Client completed with code ${code}`);
            serverProcess.kill();
            process.exit(code);
        });
        
    } catch (error) {
        console.error('❌ Error starting client:', error);
        serverProcess.kill();
        process.exit(1);
    }
}, 1000);

// Handle server errors
serverProcess.on('error', (error) => {
    console.error('❌ Server error:', error);
    process.exit(1);
});

// Handle process termination
process.on('SIGINT', () => {
    console.log('\n🛑 Stopping application...');
    serverProcess.kill();
    process.exit(0);
});
