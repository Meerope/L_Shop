import fs from "fs/promises";

export async function readJSON<T>(path: string): Promise<T> {
    try {
        const data = await fs.readFile(path, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        // If file doesn't exist or is empty, return empty array/object
        return [] as unknown as T;
    }
}

export async function writeJSON<T>(path: string, data: T): Promise<void> {
    await fs.writeFile(path, JSON.stringify(data, null, 2), "utf-8");
}
