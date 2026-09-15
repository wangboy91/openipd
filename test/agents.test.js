// Tests for install-target resolution (lib/agents.js).
// Run: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTargets, AGENT_IDS, DEFAULT_AGENTS, SHARED_TARGET } from '../lib/agents.js';

test('shared is a valid id and resolves to the single shared skills dir', () => {
  assert.ok(AGENT_IDS.includes('shared'));
  const { agents, skillsDirs, rulesAgents } = resolveTargets(['shared']);
  assert.deepEqual(skillsDirs, ['.agents/skills']);
  assert.equal(rulesAgents.length, 0);
  assert.ok(agents.some((a) => a.id === 'shared' && a.dir === SHARED_TARGET.dir));
});

test('shared dedupes with .agents-based tools into one copy', () => {
  const { skillsDirs, rulesAgents } = resolveTargets(['shared', 'codex', 'cursor']);
  assert.deepEqual(skillsDirs, ['.agents/skills']);
  assert.equal(rulesAgents.length, 0);
});

test('shared combines with claude into two skills dirs', () => {
  const { skillsDirs } = resolveTargets(['shared', 'claude']);
  assert.deepEqual([...skillsDirs].sort(), ['.agents/skills', '.claude/skills']);
});

test('all expands to two skills dirs and three rules agents (unchanged artifacts)', () => {
  const { skillsDirs, rulesAgents } = resolveTargets(['all']);
  assert.deepEqual([...skillsDirs].sort(), ['.agents/skills', '.claude/skills']);
  assert.equal(rulesDirs(rulesAgents), 3);
});

test('unknown id errors and lists shared among valid ids', () => {
  assert.throws(() => resolveTargets(['foo']), /valid: .*shared.*all/);
});

test('default agents unchanged for backwards compatibility', () => {
  assert.deepEqual(DEFAULT_AGENTS, ['claude']);
});

function rulesDirs(rulesAgents) {
  return new Set(rulesAgents.map((a) => a.dir)).size;
}
