const fs = require('fs');
const path = require('path');

// Paths to yargs package.json files that need to be fixed
const yargsPaths = [
    path.join(__dirname, 'node_modules', 'yargs', 'package.json'),
    path.join(__dirname, 'node_modules', 'laravel-mix', 'node_modules', 'yargs', 'package.json')
];

yargsPaths.forEach(filePath => {
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        // Remove the "type": "module" line
        content = content.replace(/  "type": "module",\r?\n/g, '');
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed: ${filePath}`);
    }
});

console.log('Yargs compatibility fix applied successfully!');
