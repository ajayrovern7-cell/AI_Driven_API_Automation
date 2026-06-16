const fs = require('fs');
const path = require('path');

const trelloDir = path.join(__dirname, '../tests/trello');
if (!fs.existsSync(trelloDir)) {
    console.error('Trello tests directory not found.');
    process.exit(1);
}

// Grab all spec files but ignore already grouped files
const files = fs.readdirSync(trelloDir).filter(f => 
    f.endsWith('.spec.ts') && 
    !f.includes('grouped') && 
    !f.includes('lifecycle')
);

let globalCounter = 1;
let consolidatedImports = `import { test, expect } from '@playwright/test';
import * as dotenv from 'dotenv';
import { testConfig } from '../../test-config';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

// Globally managed Base URL (Environment aware)
const getGlobalBaseUrl = (originalUrl: string) => {
  if (originalUrl.includes('trello')) return testConfig.trello?.baseUrl || 'https://api.trello.com/1';
  return testConfig.admin?.baseUrl || 'https://api.trello.com/1';
};
`;

let consolidatedBody = `\ntest.describe('Trello API - Consolidated Suite', () => {\n`;

for (const file of files) {
    const filePath = path.join(trelloDir, file);
    let content = fs.readFileSync(filePath, 'utf-8');
    
    const describeMatch = content.match(/test\.describe\(([`'])(.*?)\1, \(\) => \{([\s\S]*)\}\);/);
    
    let resourceName = file.replace('.spec.ts', '').replace(/^(test|trello)-/, '');
    let innerContent = '';

    if (describeMatch && describeMatch[2] && describeMatch[3]) {
        resourceName = describeMatch[2].replace(/ API[- ]Endpoints/i, '').trim();
        innerContent = describeMatch[3];
    } else {
        // Fallback for files without test.describe: extract from the first test(...)
        const firstTestIdx = content.indexOf('test(');
        if (firstTestIdx !== -1) {
            innerContent = content.substring(firstTestIdx);
        }
    }
        
    if (innerContent) {
        // Add TC numbers to tests
        // This regex robustly finds test titles, capturing the quote type to handle names with apostrophes.
        innerContent = innerContent.replace(/test\(\s*([`'])(.*?)\1\s*,\s*async/g, (match, quote, testName) => {
            if (testName.match(/^TC\d+:/)) return match; // Skip if already numbered
            const paddedCount = String(globalCounter++).padStart(3, '0');
            // Always use backticks for the new title to prevent syntax errors with apostrophes.
            return `test(\`TC${paddedCount}: ${testName.replace(/\\`/g, '`')}\`, async`;
        });
        
        consolidatedBody += `\n  // ==========================================\n`;
        consolidatedBody += `  // ${resourceName.toUpperCase()} OPERATIONS\n`;
        consolidatedBody += `  // ==========================================\n`;
        consolidatedBody += `  test.describe('${resourceName}', () => {${innerContent.trim()}});\n`;
    }
}

consolidatedBody += `\n});\n`;

const outputPath = path.join(trelloDir, 'trello-grouped.spec.ts');
fs.writeFileSync(outputPath, consolidatedImports + consolidatedBody);

// Clean up old individual files
files.forEach(f => {
    try {
        fs.unlinkSync(path.join(trelloDir, f));
    } catch (e) {
        // Ignore deletion errors
    }
});

console.log(`✅ Successfully consolidated ${files.length} Trello files into trello-grouped.spec.ts`);
console.log(`✅ Added sequential test numbers up to TC${String(globalCounter - 1).padStart(3, '0')}`);