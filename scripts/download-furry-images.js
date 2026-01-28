const fs = require('fs');
const path = require('path');
const https = require('https');
const { URL } = require('url');

const API_BASE = 'https://api.furry.ist/furry-img/';
const DOWNLOAD_DIR = path.join(__dirname, '../public/images');
const MAX_CONSECUTIVE_DUPLICATES = 5; // Reduced to stop earlier if we keep hitting dupes
const MAX_TOTAL_DOWNLOADS = 30; // Hard limit to avoid "too many"
const DELAY_MS = 500; // Increased delay to be polite

const USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// Ensure directories exist
if (!fs.existsSync(path.join(DOWNLOAD_DIR, 'pc'))) fs.mkdirSync(path.join(DOWNLOAD_DIR, 'pc'), { recursive: true });
if (!fs.existsSync(path.join(DOWNLOAD_DIR, 'pe'))) fs.mkdirSync(path.join(DOWNLOAD_DIR, 'pe'), { recursive: true });

function makeRequest(url) {
    return new Promise((resolve, reject) => {
        const options = {
            headers: {
                'User-Agent': USER_AGENT
            }
        };
        
        https.get(url, options, (res) => {
            // Handle redirects
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                const redirectUrl = new URL(res.headers.location, url).toString();
                makeRequest(redirectUrl).then(resolve).catch(reject);
                return;
            }

            if (res.statusCode !== 200) {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => reject(new Error(`Status ${res.statusCode}: ${data.substring(0, 100)}`)));
                return;
            }

            resolve(res);
        }).on('error', reject);
    });
}

async function fetchJson(mode) {
    const res = await makeRequest(`${API_BASE}?format=json&mode=${mode}`);
    return new Promise((resolve, reject) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
            try {
                resolve(JSON.parse(data));
            } catch (e) {
                console.error("Failed to parse JSON:", data.substring(0, 100));
                reject(e);
            }
        });
    });
}

async function downloadFile(url, filepath) {
    const res = await makeRequest(url);
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        res.pipe(file);
        file.on('finish', () => {
            file.close(resolve);
        });
        file.on('error', (err) => {
            fs.unlink(filepath, () => reject(err));
        });
    });
}

async function downloadImages(type, mode) {
    console.log(`Starting download for ${type} (mode: ${mode})...`);
    let consecutiveDuplicates = 0;
    let totalDownloaded = 0;
    let totalSkipped = 0;

    const targetDir = path.join(DOWNLOAD_DIR, type);

    while (consecutiveDuplicates < MAX_CONSECUTIVE_DUPLICATES && totalDownloaded < MAX_TOTAL_DOWNLOADS) {
        try {
            const data = await fetchJson(mode);
            if (!data || !data.url || !data.filename) {
                console.log('Invalid data received, retrying...');
                continue;
            }

            const filename = data.filename;
            const filepath = path.join(targetDir, filename);

            if (fs.existsSync(filepath)) {
                console.log(`[SKIP] ${filename} already exists.`);
                consecutiveDuplicates++;
                totalSkipped++;
            } else {
                console.log(`[DOWN] Downloading ${filename}...`);
                await downloadFile(data.url, filepath);
                consecutiveDuplicates = 0; // Reset counter on new file
                totalDownloaded++;
            }

            // Sleep to be polite
            await new Promise(r => setTimeout(r, DELAY_MS));

        } catch (err) {
            console.error('Error:', err.message);
            await new Promise(r => setTimeout(r, 1000)); // Wait longer on error
        }
    }

    console.log(`Finished ${type}. Downloaded: ${totalDownloaded}, Skipped: ${totalSkipped}`);
}

async function main() {
    // Run sequentially to avoid rate limits or network congestion
    // await downloadImages('pc', 'large'); // Skip PC for now as requested
    await downloadImages('pe', 'box');
}

main();
