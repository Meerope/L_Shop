import fs from "fs/promises";

/**
 * Reads a JSON file and parses its contents.
 * Returns an empty array/object if the file does not exist or cannot be read.
 * 
 * @template T - The type of data to be read.
 * @param {string} path - The absolute file path to the JSON file.
 * @returns {Promise<T>} A promise that resolves to the parsed JSON data.
 */
export async function readJSON<T>(path: string): Promise<T> {
    try {
        const data = await fs.readFile(path, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        return [] as unknown as T;
    }
}

/**
 * Writes data as a formatted JSON string to a file.
 * 
 * @template T - The type of data to be written.
 * @param {string} path - The absolute file path to the target JSON file.
 * @param {T} data - The data structure to serialize and write.
 * @returns {Promise<void>} A promise that resolves when the file is written.
 */
export async function writeJSON<T>(path: string, data: T): Promise<void> {
    await fs.writeFile(path, JSON.stringify(data, null, 2), "utf-8");
}
