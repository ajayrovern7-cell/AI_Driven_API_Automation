const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const { exec } = require('child_process');
require('dotenv').config();

// Initialize the Gemini Client — support both GEMINI_API_KEY and API_KEY env vars
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });

// Try multiple locations for test-results.json
let REPORT_PATH = path.join(__dirname, '../test-results.json');
if (!fs.existsSync(REPORT_PATH)) {
  REPORT_PATH = path.join(__dirname, '../playwright-report/test-results.json');
}

// The Master Review Prompt
const SYSTEM_PROMPT = `
You are an expert Senior SDET managing an enterprise Playwright API framework. 
A test has just failed in the CI/CD pipeline. 

Your job is to act as a Triage Agent and Self-Healing Engine. I will provide you with:
1. The failing Playwright Test Code (.spec.ts).
2. The Error Log (including the HTTP Status Code, Request Payload, and Server Response).

Analyze the failure and categorize it into one of two buckets:
- BUCKET A (Test Automation Failure): The test failed because the automation is brittle (e.g., hardcoded IDs expired, missing headers, bad JSON parsing).
- BUCKET B (Application Bug): The test code is perfect, but the server returned a legitimate error (e.g., 500 Internal Server Error, 404 Not Found).

Format your response EXACTLY using the following markdown structure:

### 🪣 Categorization: [BUCKET A or BUCKET B]
**Issue Type:** [Automation Issue / Application Bug]
**Root Cause:** [1-2 sentences explaining why it failed]

### 🛠️ Action Required
[If BUCKET A: Provide the FULLY CORRECTED, drop-in replacement code for the entire .spec.ts file inside a SINGLE code block. You MUST output the complete file contents without omitting any imports or parts of the file. Do NOT use placeholders like "// ...rest of code". List the exact changes made outside of the code block.]
[If BUCKET B: Write a highly technical bug report summary (Endpoint, Expected vs Actual, Details) that can be copy-pasted to the backend team. DO NOT provide fixed test code.]
`;

// Helper: Recursively traverse a suite (and its nested suites) to find failures
function traverseSuite(suite, failures) {
    // Check specs at this level
    suite.specs?.forEach(spec => {
        spec.tests?.forEach(test => {
            test.results?.forEach(result => {
                if (result.status === 'unexpected' || result.status === 'failed') {
                    failures.push({
                        title: spec.title,
                        file: spec.file,
                        error: result.error?.message || result.error?.stack || 'Unknown Error'
                    });
                }
            });
        });
    });

    // Recurse into nested suites
    suite.suites?.forEach(nested => traverseSuite(nested, failures));
}

// Helper: Traverse Playwright JSON to find failures (handles nested suite structure)
function getFailedTests(reportData) {
    const failures = [];
    if (!reportData.suites) return failures;
    reportData.suites.forEach(suite => traverseSuite(suite, failures));
    return failures;
}

