#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync, mkdirSync } from 'fs';

console.log('🔨 Building Calculator MCP Application...\n');

try {
    // Ensure build directory exists
    if (!existsSync('build')) {
        mkdirSync('build');
        console.log('📁 Created build directory');
    }

    // Build server
    console.log('⚙️  Building server...');
    execSync('npx tsc --project tsconfig.json', { stdio: 'inherit' });
    console.log('✅ Server built successfully');

    // Build client
    console.log('🖥️  Building client...');
    if (!existsSync('build/client')) {
        mkdirSync('build/client', { recursive: true });
    }
    execSync('npx tsc client/client_example_typescript.ts --outDir build/client --target ES2022 --module Node16 --moduleResolution Node16 --strict --esModuleInterop --skipLibCheck', { stdio: 'inherit' });
    console.log('✅ Client built successfully');

    console.log('\n🎉 Build completed successfully!');
    console.log('\n📋 Available commands:');
    console.log('  npm run start:server    - Start the MCP server');
    console.log('  npm run start:client    - Start the TypeScript client');
    console.log('  npm run test-client-typescript - Build and test the client');
    console.log('  npm run inspector       - Run MCP inspector');

} catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
}
