#!/usr/bin/env node

/**
 * Bundle Analysis Script
 *
 * Analyzes the production build to check bundle sizes and provide optimization recommendations.
 * Run after building: npm run build && node scripts/analyze-bundle.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.join(__dirname, '../dist/assets');
const SIZE_LIMITS = {
  js: 500 * 1024, // 500 KB per JS chunk
  css: 100 * 1024, // 100 KB per CSS file
  total: 1000 * 1024, // 1 MB total initial load
};

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function analyzeBundle() {
  console.log('\n📦 Bundle Analysis\n');
  console.log('='.repeat(60));

  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ Build directory not found. Run `npm run build` first.');
    process.exit(1);
  }

  const files = fs.readdirSync(DIST_DIR);

  const jsFiles = files.filter(f => f.endsWith('.js'));
  const cssFiles = files.filter(f => f.endsWith('.css'));

  let totalJsSize = 0;
  let totalCssSize = 0;
  const warnings = [];

  console.log('\n📄 JavaScript Files:');
  console.log('-'.repeat(60));

  jsFiles.forEach(file => {
    const filePath = path.join(DIST_DIR, file);
    const stats = fs.statSync(filePath);
    const size = stats.size;
    totalJsSize += size;

    const status = size > SIZE_LIMITS.js ? '⚠️ ' : '✅';
    console.log(`${status} ${file.padEnd(40)} ${formatBytes(size)}`);

    if (size > SIZE_LIMITS.js) {
      warnings.push(
        `${file} exceeds recommended size (${formatBytes(size)} > ${formatBytes(SIZE_LIMITS.js)})`
      );
    }
  });

  console.log('\n🎨 CSS Files:');
  console.log('-'.repeat(60));

  cssFiles.forEach(file => {
    const filePath = path.join(DIST_DIR, file);
    const stats = fs.statSync(filePath);
    const size = stats.size;
    totalCssSize += size;

    const status = size > SIZE_LIMITS.css ? '⚠️ ' : '✅';
    console.log(`${status} ${file.padEnd(40)} ${formatBytes(size)}`);

    if (size > SIZE_LIMITS.css) {
      warnings.push(
        `${file} exceeds recommended size (${formatBytes(size)} > ${formatBytes(SIZE_LIMITS.css)})`
      );
    }
  });

  const totalSize = totalJsSize + totalCssSize;

  console.log('\n📊 Summary:');
  console.log('-'.repeat(60));
  console.log(
    `JavaScript:  ${formatBytes(totalJsSize)} (${jsFiles.length} files)`
  );
  console.log(
    `CSS:         ${formatBytes(totalCssSize)} (${cssFiles.length} files)`
  );
  console.log(`Total:       ${formatBytes(totalSize)}`);

  const totalStatus = totalSize > SIZE_LIMITS.total ? '⚠️ ' : '✅';
  console.log(
    `\n${totalStatus} Initial Load: ${formatBytes(totalSize)} / ${formatBytes(SIZE_LIMITS.total)}`
  );

  if (warnings.length > 0) {
    console.log('\n⚠️  Warnings:');
    console.log('-'.repeat(60));
    warnings.forEach(warning => console.log(`  • ${warning}`));
  }

  console.log('\n💡 Recommendations:');
  console.log('-'.repeat(60));

  if (totalSize > SIZE_LIMITS.total) {
    console.log('  • Consider further code splitting');
    console.log('  • Review and remove unused dependencies');
    console.log('  • Enable tree-shaking for all imports');
  } else {
    console.log('  ✅ Bundle size is within recommended limits!');
  }

  if (
    jsFiles.some(
      f =>
        f.includes('vendor') &&
        fs.statSync(path.join(DIST_DIR, f)).size > 300 * 1024
    )
  ) {
    console.log(
      '  • Large vendor bundle detected - consider splitting further'
    );
  }

  console.log('\n' + '='.repeat(60) + '\n');

  // Exit with error code if total size exceeds limit
  if (totalSize > SIZE_LIMITS.total * 1.5) {
    console.error('❌ Bundle size significantly exceeds limits!');
    process.exit(1);
  }
}

try {
  analyzeBundle();
} catch (error) {
  console.error('Error analyzing bundle:', error);
  process.exit(1);
}
