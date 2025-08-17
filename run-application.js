#!/usr/bin/env node

import { execSync, spawn } from 'child_process';

console.log('🚀 Starting Calculator MCP Application...\n');

try {
    // 1. Build the application
    console.log('🔨 Building application...');
    execSync('node build-script.js', { stdio: 'inherit' });
    
    console.log('\n🎉 Build completed! Starting application...\n');
    
    // 2. Start the server
    console.log('⚙️  Starting MCP server...');
    const serverProcess = spawn('node', ['./build/index.js'], {
        stdio: 'inherit',
        detached: false
    });
    
    // Wait a moment for server to start
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 3. Start the client
    console.log('\n🖥️  Starting TypeScript client...');
    const clientProcess = spawn('node', ['./build/client/client_example_typescript.js'], {
        stdio: 'inherit',
        detached: false,
        cwd: process.cwd()
    });
    
    // Handle process termination
    serverProcess.on('close', (code) => {
        console.log(`\n❌ Server process exited with code ${code}`);
        clientProcess.kill();
        process.exit(code);
    });
    
    clientProcess.on('close', (code) => {
        console.log(`\n✅ Client process completed with code ${code}`);
        serverProcess.kill();
        process.exit(code);
    });
    
} catch (error) {
    console.error('❌ Failed to start application:', error.message);
    process.exit(1);
}
