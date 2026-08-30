# OpenIPD

**面向通用软件公司的 IPD（集成产品开发）研发流程 AI 技能包 + CLI 工具** —— 从项目立项到发布管理，覆盖研发全生命周期。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

OpenIPD 把完整的 IPD 方法论打包成 7 个交互式 Agent 技能（项目立项 → 概要设计 → 详细设计 → 架构设计 → 一页纸设计 → 测试方案 → 发布管理），并附带一个零依赖的 CLI：安装技能、脚手架项目文档目录、校验各阶段交付物完整性。

适配 **Claude Code**、**Cursor** 以及任何读取 `.claude/skills/` 或 `AGENTS.md` 的智能体。

[English](./README.md)

## 快速开始

直接从 GitHub 安装（尚未发布到 npm）：

```bash
# 在你的项目中安装技能（创建 .claude/skills/openipd-*，并更新 AGENTS.md）
npx github:wangboy91/openipd init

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
| `openipd-release-management` | 发布 | GA | 07-发布/发布计划文档.md |

每个技能 = 一套交互式引导流程（需求梳理 → 方案设计 → 评审检查清单）+ 文档模板 + 评审标准。每个阶段结束都有决策评审点（CDCP / PDCP / ADCP / GA），通过后才进入下一阶段。

## 命令说明

```
openipd init [--path <dir>] [--force]   安装技能，并把工作流说明写入 AGENTS.md/CLAUDE.md
openipd list                            列出 7 个阶段技能与决策评审点
openipd create <项目名> [--path <dir>]   脚手架创建 output/projects/<项目名>/ 各阶段目录
openipd validate [项目名] [--path <dir>] 校验交付物：已产出 / 缺失 / 未开始 + 评审项未勾选统计
```

`validate` 的校验策略：只把**当前进度之前**缺失的阶段判为失败（exit 1），用于发现“跳阶段”；尚未开始的后续阶段不算问题。

## init 之后的项目结构

```
your-project/
├── .claude/skills/openipd-*/       # 7 个技能（SKILL.md + templates/ + references/）
├── AGENTS.md                       # 自动追加的 OpenIPD 工作流说明
└── output/projects/<项目名>/        # 阶段文档，01-立项 ... 07-发布
```

## 文档

- [IPD 流程说明（中文全文）](./docs/ipd-process.zh-CN.md)
- [IPD process overview (English)](./docs/ipd-process.md)

## 参与贡献

欢迎提 Issue 和 PR：[wangboy91/openipd](https://github.com/wangboy91/openipd)

## 许可证

[MIT](./LICENSE) © OpenIPD Contributors
