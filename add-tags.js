const fs = require('fs');
const path = require('path');

function getTag(method) {
    switch (method.toUpperCase()) {
        case 'POST': return '@Create';
        case 'GET': return '@Read';
        case 'PUT':
        case 'PATCH': return '@Update';
        case 'DELETE': return '@Delete';
        default: return '';
    }
}

function processDirectory(dirPath) {
    const files = fs.readdirSync(dirPath);
    for (const file of files) {
        const fullPath = path.join(dirPath, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDirectory(fullPath);
        } else if (file.endsWith('.spec.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            
            // Extract the method to figure out the tag
            const methodMatch = content.match(/"method":\s*"([^"]+)"/);
            if (methodMatch) {
                const method = methodMatch[1];
                const tag = getTag(method);
                
                if (tag) {
                    // Check if tag is already there to avoid duplicates
                    if (!content.includes(tag)) {
                        // Replace the standard test strings
                        // `[POSITIVE] ${apiConfig.method} ${apiConfig.endpoint}` -> `[POSITIVE] ${apiConfig.method} ${apiConfig.endpoint} @Tag`
                        content = content.replace(/\$\{apiConfig\.endpoint\}(.*?)`, async/g, `\${apiConfig.endpoint}$1 ${tag}\`, async`);
                        fs.writeFileSync(fullPath, content);
                        console.log(`✅ Tagged ${file} with ${tag}`);
                    }
                }
            }
        }
    }
}

processDirectory('./tests');
console.log('🎉 All existing tests tagged with CRUD labels!');