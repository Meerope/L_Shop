import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbDir = path.resolve(__dirname, '../../../database');

const files = [
  'users.json',
  'products.json',
  'basket.json',
  'delivery.json'
];

async function init() {
  try {
    await fs.mkdir(dbDir, { recursive: true });
    
    for (const file of files) {
      const filePath = path.join(dbDir, file);
      try {
        await fs.access(filePath);
      } catch {
        await fs.writeFile(filePath, '[]');
        console.log(`Created ${file}`);
      }
    }
  } catch (error) {
    console.error('Init failed:', error);
  }
}

init();
