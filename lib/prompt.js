// Minimal zero-dependency interactive multi-select prompt for TTYs.
// Keys: ↑/↓ or j/k to move, space to toggle, a to toggle all, enter to
// confirm, ctrl+c to abort. Non-TTY environments skip the prompt (null).
import readline from 'node:readline';

const UP = '\x1b[1A';
const CLEAR_LINE = '\x1b[2K';

function renderLine(item, cursor, checked) {
  const box = checked ? '[x]' : '[ ]';
  const pointer = cursor ? '>' : ' ';
  const hint = item.hint ? `    ${item.hint}` : '';
  return `${pointer} ${box} ${item.label}${hint}`;
}

export async function multiselect({ title, items, checked = [] }) {
  const input = process.stdin;
  const output = process.stdout;
  if (!input.isTTY || !output.isTTY) return null;

  const state = items.map((it) => checked.includes(it.value));
  let cursor = 0;
  let hint = '';
  let linesDrawn = 0;

  function draw() {
    if (linesDrawn > 0) {
      output.write(UP.repeat(linesDrawn) + CLEAR_LINE.repeat(linesDrawn) + UP.repeat(linesDrawn));
    }
    const lines = [title, ''];
    for (let i = 0; i < items.length; i++) lines.push(renderLine(items[i], i === cursor, state[i]));
    lines.push('');
    lines.push(hint || '(↑/↓ 移动, 空格 勾选, a 全选, 回车 确认)');
    output.write(lines.join('\n') + '\n');
    linesDrawn = lines.length;
  }

  return new Promise((resolve) => {
    readline.emitKeypressEvents(input);
    input.setRawMode(true);
    input.resume();

    function cleanup() {
      input.setRawMode(false);
      input.pause();
      input.removeListener('keypress', onKey);
    }

    function onKey(_str, key) {
      if (!key) return;
      if (key.ctrl && key.name === 'c') {
        cleanup();
        output.write('\n');
        resolve(null);
        return;
      }
      if (key.name === 'up' || key.name === 'k') {
        cursor = (cursor - 1 + items.length) % items.length;
      } else if (key.name === 'down' || key.name === 'j') {
        cursor = (cursor + 1) % items.length;
      } else if (key.name === 'space') {
        state[cursor] = !state[cursor];
      } else if (key.name === 'a') {
        const all = state.every(Boolean);
        for (let i = 0; i < state.length; i++) state[i] = !all;
      } else if (key.name === 'return' || key.name === 'enter') {
        if (!state.some(Boolean)) {
          hint = '至少选择一个工具,按空格勾选';
          draw();
          return;
        }
        cleanup();
        output.write('\n');
        resolve(items.filter((_, i) => state[i]).map((it) => it.value));
        return;
      } else {
        return;
      }
      hint = '';
      draw();
    }

    draw();
    input.on('keypress', onKey);
  });
}
