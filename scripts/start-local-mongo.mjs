import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
const dbPath = resolve('.local/mongodb');
mkdirSync(dbPath, { recursive: true });
const child = spawn(
  process.env.MONGOD_BINARY || 'mongod',
  ['--dbpath', dbPath, '--bind_ip', '127.0.0.1', '--port', '27018', '--replSet', 'commerceLocal'],
  { stdio: 'inherit', windowsHide: true },
);
child.on('error', (error) => {
  console.error(
    'MongoDB could not start. Install mongod or set MONGOD_BINARY.',
    error.message,
  );
  process.exitCode = 1;
});
child.on('exit', (code) => {
  process.exitCode = code ?? 0;
});
const requireBackend = createRequire(new URL('../backend/package.json', import.meta.url));
const { MongoClient } = requireBackend('mongoose').mongo;
const client = new MongoClient('mongodb://127.0.0.1:27018/admin?directConnection=true', { serverSelectionTimeoutMS: 30000 });
try {
  await client.connect();
  try { await client.db().admin().command({ replSetGetStatus: 1 }); }
  catch (error) {
    if (error.code !== 94) throw error;
    await client.db().admin().command({ replSetInitiate: { _id: 'commerceLocal', members: [{ _id: 0, host: '127.0.0.1:27018' }] } });
  }
  console.log('Local MongoDB replica set initialized for transactional checkout.');
} catch (error) { console.error('Replica set initialization failed:', error.message); process.exitCode = 1; }
finally { await client.close(); }
process.on('SIGINT', () => child.kill('SIGINT'));
process.on('SIGTERM', () => child.kill('SIGTERM'));
