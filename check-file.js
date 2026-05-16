const fs = require('fs');
const content = fs.readFileSync('C:/Users/GoalV/kimi-work/plus-uniapp/src/pages/record/video-segments.vue', 'utf8');
const nonAscii = [];
for (let i = 0; i < content.length; i++) {
  const code = content.charCodeAt(i);
  if (code > 127) {
    const char = content[i];
    const ctx = content.slice(Math.max(0, i-10), i+11).replace(/\n/g, '\\n');
    nonAscii.push({pos: i, code: code.toString(16), char, ctx});
  }
}
console.log('Non-ASCII chars:', nonAscii.length);
for (const item of nonAscii.slice(0, 20)) {
  console.log('  pos ' + item.pos + ' U+' + item.code + ' [' + item.char + '] ...' + item.ctx + '...');
}
