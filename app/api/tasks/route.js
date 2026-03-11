import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// For a free deployed app, we'll use a simple JSON file.
// For cross-device sync, you'd swap this for a database like
// Vercel KV, Supabase, or Firebase — see the guide for details.

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "tasks.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify([]));
  }
}

function readTasks() {
  ensureDataDir();
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

function writeTasks(tasks) {
  ensureDataDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

export async function GET() {
  const tasks = readTasks();
  return NextResponse.json(tasks);
}

export async function POST(request) {
  const body = await request.json();
  const tasks = readTasks();

  if (body.action === "add") {
    tasks.push(body.task);
  } else if (body.action === "toggle") {
    const t = tasks.find((t) => t.id === body.id);
    if (t) t.done = !t.done;
  } else if (body.action === "delete") {
    const idx = tasks.findIndex((t) => t.id === body.id);
    if (idx !== -1) tasks.splice(idx, 1);
  } else if (body.action === "updateNote") {
    const t = tasks.find((t) => t.id === body.id);
    if (t) t.note = body.note;
  } else if (body.action === "updateDate") {
    const t = tasks.find((t) => t.id === body.id);
    if (t) t.date = body.date;
  } else if (body.action === "clearDone") {
    const filtered = tasks.filter(
      (t) => !(t.done && t.date === body.date)
    );
    writeTasks(filtered);
    return NextResponse.json(filtered);
  } else if (body.action === "moveOverdue") {
    const today = body.today;
    tasks.forEach((t) => {
      if (!t.done && t.date < today) {
        t.date = today;
      }
    });
  } else if (body.action === "replace") {
    writeTasks(body.tasks);
    return NextResponse.json(body.tasks);
  }

  writeTasks(tasks);
  return NextResponse.json(tasks);
}
