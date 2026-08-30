#!/usr/bin/env node
// OpenIPD CLI - IPD R&D lifecycle skills for AI coding agents.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cmdInit, cmdList, cmdCreate, cmdValidate } from '../lib/commands.js';

// Don't crash when stdout is piped into head/less and gets closed early.
process.stdout?.on?.('error', (err) => {
  if (err.code === 'EPIPE') process.exit(0);
  throw err;
});

const pkg = JSON.parse(
  readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8')
);

const HELP = `
OpenIPD v${pkg.version} - Integrated Product Development (IPD) skills & workflow
for AI coding agents (Claude Code, Cursor, ...).

Usage:
  openipd init [--path <dir>] [--force]   Install OpenIPD skills into .claude/skills/
                                          and register the workflow in AGENTS.md / CLAUDE.md
  openipd list                            List the 7 phase skills & decision checkpoints
  openipd create <项目名>                  Scaffold output/projects/<项目名>/ phase folders
  openipd validate [项目名]                Check phase deliverable completeness
  openipd help | --help | -h              Show this help
  openipd --version | -v                  Show version

Lifecycle: 概念(CDCP) -> 计划(PDCP) -> 开发(ADCP) -> 验证(GA) -> 发布(GA)

Docs: https://github.com/wangboy91/ipd-skills
`;

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

const [, , command, ...rest] = process.argv;

// Extract flags and positional args from the remainder.
const flags = new Set();
const args = [];
let targetDir;
for (let i = 0; i < rest.length; i++) {
  const item = rest[i];
  if (item === '--force') flags.add('force');
  else if (item === '--help' || item === '-h') flags.add('help');
  else if (item === '--path' || item === '-C') targetDir = rest[++i];
  else if (item.startsWith('--path=')) targetDir = item.slice(7);
  else args.push(item);
}

switch (command) {
  case undefined:
  case 'help':
  case '--help':
  case '-h':
    process.stdout.write(HELP + '\n');
    break;
  case 'version':
  case '--version':
  case '-v':
    console.log(pkg.version);
    break;
  case 'init':
    cmdInit(targetDir ? path.resolve(targetDir) : process.cwd(), { force: flags.has('force') });
    break;
  case 'list':
  case 'ls':
    cmdList();
    break;
  case 'create':
  case 'new':
    if (flags.has('help') || !args[0]) fail('Usage: openipd create <项目名> [--path <dir>]');
    cmdCreate(args[0], targetDir ? path.resolve(targetDir) : process.cwd());
    break;
  case 'validate':
  case 'check':
    cmdValidate(args[0], targetDir ? path.resolve(targetDir) : process.cwd());
    break;
  default:
    fail(`Unknown command: ${command}\nRun "openipd help" for usage.`);
}
