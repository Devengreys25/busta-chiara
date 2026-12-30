import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('le pagine del quaderno scritte dal codice sono aggiornate', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/vault_da_codice.mjs', import.meta.url)), '--controlla'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
