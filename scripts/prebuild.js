import fs from 'fs';
import path from 'path';

function getDirs(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const full = path.join(dir, file);
    try {
      const stat = fs.statSync(full);
      if (stat && stat.isDirectory()) {
        results.push(full);
        results = results.concat(getDirs(full));
      }
    } catch {}
  }
  return results;
}

const appDirs = getDirs('src/app');
for (const d of appDirs) {
  const rel = path.relative('src/app', d);
  fs.mkdirSync(path.join('.next/server/app', rel), { recursive: true });
  fs.mkdirSync(path.join('.next/types/app', rel), { recursive: true });
  fs.mkdirSync(path.join('.next/static/chunks/app', rel), { recursive: true });
}
console.log(`Prebuild: Ensured build directories for ${appDirs.length} app routes.`);
