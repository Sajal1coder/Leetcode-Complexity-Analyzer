const fs = require('fs');
const path = require('path');
const https = require('https');
const { promisify } = require('util');
const stream = require('stream');

const pipeline = promisify(stream.pipeline);

const VERSION = '0.20.8';
const BASE_URL = 'https://cdn.jsdelivr.net/npm/tree-sitter';
const LANGUAGES = ['javascript'];

async function downloadFile(url, dest) {
    console.log(`Downloading ${url} to ${dest}...`);
    const dir = path.dirname(dest);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    
    const response = await new Promise((resolve, reject) => {
        const req = https.get(url, resolve);
        req.on('error', reject);
    });

    if (response.statusCode !== 200) {
        throw new Error(`Failed to download ${url}: ${response.statusCode} ${response.statusMessage}`);
    }

    const fileStream = fs.createWriteStream(dest);
    await pipeline(response, fileStream);
    console.log(`Downloaded ${url} to ${dest}`);
}

async function main() {
    try {
        // Create libs directory if it doesn't exist
        const libsDir = path.join(__dirname, 'libs', 'tree-sitter');
        if (!fs.existsSync(libsDir)) {
            fs.mkdirSync(libsDir, { recursive: true });
        }

        // Download main tree-sitter files
        await downloadFile(
            `${BASE_URL}@${VERSION}/tree-sitter.js`,
            path.join(libsDir, 'tree-sitter.js')
        );

        await downloadFile(
            `${BASE_URL}@${VERSION}/tree-sitter.wasm`,
            path.join(libsDir, 'tree-sitter.wasm')
        );

        // Download language wasm files
        for (const lang of LANGUAGES) {
            await downloadFile(
                `${BASE_URL}-${lang}@latest/tree-sitter-${lang}.wasm`,
                path.join(libsDir, `tree-sitter-${lang}.wasm`)
            );
        }

        console.log('All files downloaded successfully!');
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

main();
