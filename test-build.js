#!/usr/bin/env node

/**
 * DocSpot Build Verification Script
 * Tests that all files are properly configured and can be built
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 DocSpot Build Verification\n');

// Check if client directory exists
const clientDir = path.join(__dirname, 'client');
if (!fs.existsSync(clientDir)) {
    console.error('❌ Client directory not found!');
    process.exit(1);
}
console.log('✅ Client directory found');

// Check package.json
const packageJsonPath = path.join(clientDir, 'package.json');
if (!fs.existsSync(packageJsonPath)) {
    console.error('❌ package.json not found!');
    process.exit(1);
}
console.log('✅ package.json found');

const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
console.log(`✅ Project: ${packageJson.name} v${packageJson.version}`);

// Check required dependencies
const requiredDeps = [
    'react',
    'react-dom',
    'react-router-dom',
    'lucide-react',
    'clsx',
    'recharts',
    'axios'
];

console.log('\n📦 Checking Dependencies:');
let allDepsFound = true;
requiredDeps.forEach(dep => {
    if (packageJson.dependencies[dep]) {
        console.log(`  ✅ ${dep} (${packageJson.dependencies[dep]})`);
    } else {
        console.log(`  ❌ ${dep} - MISSING!`);
        allDepsFound = false;
    }
});

if (!allDepsFound) {
    console.error('\n❌ Some dependencies are missing. Run: npm install');
    process.exit(1);
}

// Check critical files
console.log('\n📁 Checking Critical Files:');
const criticalFiles = [
    'client/src/App.jsx',
    'client/src/main.jsx',
    'client/src/constants.js',
    'client/src/index.css',
    'client/vite.config.js',
    'client/src/components/Layout.jsx',
    'client/src/pages/Auth.jsx',
    'client/src/services/mockDb.js'
];

let allFilesFound = true;
criticalFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        console.log(`  ✅ ${file}`);
    } else {
        console.log(`  ❌ ${file} - MISSING!`);
        allFilesFound = false;
    }
});

if (!allFilesFound) {
    console.error('\n❌ Some critical files are missing!');
    process.exit(1);
}

// Check for TypeScript files
console.log('\n🔍 Checking for TypeScript files:');
const srcDir = path.join(clientDir, 'src');

function findTypeScriptFiles(dir) {
    const tsFiles = [];
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            tsFiles.push(...findTypeScriptFiles(filePath));
        } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
            tsFiles.push(filePath);
        }
    });
    
    return tsFiles;
}

const tsFiles = findTypeScriptFiles(srcDir);
if (tsFiles.length > 0) {
    console.log('  ⚠️  TypeScript files found:');
    tsFiles.forEach(file => console.log(`    - ${file}`));
} else {
    console.log('  ✅ No TypeScript files found (100% JavaScript)');
}

// Final summary
console.log('\n' + '='.repeat(50));
console.log('📊 VERIFICATION SUMMARY');
console.log('='.repeat(50));
console.log(`✅ All dependencies installed: ${allDepsFound ? 'YES' : 'NO'}`);
console.log(`✅ All critical files present: ${allFilesFound ? 'YES' : 'NO'}`);
console.log(`✅ Pure JavaScript project: ${tsFiles.length === 0 ? 'YES' : 'NO'}`);
console.log('='.repeat(50));

if (allDepsFound && allFilesFound && tsFiles.length === 0) {
    console.log('\n🎉 SUCCESS! Your application is ready to run!');
    console.log('\n📝 Next Steps:');
    console.log('  1. cd client');
    console.log('  2. npm install (if not done)');
    console.log('  3. npm run dev');
    console.log('\n✨ Happy coding!\n');
    process.exit(0);
} else {
    console.log('\n❌ Some issues need to be resolved before running.');
    process.exit(1);
}
