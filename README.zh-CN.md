# OpenIPD

**面向通用软件公司的 IPD（集成产品开发）研发流程 AI 技能包 + CLI 工具** —— 从项目立项到发布管理，覆盖研发全生命周期。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

OpenIPD 把完整的 IPD 方法论打包成 9 个交互式 Agent 技能（项目立项 → 概要设计 → 详细设计 → 架构设计 → 一页纸设计 → 测试方案 → 测试用例设计 → 发布管理 → 需求变更），并附带一个零依赖的 CLI：安装技能、脚手架项目文档目录、校验各阶段交付物完整性。

适配 **Claude Code**、**Codex**、**Cursor**、**Gemini CLI**、**VS Code / Copilot**、**Cline**、**Windsurf**、**Trae** —— `openipd init` 时可选择你使用的工具。

[English](./README.md)

## 快速开始

直接从 GitHub 安装（尚未发布到 npm）：

```bash
# 在你的项目中安装技能 - 会交互式询问你使用哪些智能体工具
npx github:wangboy91/openipd init

# 非交互 / CI 场景：显式指定工具（逗号分隔或重复传参）
npx github:wangboy91/openipd init --agent claude,cursor

# 共享安装：技能只装一份到 .agents/skills/，任何遵循 Agent Skills
# 标准的智能体都能使用——无需按工具枚举
npx github:wangboy91/openipd init --agent shared
npx github:wangboy91/openipd init --agent shared,claude   # 再加 Claude Code 独立一份

# 或者安装为项目依赖
npm install -D github:wangboy91/openipd
npx openipd init

# 为项目脚手架创建各阶段文档目录
npx openipd create 我的项目

# 校验各阶段交付物完整性
npx openipd validate 我的项目
```

> 需要 Node.js >= 18 和 git。也可以直接克隆仓库后运行 `node bin/openipd.js <命令>`，CLI 零依赖。

然后直接和你的智能体对话：

```text
你：我要做项目立项
```

技能会一步步引导你完成该阶段，并把交付物文档写入对应目录。

## 支持的智能体工具

技能遵循开放的 [Agent Skills](https://agentskills.io) 标准（SKILL.md 目录）。原生支持该标准的工具安装完整技能目录；其余工具按其规则文件格式逐个安装。

| `--agent` 取值 | 工具 | 安装位置 | 格式 |
|------|------|---------|------|
| `shared` | 任何遵循 Agent Skills 标准的智能体 | `.agents/skills/` | SKILL.md 技能目录 |
| `claude` | Claude Code | `.claude/skills/` | SKILL.md 技能目录 |
| `codex` | Codex (OpenAI) | `.agents/skills/` | SKILL.md 技能目录 |
| `cursor` | Cursor | `.agents/skills/` | SKILL.md 技能目录 |
| `gemini` | Gemini CLI | `.agents/skills/` | SKILL.md 技能目录 |
| `vscode` | VS Code / GitHub Copilot | `.agents/skills/` | SKILL.md 技能目录 |
| `cline` | Cline | `.clinerules/` | 规则文件 |
| `windsurf` | Windsurf | `.windsurf/rules/` | 规则文件 |
| `trae` | Trae | `.trae/rules/` | 规则文件 |
| `all` | 以上全部 | - | - |

`shared` 是推荐的安装方式：技能只装一份到 `.agents/skills/`，当下和未来任何遵循 [Agent Skills](https://agentskills.io) 标准的智能体都能直接使用，不必按工具枚举。Claude Code 只读取 `.claude/skills/`，所以它在你工具之列时请与 `claude` 同选。`codex` / `cursor` / `gemini` / `vscode` 各 id 保留为便捷别名，与 `shared` 效果相同——任意组合勾选，共享目录都只装一份。

## 流程全景

```
概念阶段 ──► 计划阶段 ──► 开发阶段 ──► 验证阶段 ──► 发布阶段 ──► 生命周期
  CDCP       PDCP        ADCP        GA          GA
```

| 技能 | IPD阶段 | 决策评审点 | 交付物 |
|------|---------|-----------|--------|
| `openipd-project-initiation` | 概念 | CDCP | 01-立项/项目立项文档.md |
| `openipd-preliminary-design` | 计划 | PDCP | 02-概要设计/概要设计文档.md |
| `openipd-detailed-design` | 计划 | PDCP | 03-详细设计/需求详情设计文档.md |
| `openipd-architecture-design` | 开发 | ADCP | 04-架构设计/架构设计文档.md |
| `openipd-onepage-design` | 开发 | ADCP | 05-一页纸/{模块名}_一页纸设计.md |
| `openipd-test-plan` | 验证 | GA | 06-测试方案/测试方案文档.md |
| `openipd-test-case-design` | 验证 | GA | 07-测试用例/测试用例文档.md |
| `openipd-release-management` | 发布 | GA | 08-发布/发布计划文档.md |
| `openipd-requirement-change` | 生命周期 | 变更评审 | 09-需求变更/{变更编号}_{变更名称}_需求变更文档.md |

每个技能 = 一套交互式引导流程（需求梳理 → 方案设计 → 评审检查清单）+ 文档模板 + 评审标准。每个阶段结束都有决策评审点（CDCP / PDCP / ADCP / GA），通过后才进入下一阶段。需求变更在任意阶段都可发起：变更技能引导完成 受理 → 定级（紧急/重大/一般）→ 影响评估（范围/进度/成本/质量/风险）→ 评审决策 → 实施 → 验证关闭，每次变更登记留痕。

## 命令说明

```
openipd init [--agent <ids>] [--path <dir>] [--force]
                                        为所选智能体工具安装技能（省略 --agent 时交互选择），
                                        并把工作流说明写入 AGENTS.md
openipd list                            列出 9 个阶段技能与决策评审点
openipd create <项目名> [--path <dir>]   脚手架创建 output/projects/<项目名>/ 各阶段目录
openipd validate [项目名] [--path <dir>] 校验交付物：已产出 / 缺失 / 未开始 + 评审项未勾选统计
```

`validate` 的校验策略：只把**当前进度之前**缺失的阶段判为失败（exit 1），用于发现“跳阶段”；尚未开始的后续阶段不算问题。

## init 之后的项目结构

```
your-project/
├── .claude/skills/openipd-*/       # Claude Code 技能（SKILL.md + templates/ + references/）
├── .agents/skills/openipd-*/       # Codex / Cursor / Gemini / VS Code 共用的技能目录
├── .clinerules/openipd-*.md        # Cline / Windsurf / Trae 的规则文件（若勾选）
├── AGENTS.md                       # 自动追加的 OpenIPD 工作流说明
└── output/projects/<项目名>/        # 阶段文档，01-立项 ... 08-发布
```

## 文档

- [IPD 流程说明（中文全文）](./docs/ipd-process.zh-CN.md)
- [IPD process overview (English)](./docs/ipd-process.md)

## 参与贡献

欢迎提 Issue 和 PR：[wangboy91/openipd](https://github.com/wangboy91/openipd)

## 许可证

[MIT](./LICENSE) © OpenIPD Contributors
