# OpenIPD

**An IPD (Integrated Product Development) R&D process AI skills pack + CLI for general software teams** -- covering the full product lifecycle from project initiation to release management.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

OpenIPD packages the complete IPD methodology into 7 interactive agent skills (Project Initiation -> Preliminary Design -> Detailed Design -> Architecture Design -> One-Page Design -> Test Plan -> Release Management), plus a zero-dependency CLI that installs the skills, scaffolds per-stage document directories, and validates deliverable completeness.

Works with **Claude Code**, **Cursor**, and any agent that reads `.claude/skills/` or `AGENTS.md`.

[中文说明](./README.zh-CN.md)

## Quick Start

Install directly from GitHub (not yet published to npm):

```bash
# Install the skills into your project (creates .claude/skills/openipd-* and updates AGENTS.md)
npx github:wangboy91/openipd init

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
| `openipd-release-management` | Launch | GA | 07-release/发布计划文档.md |

Each skill = an interactive guided workflow (requirements -> design -> review checklist) + document templates + review criteria. Every stage ends with a decision checkpoint (CDCP / PDCP / ADCP / GA); you move on to the next stage only after passing it.

## CLI Commands

```
openipd init [--path <dir>] [--force]   Install skills and append the workflow guide to AGENTS.md/CLAUDE.md
openipd list                            List the 7 stage skills and their decision checkpoints
openipd create <project> [--path <dir>] Scaffold output/projects/<project>/ with per-stage directories
openipd validate [project] [--path <dir>] Validate deliverables: produced / missing / not started + unchecked review items count
```

Validation strategy for `validate`: only stages missing **before the current progress point** are treated as failures (exit 1) -- this catches skipped stages; later stages that haven't started yet are not a problem.

## Project Structure After `init`

```
your-project/
├── .claude/skills/openipd-*/       # 7 skills (SKILL.md + templates/ + references/)
├── AGENTS.md                       # OpenIPD workflow guide, appended automatically
└── output/projects/<project>/      # stage documents, 01-initiation ... 07-release
```

## Documentation

- [IPD process overview (English)](./docs/ipd-process.md)
- [IPD 流程说明（中文全文）](./docs/ipd-process.zh-CN.md)

## Contributing

Issues and PRs are welcome: [wangboy91/openipd](https://github.com/wangboy91/openipd)

## License

[MIT](./LICENSE) © OpenIPD Contributors
