# The IPD Process for Software R&D (Overview)

> This is a condensed English overview. See [ipd-process.zh-CN.md](./ipd-process.zh-CN.md) for the full process document (Chinese).

IPD (Integrated Product Development) is a product development methodology that drives product delivery from concept to market through cross-functional collaboration, structured phases, and stage-gate decision reviews.

## Core Ideas

- **Market-driven**: start from customer needs and market opportunities
- **Cross-functional teams**: break silos with PDT / LMT / IPMT organizations
- **Structured phases**: explicit stages, each with inputs, outputs and a decision checkpoint
- **Parallel engineering**: later-phase concerns are considered early
- **Built-in quality**: quality control at every phase, not after the fact

## Core Organizations

| Org | Responsibility | Composition |
|-----|----------------|-------------|
| **PDT** (Product Development Team) | Execute the development project | PM, architects, dev, QA, ops, security, finance, etc. |
| **LMT** (Lifecycle Management Team) | Post-launch maintenance and optimization | Ops, support, product optimization |
| **IPMT** (Integrated Portfolio Management Team) | Investment decisions and resource allocation | Executives, function heads |

## The Six Phases

```
Concept -> Plan -> Develop -> Verify -> Release -> Lifecycle
  CDCP     PDCP    ADCP      GA        GA        (EOL)
```

| # | Phase | Goal | Key deliverables | Checkpoint |
|---|-------|------|------------------|------------|
| 1 | Concept | Validate market opportunity and product concept | Project charter (with MRD), requirement analysis, risk assessment | CDCP |
| 2 | Plan | Detailed plan and preliminary design | Preliminary design doc, detailed design (PRD), project plan, WBS | PDCP |
| 3 | Develop | Detailed design, architecture, coding, unit tests | Architecture design doc, one-page designs per module, code, test reports | ADCP |
| 4 | Verify | Validate against requirements and quality bar | Test plan, test cases, test report, internal validation report | GA decision |
| 5 | Release | Ship to market | Release plan, runbooks, training material, launch checklist | GA |
| 6 | Lifecycle | Maintain, optimize, retire | Maintenance plans, EOL plan | (EOL) |

## Phase Deliverable Folders (OpenIPD convention)

```
output/projects/<project>/
├── 01-立项/        项目立项文档.md            (CDCP)
├── 02-概要设计/    概要设计文档.md            (PDCP)
├── 03-详细设计/    需求详情设计文档.md        (PDCP)
├── 04-架构设计/    架构设计文档.md            (ADCP)
├── 05-一页纸/      {模块名}_一页纸设计.md     (ADCP, per module)
├── 06-测试方案/    测试方案文档.md            (GA)
├── 07-测试用例/    测试用例文档.md            (GA)
└── 08-发布/        发布计划文档.md            (GA)
```

## Decision Checkpoints

Each gate reviews whether the project may proceed:

- **CDCP** - is the market opportunity real, the concept feasible, the investment justified, the risks controllable?
- **PDCP** - is the design complete and feasible, the plan sound, resources in place?
- **ADCP** - is the product release-ready: quality, docs, training complete?
- **GA** - can the product go broadly to market: launch readiness, support systems in place?

Pass a gate only with complete deliverables; `openipd validate` helps check that.
