// Supported AI coding agents and where each one looks for skills/rules.
//
// Two install strategies:
//   - 'skills': the tool natively supports the Agent Skills standard
//     (SKILL.md folders, https://agentskills.io) - copy skill folders as-is.
//   - 'rules':  the tool has no skills concept - convert each SKILL.md into
//     a single rule markdown file under its rules directory.
//
// Directory notes:
//   - `.agents/skills/` is the cross-tool shared location of the Agent Skills
//     standard. Codex, Cursor, Gemini CLI and VS Code Copilot all read it,
//     so any combination of them installs the skills there exactly once.
//   - Claude Code only reads `.claude/skills/`, so it keeps its own copy.
export const AGENTS = [
  {
    id: 'claude',
    label: 'Claude Code',
    type: 'skills',
    dir: '.claude/skills',
  },
  {
    id: 'codex',
    label: 'Codex (OpenAI)',
    type: 'skills',
    dir: '.agents/skills',
  },
  {
    id: 'cursor',
    label: 'Cursor',
    type: 'skills',
    dir: '.agents/skills',
  },
  {
    id: 'gemini',
    label: 'Gemini CLI',
    type: 'skills',
    dir: '.agents/skills',
  },
  {
    id: 'vscode',
    label: 'VS Code / GitHub Copilot',
    type: 'skills',
    dir: '.agents/skills',
  },
  {
    id: 'cline',
    label: 'Cline',
    type: 'rules',
    dir: '.clinerules',
  },
  {
    id: 'windsurf',
    label: 'Windsurf',
    type: 'rules',
    dir: '.windsurf/rules',
  },
  {
    id: 'trae',
    label: 'Trae',
    type: 'rules',
    dir: '.trae/rules',
  },
];

export const AGENT_IDS = AGENTS.map((a) => a.id);

// Backwards-compatible default: what `openipd init` did before agent selection.
export const DEFAULT_AGENTS = ['claude'];

// The label shown for the shared `.agents/skills` install target.
export const SHARED_SKILLS_LABEL =
  '.agents/skills  (Codex / Cursor / Gemini CLI / VS Code Copilot 共用)';

export function findAgent(id) {
  return AGENTS.find((a) => a.id === id);
}

// Resolve selected agent ids into install targets:
//   agents     - the selected agent objects ('all' expanded)
//   skillsDirs - unique skill destinations (deduped across agents)
//   rulesAgents- one entry per selected rules-type agent
export function resolveTargets(agentIds) {
  const ids = [...new Set(agentIds.flatMap((id) => (id === 'all' ? AGENT_IDS : [id])))];
  const agents = ids.map((id) => {
    const agent = findAgent(id);
    if (!agent) throw new Error(`Unknown agent: ${id} (valid: ${AGENT_IDS.join(', ')}, all)`);
    return agent;
  });
  const skillsDirs = [...new Set(agents.filter((a) => a.type === 'skills').map((a) => a.dir))];
  const rulesAgents = agents.filter((a) => a.type === 'rules');
  return { agents, skillsDirs, rulesAgents };
}
