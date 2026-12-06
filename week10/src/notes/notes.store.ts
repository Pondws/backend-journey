import { readFile, writeFile, mkdir } from "node:fs/promises"
import path from "node:path";

export type Note = { id: number; text: string; done: boolean; createdAt: string };

const filePath = path.join(import.meta.dirname, "..", "..", "data", "notes.json");

export async function loadNotes(): Promise<Note[]> {
  try {
    const text = await readFile(filePath, "utf-8")
    if (text.trim() === "") return []
    const data = JSON.parse(text) as Note[]
    return data
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function saveNotes(notes: Note[]): Promise<void> {
  // TODO: mkdir โฟลเดอร์ data (recursive: true) แล้ว writeFile
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(notes, null, 2));
}