async function runTriage() {
    console.log('🤖 AI Triage Agent Initiated...');
    const runBackups = {};

    if (!fs.existsSync(REPORT_PATH)) {
        console.log('✅ No test-results.json found. Assuming all tests passed!');
        return;
    }

    const rawData = fs.readFileSync(REPORT_PATH, 'utf-8');
    let report;
    try {
        report = JSON.parse(rawData);
    } catch (parseError) {
        console.error('❌ Failed to parse test-results.json:', parseError.message);
        return;
    }
    
    const failedTests = getFailedTests(report);

    if (failedTests.length === 0) {
        console.log('✅ Pipeline Green: No failures detected in the JSON report.');
        return;
    }

    console.log(`🚨 Detected ${failedTests.length} failure(s). Consulting AI... \n`);

    const reportsDir = path.join(__dirname, '../reports');
    if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
    }

    // Automatically move any other existing reports from the root to the reports folder
    const otherReports = [
        'TEST_EXECUTION_REPORT.md',
        'YOUR_ERRORS_BUCKET_ANALYSIS.md'
    ];
    for (const file of otherReports) {
        const rootPath = path.join(__dirname, '../', file);
        const destPath = path.join(reportsDir, file);
        if (fs.existsSync(rootPath)) {
            fs.renameSync(rootPath, destPath);
            console.log(`🧹 Moved legacy report ${file} to reports/ directory.`);
        }
    }

    const reportPathOut = path.join(reportsDir, 'AI_TRIAGE_REPORT.md');
    let summaryReport = '# 🤖 AI Triage Failure Report\n\n';
    summaryReport += `*Generated on: ${new Date().toLocaleString()}*\n\n`;
    summaryReport += `**Total Failures Analyzed:** ${failedTests.length}\n\n---\n\n`;

    // Initialize HTML Report
    const htmlReportPathOut = path.join(reportsDir, 'AI_TRIAGE_REPORT.html');
    let htmlReport = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Triage Report</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; background: #f4f4f4; margin: 0; padding: 20px; }
        .container { max-width: 1000px; margin: auto; background: #fff; padding: 30px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        h1 { color: #2c3e50; text-align: center; border-bottom: 2px solid #eee; padding-bottom: 10px; }
        .summary { background: #e8f4f8; padding: 15px; border-radius: 5px; margin-bottom: 30px; text-align: center; font-size: 1.2em; border-left: 5px solid #3498db; }
        .card { border: 1px solid #ddd; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .card.bucket-a { border-left: 6px solid #f39c12; background: #fffdfa; }
        .card.bucket-b { border-left: 6px solid #e74c3c; background: #fffaf9; }
        .test-title { font-weight: bold; color: #c0392b; margin-top: 0; }
        .test-file { color: #7f8c8d; font-size: 0.9em; margin-bottom: 15px; font-family: monospace; background: #eee; padding: 4px 8px; border-radius: 4px; display: inline-block; }
        .ai-response { background: #fff; padding: 15px; border-radius: 5px; border: 1px solid #eee; white-space: pre-wrap; font-family: monospace; font-size: 0.95em; overflow-x: auto; }
        strong { color: #2c3e50; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🤖 AI Triage Failure Report</h1>
        <div class="summary">
            <strong>Generated on:</strong> ${new Date().toLocaleString()}<br>
            <strong>Total Failures Analyzed:</strong> ${failedTests.length}
        </div>
    `;

    for (const failure of failedTests) {
        console.log(`---------- TRIAGING: ${failure.title} ----------`);
        
        // Locate and read the actual broken test file
        // Playwright test files usually omit 'tests/' in the file path reported in the json
        let targetFilePath = failure.file;
        
        // Fallback if the path provided is not already absolute
        if (!path.isAbsolute(targetFilePath)) {
            targetFilePath = path.join(__dirname, '../tests', failure.file);
            if (!fs.existsSync(targetFilePath)) {
                targetFilePath = path.join(__dirname, '../', failure.file);
            }
        }

        let testCode = "Could not locate source code.";
        if (fs.existsSync(targetFilePath)) {
            testCode = fs.readFileSync(targetFilePath, 'utf-8');
        }

        // Construct the specific payload for this failure
        const promptContext = `
        FAILING TEST FILE: ${failure.file}
        
        ERROR LOG:
        ${failure.error}
        
        TEST CODE:
        ${testCode}
        `;

        try {
            const response = await ai.models.generateContent({
                model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
                contents: [
                    { role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\n' + promptContext }] }
                ],
                config: {
                    temperature: 0.2, // Keep it low for strict, analytical coding responses
                }
            });

            // Extract text from response
            const aiText = response.text;
            
            if (!aiText) {
                console.error(`❌ No response text received from AI for: ${failure.title}`);
                continue;
            }
            
            console.log(aiText);
            console.log('\n--------------------------------------------------\n');

            // --- SELF HEALING LOGIC ---
            if (aiText.includes('BUCKET A')) {
                console.log(`\n🩹 Self-Healing Triggered for: ${failure.file}`);
                
                const codeMatch = aiText.match(/```(?:typescript|ts|javascript|js)?\s*\n([\s\S]*?)\n```/);
                
                if (codeMatch && codeMatch[1]) {
                    const fixedCode = codeMatch[1].trim();
                    
                    runBackups[targetFilePath] = testCode;
                    
                    fs.writeFileSync(targetFilePath, fixedCode);
                    console.log(`✅ Successfully healed and overwritten: ${failure.file}`);
                } else {
                    console.log(`⚠️ Could not extract code block for auto-healing. Please review manually.`);
                }
            }
            // --------------------------

            // Append to the report markdown
            summaryReport += `## 🚨 Failed Test: ${failure.title}\n`;
            summaryReport += `**File:** \`${failure.file}\`\n\n`;
            summaryReport += `${aiText}\n\n---\n\n`;

            // Append to HTML Report
            let bucketClass = 'card';
            if (aiText.includes('BUCKET A')) bucketClass += ' bucket-a';
            else if (aiText.includes('BUCKET B')) bucketClass += ' bucket-b';
            
            // Helper function to escape HTML
            const escapeHtml = (text) => {
                const map = {
                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#039;'
                };
                return text.replace(/[&<>"']/g, char => map[char]);
            };

            let formattedAiText = aiText
                .replace(/```(?:typescript|ts|javascript|js)?\s*\n([\s\S]*?)\n```/g, (match, code) => {
                    return '<pre style="background: #f5f5f5; padding: 10px; border-radius: 4px; overflow-x: auto;"><code>' + escapeHtml(code) + '</code></pre>';
                })
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/### (.*)/g, '<h3>$1</h3>')
                .replace(/## (.*)/g, '<h2>$1</h2>');
            
            // Escape any remaining HTML special characters
            formattedAiText = escapeHtml(formattedAiText);
            formattedAiText = formattedAiText
                .replace(/&lt;strong&gt;(.*?)&lt;\/strong&gt;/g, '<strong>$1</strong>')
                .replace(/&lt;h3&gt;(.*?)&lt;\/h3&gt;/g, '<h3>$1</h3>')
                .replace(/&lt;h2&gt;(.*?)&lt;\/h2&gt;/g, '<h2>$1</h2>');

            htmlReport += `
        <div class="${bucketClass}">
            <h2 class="test-title">🚨 Failed Test: ${failure.title}</h2>
            <div class="test-file">File: ${failure.file}</div>
            <div class="ai-response">${formattedAiText}</div>
        </div>`;

        } catch (error) {
            console.error('❌ Failed to communicate with AI API:', error.message);
        }
    }

    fs.writeFileSync(reportPathOut, summaryReport);
    console.log(`\n💾 Full triage report saved to: AI_TRIAGE_REPORT.md\n`);
    
    htmlReport += `
    </div>
</body>
</html>`;
    fs.writeFileSync(htmlReportPathOut, htmlReport);
    console.log(`📊 Visual HTML triage report saved to: AI_TRIAGE_REPORT.html`);

    console.log(`\n${'='.repeat(70)}`);
    console.log(`📄 AI TRIAGE REPORT CONTENTS`);
    console.log(`${'='.repeat(70)}\n`);
    console.log(summaryReport);
    console.log(`${'='.repeat(70)}\n`);

    if (Object.keys(runBackups).length > 0) {
        const backupFile = path.join(__dirname, '../test-results/.latest-healing-backup.json');
        if (!fs.existsSync(path.dirname(backupFile))) {
             fs.mkdirSync(path.dirname(backupFile), { recursive: true });
        }
        fs.writeFileSync(backupFile, JSON.stringify(runBackups, null, 2));
        console.log(`💾 All pre-healed files saved to single backup: ${backupFile}`);
    }

    // Automatically open the HTML report in the browser
    console.log('🌐 Opening visual report in your browser...');
    const platform = process.platform;
    try {
        if (platform === 'darwin') exec(`open "${htmlReportPathOut}"`);
        else if (platform === 'win32') exec(`start "" "${htmlReportPathOut}"`);
        else exec(`xdg-open "${htmlReportPathOut}"`);
    } catch (err) {
        console.warn('⚠️ Could not automatically open browser. Please open manually:', htmlReportPathOut);
    }
}

// Execute
runTriage();