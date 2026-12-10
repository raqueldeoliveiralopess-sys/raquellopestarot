// Gera planner.ics (horários padrão). Uso: node build-ics.js
const fs=require('fs'),path=require('path'),{ics}=require('./plano.js');
const s=ics();fs.writeFileSync(path.join(__dirname,'planner.ics'),s);
console.log('planner.ics:',(s.match(/BEGIN:VEVENT/g)||[]).length,'lembretes');
