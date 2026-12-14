const fs = require('fs');
const files = ['main.js', 'server.js', 'data_gen.js', 'index.html', 'cutscenes.js'];
files.forEach(f => {
  try {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    lines.forEach((l, i) => {
      if(l.includes('침략') || l.includes('에너지') || l.includes('구역') || l.includes('100') || l.includes('점령')) {
        console.log(`${f}:${i+1}:${l}`);
      }
    });
  } catch(e){}
});
