import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SKILLS, AGENTS_SECTION } from './manifest.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PKG_ROOT = path.resolve(__dirname, '..');
export const SKILLS_SRC = path.join(PKG_ROOT, 'skills');

export function log(msg = '') {
  process.stdout.write(msg + '\n');
}

// padEnd that accounts for double-width CJK characters.
function pad(str, width) {
  let visual = 0;
  for (const ch of str) visual += /[⺀-鿿＀-￯]/u.test(ch) ? 2 : 1;
  return str + ' '.repeat(Math.max(0, width - visual));
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store') continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function collectFiles(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(p, base));
    else out.push(path.relative(base, p));
  }
  return out;
}

// ---------------------------------------------------------------- init

export function cmdInit(targetDir = process.cwd(), opts = {}) {
  const skillsDir = path.join(targetDir, '.claude', 'skills');
  log('OpenIPD init');
  log(`  target: ${targetDir}`);
  log('');
  let installed = 0;
  let skipped = 0;
  for (const skill of SKILLS) {
    const dest = path.join(skillsDir, skill.id);
    if (fs.existsSync(dest) && !opts.force) {
      skipped++;
      log(`  • ${skill.id}  (already exists, skipped — use --force to overwrite)`);
      continue;
    }
    copyDir(path.join(SKILLS_SRC, skill.id), dest);
    installed++;
    log(`  ✓ ${skill.id}`);
  }
  log('');
  log(`Installed ${installed} skill(s), skipped ${skipped}.`);

  // Register workflow context for agents (AGENTS.md always, CLAUDE.md if present).
  for (const file of ['AGENTS.md', 'CLAUDE.md']) {
    const p = path.join(targetDir, file);
    if (file === 'CLAUDE.md' && !fs.existsSync(p)) continue;
    const existing = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
    if (existing.includes('## OpenIPD')) {
      log(`  ${file}: OpenIPD section already present.`);
    } else {
      fs.writeFileSync(p, (existing ? existing.replace(/\s*$/, '') + '\n\n' : '') + AGENTS_SECTION);
      log(`  ${file}: OpenIPD section ${fs.existsSync(p) && existing ? 'appended' : 'created'}.`);
    }
  }
  log('');
  log('Next steps:');
  log('  1. Start a phase by talking to your agent, e.g. "我要做项目立项" /');
  log('     "help me with project initiation".');
  log('  2. npx openipd create <项目名>    scaffold the project doc folders');
  log('  3. npx openipd validate          check deliverable completeness');
}

// ---------------------------------------------------------------- list

export function cmdList() {
  log('OpenIPD skills (7) - IPD phases & decision checkpoints');
  log('');
  log('  Phase                 Skill                          Checkpoint  Deliverable');
  log('  ────────────────────  ─────────────────────────────  ──────────  ──────────────────────────────────');
  for (const s of SKILLS) {
    const phase = `${s.phaseLabel} ${s.phaseLabelEn}`;
    const deliverable = s.deliverable ?? s.deliverablePattern.replace('*', '{模块名}');
    log(`  ${pad(phase, 20)} ${pad(s.id, 30)} ${pad(s.decision, 10)}  ${s.dir}/${deliverable}`);
  }
  log('');
  log('Lifecycle: 概念(CDCP) -> 计划(PDCP) -> 开发(ADCP) -> 验证(GA) -> 发布(GA) -> 生命周期');
}

// ---------------------------------------------------------------- create

const NAME_RE = /^[\w一-龥][\w一-龥-]*$/;

