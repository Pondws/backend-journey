// console.log("A");
// setTimeout(() => console.log("B"), 0);
// Promise.resolve().then(() => console.log("C"));
// console.log("D");
// (async () => {
//   console.log("E");
//   await null;
//   console.log("F");
// })();
// console.log("G");

// Output
// A
// D
// E
// G
// C
// F
// B

import { readFile, writeFile, mkdir } from "node:fs/promises"
import path from "node:path";

export type Note = { id: number; text: string; done: boolean; createdAt: string };

const filePath = path.join(import.meta.dirname, "data", "notes.json");
const [command, arg] = process.argv.slice(2);

const appName = process.env.APP_NAME ?? "Notes App";
const maxNotes = Number(process.env.MAX_NOTES ?? 10);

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

switch (command) {
  case "add": {
    if (!arg) {
      console.log("❌ กรุณาใส่ข้อความ เช่น: add \"ซื้อนม\"");
      break;
    }
    const notes = await loadNotes()
    if (notes.length >= maxNotes) {
      console.log(`❌ โน้ตเต็มแล้ว (สูงสุด ${maxNotes})`);
      break;
    }
    const newNote: Note = {
      id: Math.max(0, ...notes.map((n) => n.id)) + 1,
      text: arg,
      done: false,
      createdAt: new Date().toISOString()
    }

    notes.push(newNote)
    await saveNotes(notes)
    console.log(`✅ เพิ่มโน้ต #${newNote.id}: ${newNote.text}`);
    break
  }
  case "list": {
    const note = await loadNotes()
    console.log(`📒 ${appName}`)
    if (note.length === 0) {
      console.log("ยังไม่มีโน้ต")
      break
    }
    note.forEach((note) => {
      const mark = note.done ? "x" : " "
      console.log(`${note.id}. [${mark}] ${note.text}`)
    })
    break
  }
  case "done": {
    const id = Number(arg)
    if (!arg || Number.isNaN(id)) {
      console.log("❌ กรุณาใส่ id เป็นตัวเลข เช่น: done 1");
      break;
    };

    const notes: Note[] = await loadNotes();
    const note = notes.find((n) => n.id === id);

    if (!note) {
      console.log(`❌ ไม่พบโน้ต #${id}`);
      break;
    }

    note.done = true;
    await saveNotes(notes);
    console.log(`✅ ทำเสร็จแล้ว: ${note.text}`);
    break
  }
  default:
    console.log("คำสั่งที่ใช้ได้: add <ข้อความ> | list | done <id>");
}
