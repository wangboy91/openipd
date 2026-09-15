import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SKILLS, agentsSection } from './manifest.js';
import { AGENTS, DEFAULT_AGENTS, SHARED_SKILLS_LABEL, SHARED_TARGET, resolveTargets } from './agents.js';
import { multiselect } from './prompt.js';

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

// SKILL.md body without the YAML frontmatter, for rules-based agents
// (Cline / Windsurf / Trae) that consume plain markdown rule files.
function skillBody(skillId) {
  const text = fs.readFileSync(path.join(SKILLS_SRC, skillId, 'SKILL.md'), 'utf8');
  const fm = text.match(/^---\n[\s\S]*?\n---\n?/);
  return fm ? text.slice(fm[0].length).trimStart() : text;
}

export async function cmdInit(targetDir = process.cwd(), opts = {}) {
  let agentIds = opts.agents;
  if (!agentIds) {
    if (process.stdin.isTTY && process.stdout.isTTY) {
      const items = [
        { value: SHARED_TARGET.id, label: SHARED_TARGET.label, hint: SHARED_TARGET.hint },
        ...AGENTS.map((a) => ({ value: a.id, label: a.label, hint: a.hint })),
      ];
      const picked = await multiselect({
        title: '选择要使用的 AI 编程智能体工具:',
        items,
        checked: DEFAULT_AGENTS,
      });
      if (picked === null) {
        log('Aborted, nothing was installed.');
        return;
      }
      agentIds = picked;
    } else {
      agentIds = [...DEFAULT_AGENTS];
      log('(non-interactive: defaulting to Claude Code; pass --agent <id> to pick others)');
    }
  }
  const { agents: selected, skillsDirs, rulesAgents } = resolveTargets(agentIds);
  const agentLabels = selected.map((a) => a.label).join(', ');

  log('OpenIPD init');
  log(`  target: ${targetDir}`);
  log(`  agents: ${agentLabels}`);
  log('');

  // 1. Skill folders (Agent Skills standard) - one copy per unique directory.
  let installed = 0;
  let skipped = 0;
  for (const skillsDir of skillsDirs) {
    const destRoot = path.join(targetDir, skillsDir);
    const label = skillsDir === '.agents/skills' ? SHARED_SKILLS_LABEL : `${skillsDir}/openipd-*/`;
    log(`Skills -> ${label}`);
    for (const skill of SKILLS) {
      const dest = path.join(destRoot, skill.id);
      if (fs.existsSync(dest) && !opts.force) {
        skipped++;
        log(`  • ${skill.id}  (already exists, skipped - use --force to overwrite)`);
        continue;
      }
      copyDir(path.join(SKILLS_SRC, skill.id), dest);
      installed++;
      log(`  ✓ ${skill.id}`);
    }
    log('');
  }

  // 2. Rule files for agents without skills support (Cline / Windsurf / Trae).
  for (const agent of rulesAgents) {
    const destDir = path.join(targetDir, agent.dir);
    log(`Rules -> ${agent.dir}/  (${agent.label})`);
    for (const skill of SKILLS) {
      const dest = path.join(destDir, `${skill.id}.md`);
      if (fs.existsSync(dest) && !opts.force) {
        skipped++;
        log(`  • ${skill.id}.md  (already exists, skipped - use --force to overwrite)`);
        continue;
      }
      fs.mkdirSync(destDir, { recursive: true });
      fs.writeFileSync(dest, skillBody(skill.id));
      installed++;
      log(`  ✓ ${skill.id}.md`);
    }
    log('');
  }
  log(`Installed ${installed} item(s), skipped ${skipped}.`);

  // 3. Register workflow context. AGENTS.md is read by virtually every agent;
  //    CLAUDE.md additionally when Claude Code was selected.
  const locations = [
    ...skillsDirs.map((d) => `${d}/openipd-*/`),
    ...rulesAgents.map((a) => `${a.dir}/`),
  ];
  const contextFiles = selected.some((a) => a.id === 'claude') ? ['AGENTS.md', 'CLAUDE.md'] : ['AGENTS.md'];
  for (const file of contextFiles) {
    const p = path.join(targetDir, file);
    if (file === 'CLAUDE.md' && !fs.existsSync(p)) continue;
    const existing = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
    if (existing.includes('## OpenIPD')) {
      log(`  ${file}: OpenIPD section already present.`);
    } else {
      fs.writeFileSync(p, (existing ? existing.replace(/\s*$/, '') + '\n\n' : '') + agentsSection(locations));
      log(`  ${file}: OpenIPD section ${existing ? 'appended' : 'created'}.`);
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
  log(`OpenIPD skills (${SKILLS.length}) - IPD phases & decision checkpoints`);
  log('');
  log('  Phase                 Skill                          Checkpoint  Deliverable');
  log('  ────────────────────  ─────────────────────────────  ──────────  ──────────────────────────────────');
  for (const s of SKILLS) {
    const phase = `${s.phaseLabel} ${s.phaseLabelEn}`;
    const deliverable = s.deliverable ?? s.deliverableLabel ?? s.deliverablePattern.replace('*', '*');
    log(`  ${pad(phase, 20)} ${pad(s.id, 30)} ${pad(s.decision, 10)}  ${s.dir}/${deliverable}`);
  }
  log('');
  log('Lifecycle: 概念(CDCP) -> 计划(PDCP) -> 开发(ADCP) -> 验证(GA) -> 发布(GA) -> 生命周期(变更评审)');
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

- 使用 OpenIPD 技能（openipd-*，安装位置见 AGENTS.md）引导生成各阶段文档（对话触发）。\n- 阶段完成后勾选上表"完成"列，运行 \`npx openipd validate ${name}\` 检查完整性。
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
  // Pattern deliverables (e.g. '*_一页纸设计.md', '*_需求变更文档.md'):
  // match files against the glob, per module / per change.
  const re = new RegExp(
    '^' + skill.deliverablePattern.split('*').map(escapeRe).join('[^/]*') + '$'
  );
  return collectFiles(dir).filter((f) => re.test(f.split('/').pop()));
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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

  // Determine the furthest phase that has any deliverable. The lifecycle
  // phase (requirement change) can start at any point and does not count
  // as progress on the linear phase chain.
  const found = SKILLS.map((s) => ({ skill: s, files: findDeliverables(projectDir, s) }));
  const furthest = found.reduce(
    (acc, f, i) => (f.skill.phase !== 'lifecycle' && f.files.length > 0 ? i : acc),
    -1
  );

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
      log(`  ✗ ${skill.dir}  MISSING ${skill.deliverable ?? skill.deliverableLabel}  (${skill.title}, before current phase)`);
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
