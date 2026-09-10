// OpenIPD skill registry: the single source of truth for phases, deliverables
// and decision checkpoints. Keep in sync with skills/*/SKILL.md.
export const SKILLS = [
  {
    id: 'openipd-project-initiation',
    title: '项目立项',
    titleEn: 'Project Initiation',
    phase: 'concept',
    phaseLabel: '概念阶段',
    phaseLabelEn: 'Concept',
    decision: 'CDCP',
    dir: '01-立项',
    deliverable: '项目立项文档.md',
  },
  {
    id: 'openipd-preliminary-design',
    title: '概要设计',
    titleEn: 'Preliminary Design',
    phase: 'plan',
    phaseLabel: '计划阶段',
    phaseLabelEn: 'Plan',
    decision: 'PDCP',
    dir: '02-概要设计',
    deliverable: '概要设计文档.md',
  },
  {
    id: 'openipd-detailed-design',
    title: '详细设计',
    titleEn: 'Detailed Design (PRD)',
    phase: 'plan',
    phaseLabel: '计划阶段',
    phaseLabelEn: 'Plan',
    decision: 'PDCP',
    dir: '03-详细设计',
    deliverable: '需求详情设计文档.md',
  },
  {
    id: 'openipd-architecture-design',
    title: '架构设计',
    titleEn: 'Architecture Design',
    phase: 'develop',
    phaseLabel: '开发阶段',
    phaseLabelEn: 'Develop',
    decision: 'ADCP',
    dir: '04-架构设计',
    deliverable: '架构设计文档.md',
  },
  {
    id: 'openipd-onepage-design',
    title: '一页纸设计',
    titleEn: 'One-page Design',
    phase: 'develop',
    phaseLabel: '开发阶段',
    phaseLabelEn: 'Develop',
    decision: 'ADCP',
    dir: '05-一页纸',
    deliverable: null, // 按模块产出：{模块名称}_一页纸设计.md
    deliverablePattern: '*_一页纸设计.md',
    deliverableLabel: '{模块名}_一页纸设计.md',
  },
  {
    id: 'openipd-test-plan',
    title: '测试方案',
    titleEn: 'Test Plan',
    phase: 'verify',
    phaseLabel: '验证阶段',
    phaseLabelEn: 'Verify',
    decision: 'GA',
    dir: '06-测试方案',
    deliverable: '测试方案文档.md',
  },
  {
    id: 'openipd-test-case-design',
    title: '测试用例设计',
    titleEn: 'Test Case Design',
    phase: 'verify',
    phaseLabel: '验证阶段',
    phaseLabelEn: 'Verify',
    decision: 'GA',
    dir: '07-测试用例',
    deliverable: '测试用例文档.md',
  },
  {
    id: 'openipd-release-management',
    title: '发布管理',
    titleEn: 'Release Management',
    phase: 'release',
    phaseLabel: '发布阶段',
    phaseLabelEn: 'Release',
    decision: 'GA',
    dir: '08-发布',
    deliverable: '发布计划文档.md',
  },
  {
    id: 'openipd-requirement-change',
    title: '需求变更',
    titleEn: 'Requirement Change',
    phase: 'lifecycle',
    phaseLabel: '生命周期阶段',
    phaseLabelEn: 'Lifecycle',
    decision: '变更评审',
    dir: '09-需求变更',
    deliverable: null, // 按变更产出：{变更编号}_{变更名称}_需求变更文档.md
    deliverablePattern: '*_需求变更文档.md',
    deliverableLabel: '{变更编号}_{变更名称}_需求变更文档.md',
  },
];

export const PHASES = [
  { key: 'concept', label: '概念阶段', labelEn: 'Concept', decision: 'CDCP' },
  { key: 'plan', label: '计划阶段', labelEn: 'Plan', decision: 'PDCP' },
  { key: 'develop', label: '开发阶段', labelEn: 'Develop', decision: 'ADCP' },
  { key: 'verify', label: '验证阶段', labelEn: 'Verify', decision: 'GA' },
  { key: 'release', label: '发布阶段', labelEn: 'Release', decision: 'GA' },
  { key: 'lifecycle', label: '生命周期阶段', labelEn: 'Lifecycle', decision: '变更评审' },
];

// The section appended to AGENTS.md / CLAUDE.md by `openipd init`.
// locations: the skill/rules locations actually installed for the selected
// agents, e.g. ['.claude/skills/openipd-*/', '.clinerules/'].
export function agentsSection(locations) {
  const where = locations.map((l) => '`' + l + '`').join(' and ');
  return `## OpenIPD

This project uses [OpenIPD](https://github.com/wangboy91/openipd) - an IPD
(Integrated Product Development) R&D lifecycle skill set for AI coding agents.

- Skills are installed under ${where}. Trigger them in
  conversation (e.g. "我要做架构设计" / "help me do the architecture design").
- Every project produces its documents under \`output/projects/<项目名>/\`,
  one folder per phase: 01-立项 -> 08-发布.
- Run \`npx openipd validate\` to check phase deliverable completeness.

Phase -> decision checkpoint: 概念(CDCP) -> 计划(PDCP) -> 开发(ADCP) -> 验证(GA) -> 发布(GA).
`;
}
