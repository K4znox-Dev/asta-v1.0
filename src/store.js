import fs from 'node:fs';
import path from 'node:path';
const file = path.resolve('data/database.json');
const fresh = () => ({ groups: {}, users: {}, economy: {}, daily: {} });
export function loadDB() {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(fresh(), null, 2));
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fresh(); }
}
export const db = loadDB();
export function saveDB() { fs.writeFileSync(file, JSON.stringify(db, null, 2)); }
export function groupData(id) { return db.groups[id] ??= { prefix: process.env.PREFIX || '!', welcome: false, games: true }; }
export function userData(id) { return db.users[id] ??= { coins: 0, xp: 0, messages: 0 }; }