export function cmdCreate(name, targetDir = process.cwd()) {
  if (!name || !NAME_RE.test(name)) {
    console.error(`Invalid project name: ${JSON.stringify(name ?? '')}`);
    console.error('Use letters, digits, Chinese characters, "-" and "_".');
    process.exitCode = 1;
    return;
  }
  const projectDir = path.join(targetDir, 'output', 'projects', name);
  if (fs.existsSync(projectDir)) {
    console.error(`Project already exists: ${projectDir}`);
    process.exitCode = 1;
    return;
  }
  for (const s of SKILLS) {
    fs.mkdirSync(path.join(projectDir, s.dir), { recursive: true });
  }
  const rows = SKILLS.map(
    (s) =>
      `| ${s.dir} | ${s.title} ${s.titleEn} | ${s.phaseLabel}（${s.phaseLabelEn}） | ${s.decision} | ☐ |`
  ).join('\n');
  const index = `# ${name} - IPD 项目文档

由 OpenIPD 创建。按 IPD 六阶段推进，每阶段完成对应交付物并通过决策评审点后再进入下一阶段。

| 目录 | 阶段产物 | IPD阶段 | 决策评审点 | 完成 |
|------|----------|---------|-----------|------|
${rows}

## 进度说明

- 使用 \`.claude/skills/openipd-*\` 技能引导生成各阶段文档（对话触发，如"我要做概要设计"）。
- 阶段完成后勾选上表"完成"列，运行 \`npx openipd validate ${name}\` 检查完整性。
`;
  fs.writeFileSync(path.join(projectDir, 'PROJECT.md'), index);
  log(`Created project scaffold: ${projectDir}`);
  for (const s of SKILLS) log(`  ${s.dir}/  (${s.title} · ${s.decision})`);
  log('');
  log(`Next: start the 立项 phase with your agent, then npx openipd validate ${name}`);
}

// ---------------------------------------------------------------- validate

function findDeliverables(projectDir, skill) {
  const dir = path.join(projectDir, skill.dir);
  if (!fs.existsSync(dir)) return [];
  if (skill.deliverable) {
    return fs.existsSync(path.join(dir, skill.deliverable)) ? [skill.deliverable] : [];
  }
  return collectFiles(dir).filter((f) => {
    const mm = f.split('/').pop();
    return mm.includes('_一页纸设计') && mm.endsWith('.md');
  });
}

function uncheckedCount(file) {
  const text = fs.readFileSync(file, 'utf8');
  return (text.match(/^\s*-\s+\[ \]/gm) ?? []).length;
}

export function cmdValidate(name, targetDir = process.cwd()) {
  const projectsRoot = path.join(targetDir, 'output', 'projects');
  let projectDir;
  let projectName;
  if (name) {
    projectName = name;
    projectDir = path.join(projectsRoot, name);
    if (!fs.existsSync(projectDir)) {
      console.error(`Project not found: ${projectDir}`);
      console.error(`Existing projects: ${listProjects(targetDir).join(', ') || '(none)'}`);
      process.exitCode = 1;
      return;
    }
  } else {
    const projects = listProjects(targetDir);
    if (projects.length === 0) {
      console.error(`No projects found under ${projectsRoot}.`);
      console.error('Create one with: npx openipd create <项目名>');
      process.exitCode = 1;
      return;
    }
    if (projects.length > 1) {
      console.error(`Multiple projects found: ${projects.join(', ')}`);
      console.error('Specify one: npx openipd validate <项目名>');
      process.exitCode = 1;
      return;
    }
    projectName = projects[0];
    projectDir = path.join(projectsRoot, projectName);
  }

  log(`OpenIPD validate - project: ${projectName}`);
  log('');

  // Determine the furthest phase that has any deliverable.
  const found = SKILLS.map((s) => ({ skill: s, files: findDeliverables(projectDir, s) }));
  const furthest = found.reduce((acc, f, i) => (f.files.length > 0 ? i : acc), -1);

  let missing = 0;
  for (let i = 0; i < found.length; i++) {
    const { skill, files } = found[i];
    const rel = path.join('output', 'projects', projectName, skill.dir);
    if (files.length > 0) {
      const unchecked = files.reduce(
        (n, f) => n + uncheckedCount(path.join(projectDir, skill.dir, f)),
        0
      );
      const note = unchecked > 0 ? `  (${unchecked} unchecked review items)` : '';
      log(`  ✓ ${skill.dir}  ${files.join(', ')}${note}`);
    } else if (i < furthest) {
      missing++;
      log(`  ✗ ${skill.dir}  MISSING ${skill.deliverable ?? skill.deliverablePattern}  (${skill.title}, before current phase)`);
    } else {
      log(`  · ${rel}${skill.deliverable ? '/' + skill.deliverable : '/'}  (pending)`);
    }
  }
  log('');
  if (missing > 0) {
    log(`Result: FAIL - ${missing} phase(s) before the current progress are missing deliverables.`);
    process.exitCode = 1;
  } else {
    log('Result: PASS - no gaps up to the current phase. Pending phases are fine.');
  }
}

export function listProjects(targetDir = process.cwd()) {
  const root = path.join(targetDir, 'output', 'projects');
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
}
