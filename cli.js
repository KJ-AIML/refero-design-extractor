#!/usr/bin/env node
/**
 * Extract the copyable DESIGN.md block from a Refero Styles page.
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CORE_SECTIONS = [
  'Tokens — Colors',
  'Tokens — Typography',
  'Tokens — Spacing & Shapes',
  'Components',
  "Do's and Don'ts",
  'Surfaces',
  'Imagery',
  'Layout',
  'Agent Prompt Guide',
];

function fetch(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https:') ? https : http;
    const req = client.get(url, {
      headers: {
        'User-Agent': 'Refero Design Extractor/1.0',
        'Accept': 'text/html,application/xhtml+xml',
      },
      timeout: 30000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return fetch(new URL(res.headers.location, url).href).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      let data = '';
      res.setEncoding('utf8');
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    });
    req.on('error', reject);
    req.on('timeout', () => reject(new Error('Request timeout')));
  });
}

function unescapeHtml(str) {
  const entities = {
    '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&mdash;': '—',
  };
  return str.replace(/&(?:amp|lt|gt|quot|#39|mdash);/g, match => entities[match] || match);
}

function extractDesignMarkdown(pageHtml) {
  const patterns = [
    /<code[^>]*>\s*(# [^<\n]+(?:—|-)\s*Style Reference.*?)<\/code>/s,
    /<code[^>]*>\s*(# [^<\n]+Style Reference.*?)<\/code>/s,
  ];

  for (const pattern of patterns) {
    const regex = new RegExp(pattern.source, 'gs');
    const matches = [...pageHtml.matchAll(regex)];
    if (matches.length > 0) {
      const candidates = matches.map(m => unescapeHtml(m[1]).trim());
      return candidates.reduce((a, b) => a.length > b.length ? a : b);
    }
  }

  throw new Error('Could not find the DESIGN.md code block in this Refero page.');
}

function validate(markdown) {
  return CORE_SECTIONS.filter(section => !markdown.includes(section));
}

function printHelp() {
  console.log(`
Usage: refero-design-extractor <url> [options]

Extract the DESIGN.md block from a Refero Styles page.

Arguments:
  url                    Refero style URL, e.g. https://styles.refero.design/style/<id>

Options:
  -o, --output <file>    Write to a file instead of stdout
  -f, --force            Overwrite existing output file
  -h, --help             Show this help message

Examples:
  npx refero-design-extractor https://styles.refero.design/style/abc123 -o design.md
  npx refero-design-extractor https://styles.refero.design/style/abc123 --stdout
`);
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    printHelp();
    process.exit(args.length === 0 ? 1 : 0);
  }

  const url = args[0];
  const outputIndex = args.findIndex(a => a === '-o' || a === '--output');
  const outputPath = outputIndex !== -1 ? args[outputIndex + 1] : null;
  const force = args.includes('-f') || args.includes('--force');
  const stdout = args.includes('--stdout') || (!outputPath && args.length === 1);

  if (!url.includes('styles.refero.design/style/')) {
    console.error('Warning: URL does not look like a Refero style page.');
  }

  try {
    const pageHtml = await fetch(url);
    const markdown = extractDesignMarkdown(pageHtml);
    const missing = validate(markdown);

    if (missing.length > 0) {
      console.error('Warning: extracted Markdown is missing expected sections:', missing.join(', '));
    }

    if (stdout) {
      console.log(markdown);
    }

    if (outputPath) {
      if (fs.existsSync(outputPath) && !force) {
        console.error(`Error: ${outputPath} already exists. Use --force to overwrite.`);
        process.exit(2);
      }
      fs.writeFileSync(outputPath, markdown + '\n', 'utf8');
      console.error(`Wrote ${outputPath}`);
    }

    process.exit(0);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main();
