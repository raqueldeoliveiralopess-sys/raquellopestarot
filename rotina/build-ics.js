// Gera rotina.ics (horários padrão). Uso: node build-ics.js
const fs=require('fs'),path=require('path'),{ics}=require('./rotina.js');
const s=ics();fs.writeFileSync(path.join(__dirname,'rotina.ics'),s);
console.log('rotina.ics:',(s.match(/BEGIN:VEVENT/g)||[]).length,'lembretes');
