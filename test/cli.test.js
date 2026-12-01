import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cli = path.join(root, 'bin', 'cli.js');
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
function fixture(t) {
  // macOS exposes its system temp directory through the /var symlink.
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'manual-skill-test-')));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const project = path.join(base, '한글 프로젝트 with spaces');
  fs.mkdirSync(project);
  return { base, project, target: path.join(project, '.claude', 'skills', 'internal-user-manual') };
}

test('install in a Korean path, repeat safely, and report status', t => {
  const { project, target } = fixture(t);
  const result = run('install', '--project', project);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readFileSync(path.join(target, 'SKILL.md')), fs.readFileSync(path.join(root, 'skills/internal-user-manual/SKILL.md')));
  assert.ok(fs.existsSync(path.join(target, 'assets/manual-template.md')));
  assert.match(run('install', '--project', project).stdout, /Already up to date/);
  assert.match(run('status', '--project', project).stdout, /matches package/);
});

test('global installation uses the current user home without touching the real home', t => {
  const { project } = fixture(t);
  const result = spawnSync(process.execPath, [cli, 'install', '--global'], {
    encoding: 'utf8', env: { ...process.env, HOME: project, USERPROFILE: project },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.ok(fs.existsSync(path.join(project, '.claude', 'skills', 'internal-user-manual', 'SKILL.md')));
});

test('preserve modified and extra files; force backs up outside discoverable skills', t => {
  const { project, target } = fixture(t);
  assert.equal(run('install', '--project', project).status, 0);
  fs.writeFileSync(path.join(target, 'SKILL.md'), 'local edits');
  fs.writeFileSync(path.join(target, 'custom.txt'), 'keep me');
  assert.equal(run('install', '--project', project).status, 1);
  assert.equal(fs.readFileSync(path.join(target, 'SKILL.md'), 'utf8'), 'local edits');
  const replacement = run('install', '--project', project, '--force');
  assert.equal(replacement.status, 0, replacement.stderr);
  const backups = path.join(project, '.claude', 'skill-backups');
  const backup = path.join(backups, fs.readdirSync(backups)[0]);
  assert.equal(fs.readFileSync(path.join(backup, 'SKILL.md'), 'utf8'), 'local edits');
  assert.equal(fs.readFileSync(path.join(backup, 'custom.txt'), 'utf8'), 'keep me');
  assert.equal(fs.existsSync(path.join(target, 'custom.txt')), false);
  assert.deepEqual(fs.readdirSync(path.join(project, '.claude', 'skills')), ['internal-user-manual']);
});

test('reject bad arguments without creating directories', t => {
  const { project } = fixture(t);
  for (const args of [[], ['--project'], ['--global', '--project', project], ['--project', project, '--unknown']]) {
    assert.equal(run('install', ...args).status, 1);
  }
  assert.deepEqual(fs.readdirSync(project), []);
  assert.equal(run('--version').stdout.trim(), '1.0.0');
});

test('reject redirected installation through symlink or Windows junction', t => {
  const { base, project } = fixture(t);
  const outside = path.join(base, 'outside');
  fs.mkdirSync(outside);
  fs.symlinkSync(outside, path.join(project, '.claude'), process.platform === 'win32' ? 'junction' : 'dir');
  const result = run('install', '--project', project, '--force');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /symbolic link or junction/);
  assert.deepEqual(fs.readdirSync(outside), []);
});

test('reject a symlink within an existing skill before replacement', t => {
  const { base, project, target } = fixture(t);
  assert.equal(run('install', '--project', project).status, 0);
  const outside = path.join(base, 'outside');
  fs.mkdirSync(outside);
  fs.symlinkSync(outside, path.join(target, 'linked'), process.platform === 'win32' ? 'junction' : 'dir');
  const result = run('install', '--project', project, '--force');
  assert.equal(result.status, 1);
  assert.ok(fs.existsSync(path.join(target, 'SKILL.md')));
});
