// תצוגה מקדימה חיה בדפדפן: npm run preview  ← ואז לפתוח את הקישור שמודפס
import fs from 'node:fs';
import path from 'node:path';
import { serve, ROOT } from './serve.mjs';

const server = await serve(Number(process.env.PORT || 5173));
const port = server.address().port;
const built = fs.existsSync(path.join(ROOT, 'build'))
  ? fs.readdirSync(path.join(ROOT, 'build')).filter((d) => fs.existsSync(path.join(ROOT, 'build', d, 'timeline.json')))
  : [];
console.log('תצוגה מקדימה פועלת. פרקים שנבנו:');
for (const id of built) console.log(`  http://127.0.0.1:${port}/engine/player.html?ep=${encodeURIComponent(id)}`);
if (!built.length) console.log('  (אין עדיין – הריצו קודם: python3 tools/build.py episodes/<פרק> --no-render)');
