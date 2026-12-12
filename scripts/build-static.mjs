import { execFileSync } from 'node:child_process';
import { existsSync, renameSync } from 'node:fs';

const api = 'app/api';
const parked = 'app/_api_parked';
if (existsSync(api)) renameSync(api, parked);
try {
  execFileSync('npx', ['next', 'build'], { stdio: 'inherit', env: { ...process.env, STATIC_EXPORT: '1' } });
} finally {
  if (existsSync(parked)) renameSync(parked, api);
}
