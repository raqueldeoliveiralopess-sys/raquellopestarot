// Gera rotina.ics (horários padrão). Uso: node build-ics.js
const fs=require('fs'),path=require('path'),{ics}=require('./rotina.js');
const s=ics({repouso:true});fs.writeFileSync(path.join(__dirname,'rotina.ics'),s);
const t=ics({todos:true,repouso:true});fs.writeFileSync(path.join(__dirname,'rotina-completa.ics'),t);console.log('completa:',(t.match(/BEGIN:VEVENT/g)||[]).length);
console.log('rotina.ics:',(s.match(/BEGIN:VEVENT/g)||[]).length,'lembretes');
