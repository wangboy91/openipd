# OpenIPD

**An IPD (Integrated Product Development) R&D process AI skills pack + CLI for general software teams** -- covering the full product lifecycle from project initiation to release management.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

OpenIPD packages the complete IPD methodology into 9 interactive agent skills (Project Initiation -> Preliminary Design -> Detailed Design -> Architecture Design -> One-Page Design -> Test Plan -> Test Case Design -> Release Management -> Requirement Change), plus a zero-dependency CLI that installs the skills, scaffolds per-stage document directories, and validates deliverable completeness.

Works with **Claude Code**, **Codex**, **Cursor**, **Gemini CLI**, **VS Code / Copilot**, **Cline**, **Windsurf** and **Trae** -- `openipd init` lets you pick which ones you use.

[中文说明](./README.zh-CN.md)

## Quick Start

Install directly from GitHub (not yet published to npm):

```bash
# Install the skills into your project - an interactive picker asks
# which agent tools you use
npx github:wangboy91/openipd init

# Non-interactive / CI: pick agents explicitly (comma-separated or repeatable)
npx github:wangboy91/openipd init --agent claude,cursor

# Shared install: one copy in .agents/skills/ for any agent that follows
# the Agent Skills standard -- no per-tool enumeration needed
npx github:wangboy91/openipd init --agent shared
npx github:wangboy91/openipd init --agent shared,claude   # + Claude Code's own copy

# Or add it to your project
npm install -D github:wangboy91/openipd
npx openipd init

# Scaffold document directories for each stage
npx openipd create my-project

# Validate deliverable completeness
npx openipd validate my-project
```

> Requires Node.js >= 18 and git. Alternatively, clone the repo and run `node bin/openipd.js <command>` -- the CLI has zero dependencies.

Then just talk to your agent:

```text
You: I want to start project initiation
```

The skill will guide you through the stage step by step and write deliverable documents into the corresponding directory.

## Supported Agent Tools

Skills follow the open [Agent Skills](https://agentskills.io) standard (SKILL.md folders). Tools that support the standard get the full skill folders; the rest get per-skill rule files in their own format.

| `--agent` value | Tool | Install location | Format |
|-----------------|------|------------------|--------|
| `shared` | any Agent Skills standard agent | `.agents/skills/` | SKILL.md folders |
| `claude` | Claude Code | `.claude/skills/` | SKILL.md folders |
| `codex` | Codex (OpenAI) | `.agents/skills/` | SKILL.md folders |
| `cursor` | Cursor | `.agents/skills/` | SKILL.md folders |
| `gemini` | Gemini CLI | `.agents/skills/` | SKILL.md folders |
| `vscode` | VS Code / GitHub Copilot | `.agents/skills/` | SKILL.md folders |
| `cline` | Cline | `.clinerules/` | rule files |
| `windsurf` | Windsurf | `.windsurf/rules/` | rule files |
| `trae` | Trae | `.trae/rules/` | rule files |
| `all` | all of the above | - | - |

`shared` is the recommended way to install: one copy in `.agents/skills/`, usable by every agent that follows the [Agent Skills](https://agentskills.io) standard, present and future -- no need to enumerate tools. Claude Code only reads `.claude/skills/`, so pair `shared` with `claude` when it is among your tools. The individual `codex` / `cursor` / `gemini` / `vscode` ids remain as convenience aliases and install to the same shared directory exactly once, whatever combination you pick.

## Process Overview

```
Concept --> Plan --> Develop --> Verify --> Launch --> Lifecycle
  CDCP      PDCP     ADCP      GA        GA
```

| Skill | IPD Stage | Decision Checkpoint | Deliverable |
|-------|-----------|---------------------|-------------|
| `openipd-project-initiation` | Concept | CDCP | 01-initiation/项目立项文档.md |
| `openipd-preliminary-design` | Plan | PDCP | 02-preliminary-design/概要设计文档.md |
| `openipd-detailed-design` | Plan | PDCP | 03-detailed-design/需求详情设计文档.md |
| `openipd-architecture-design` | Develop | ADCP | 04-architecture/架构设计文档.md |
| `openipd-onepage-design` | Develop | ADCP | 05-onepage/{module}_一页纸设计.md |
| `openipd-test-plan` | Verify | GA | 06-test-plan/测试方案文档.md |
| `openipd-test-case-design` | Verify | GA | 07-test-cases/测试用例文档.md |
| `openipd-release-management` | Launch | GA | 08-release/发布计划文档.md |
| `openipd-requirement-change` | Lifecycle | Change Review | 09-需求变更/{变更编号}_{变更名称}_需求变更文档.md |

Each skill = an interactive guided workflow (requirements -> design -> review checklist) + document templates + review criteria. Every stage ends with a decision checkpoint (CDCP / PDCP / ADCP / GA); you move on to the next stage only after passing it. Requirement changes can be raised at any stage: the change skill walks through intake -> classification (urgent / major / minor) -> impact assessment (scope / schedule / cost / quality / risk) -> review decision -> implementation -> verification, with every change registered in the change log.

## CLI Commands

```
openipd init [--agent <ids>] [--path <dir>] [--force]
                                        Install skills for the selected agent tools
                                        (interactive picker when --agent is omitted)
                                        and append the workflow guide to AGENTS.md
openipd list                            List the 9 stage skills and their decision checkpoints
openipd create <project> [--path <dir>] Scaffold output/projects/<project>/ with per-stage directories
openipd validate [project] [--path <dir>] Validate deliverables: produced / missing / not started + unchecked review items count
```

Validation strategy for `validate`: only stages missing **before the current progress point** are treated as failures (exit 1) -- this catches skipped stages; later stages that haven't started yet are not a problem.

## Project Structure After `init`

```
your-project/
├── .claude/skills/openipd-*/       # skills for Claude Code (SKILL.md + templates/ + references/)
├── .agents/skills/openipd-*/       # shared skills dir for Codex / Cursor / Gemini / VS Code
├── .clinerules/openipd-*.md        # rule files for Cline / Windsurf / Trae (if selected)
├── AGENTS.md                       # OpenIPD workflow guide, appended automatically
└── output/projects/<project>/      # stage documents, 01-initiation ... 08-release
```

## Documentation

- [IPD process overview (English)](./docs/ipd-process.md)
- [IPD 流程说明（中文全文）](./docs/ipd-process.zh-CN.md)

## Contributing

Issues and PRs are welcome: [wangboy91/openipd](https://github.com/wangboy91/openipd)

## License

[MIT](./LICENSE) © OpenIPD Contributors
