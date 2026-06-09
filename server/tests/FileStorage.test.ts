import { readJSON, writeJSON } from '../src/services/FileStorage.ts';
import fs from 'fs/promises';

const testFilePath = './temp_test.json';

describe('FileStorage service', () => {
    afterEach(async () => {
        try {
            await fs.unlink(testFilePath);
        } catch {
            // Ignore if file doesn't exist
        }
    });

    it('should write data to JSON file and read it back correctly', async () => {
        const testData = { name: "Test User", age: 30 };
        await writeJSON(testFilePath, testData);

        const readData = await readJSON<typeof testData>(testFilePath);
        expect(readData).toEqual(testData);
    });

    it('should return empty array if file does not exist', async () => {
        const readData = await readJSON<any[]>('non_existent_file.json');
        expect(readData).toEqual([]);
    });
});
