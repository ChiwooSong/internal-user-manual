#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const name = 'internal-user-manual';
const source = path.join(root, 'skills', name);
const help = `internal-user-manual ${pkg.version}

Install the Claude Code skill (Node.js 20+, Windows/macOS/Linux).

  internal-user-manual install --global
  internal-user-manual install --project "C:/work/my-service"
  internal-user-manual install --global --force
  internal-user-manual status --global
  internal-user-manual status --project "C:/work/my-service"
  internal-user-manual --version

--global       Install in the current user's ~/.claude/skills.
--project PATH Install in PATH/.claude/skills (PATH must exist).
--force        Replace an existing different skill after backing it up.

No postinstall hooks, network requests, browser downloads, or credential access.
Install playwright-cli and its skill separately; see README.md.
`;

function exists(p) {
  try { fs.lstatSync(p); return true; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}

// Reject symlinks/junctions before traversing or replacing installation paths.
function checkPath(p) {
  const absolute = path.resolve(p);
  const base = path.parse(absolute).root;
  let current = base;
  for (const segment of absolute.slice(base.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, segment);
    if (exists(current) && fs.lstatSync(current).isSymbolicLink()) {
      throw new Error(`Refusing symbolic link or junction: ${current}`);
    }
  }
}

function inventory(directory, prefix = '') {
  const result = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = path.join(prefix, entry.name);
    const absolute = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`Refusing symbolic link: ${absolute}`);
    if (entry.isDirectory()) result.push(...inventory(absolute, relative));
    else if (entry.isFile()) result.push(relative);
    else throw new Error(`Unsupported file type: ${absolute}`);
  }
  return result.sort();
}

function identical(a, b) {
  const left = inventory(a);
  const right = inventory(b);
  return JSON.stringify(left) === JSON.stringify(right)
    && left.every(p => fs.readFileSync(path.join(a, p)).equals(fs.readFileSync(path.join(b, p))));
}

function main(args) {
  if (args.length === 0 || (args.length === 1 && ['--help', '-h'].includes(args[0]))) {
    console.log(help); return;
  }
  if (args.length === 1 && ['--version', '-v'].includes(args[0])) {
    console.log(pkg.version); return;
  }
  const command = args.shift();
  if (!['install', 'status'].includes(command)) throw new Error(`Unknown command: ${command}`);
  let scope;
  let force = false;
  let project;
  while (args.length) {
    const arg = args.shift();
    if (arg === '--force' && !force && command === 'install') force = true;
    else if (arg === '--global' && !scope) scope = 'global';
    else if (arg === '--project' && !scope) {
      scope = 'project';
      project = args.shift();
      if (!project || project.startsWith('--')) throw new Error('--project requires a directory.');
    } else throw new Error(`Unknown, repeated, or conflicting option: ${arg}`);
  }
  if (!scope) throw new Error('Choose --global or --project PATH.');
  const base = scope === 'global' ? os.homedir() : path.resolve(project);
  checkPath(base);
  if (!fs.statSync(base).isDirectory()) throw new Error(`Not a directory: ${base}`);
  const config = path.join(base, '.claude');
  const skills = path.join(config, 'skills');
  const target = path.join(skills, name);
  checkPath(target);
  if (exists(target) && !fs.statSync(target).isDirectory()) throw new Error(`Not a directory: ${target}`);

  if (command === 'status') {
    console.log(`Package: ${pkg.name}@${pkg.version}`);
    console.log(`Target: ${target}`);
    console.log(`Manual skill: ${exists(target) ? (identical(source, target) ? 'matches package' : 'different from package') : 'missing'}`);
    const candidates = [
      path.join(base, '.claude', 'skills', 'playwright-cli', 'SKILL.md'),
      path.join(base, '.agents', 'skills', 'playwright-cli', 'SKILL.md'),
      path.join(os.homedir(), '.claude', 'skills', 'playwright-cli', 'SKILL.md'),
    ];
    console.log(`playwright-cli skill: ${candidates.find(p => exists(p)) || 'not found in standard locations'}`);
    console.log('CLI/browser availability and service access are not checked by status.');
    return;
  }

  inventory(source);
  if (exists(target) && identical(source, target)) {
    console.log(`Already up to date: ${target}`); return;
  }
  if (exists(target) && !force) {
    throw new Error(`Existing skill differs: ${target}\nReview it, then use --force to back up and replace it.`);
  }
  const backupRoot = path.join(config, 'skill-backups');
  checkPath(backupRoot);
  fs.mkdirSync(skills, { recursive: true });
  // Stage outside skills so Claude never discovers incomplete/backup copies.
  const stage = fs.mkdtempSync(path.join(config, '.internal-user-manual-stage-'));
  let backup;
  try {
    for (const relative of inventory(source)) {
      const destination = path.join(stage, relative);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.writeFileSync(destination, fs.readFileSync(path.join(source, relative)), { flag: 'wx' });
    }
    if (!identical(source, stage)) throw new Error('Staged copy verification failed.');
    checkPath(target);
    if (exists(target)) {
      fs.mkdirSync(backupRoot, { recursive: true });
      backup = path.join(backupRoot, `${name}-${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID()}`);
      fs.renameSync(target, backup);
    }
    try { fs.renameSync(stage, target); }
    catch (error) {
      if (backup && !exists(target)) fs.renameSync(backup, target);
      throw error;
    }
    console.log(`Installed ${pkg.name}@${pkg.version}: ${target}`);
    if (backup) console.log(`Previous files backed up: ${backup}`);
    console.log('In Claude Code: /internal-user-manual');
    console.log('Next: install playwright-cli and its skill (see README.md).');
  } finally {
    // Only remove this invocation's unique, verified staging directory.
    if (exists(stage) && path.dirname(stage) === config && path.basename(stage).startsWith('.internal-user-manual-stage-')) {
      checkPath(stage);
      fs.rmSync(stage, { recursive: true });
    }
  }
}

try { main(process.argv.slice(2)); }
catch (error) { console.error(`Error: ${error.message}`); process.exitCode = 1; }
