// Gera alertas.ics a partir de data.js: um lembrete semanal às 20h30 na véspera de cada dia.
// Uso: node build-ics.js
const fs=require('fs'),path=require('path');
const {DIAS}=require('./data.js');
const BY=['MO','TU','WE','TH','FR','SA','SU'];           // dia do cardápio
const esc=s=>s.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
const fold=l=>{const b=Buffer.from(l,'utf8');if(b.length<=73)return l;let o=[],s=l;while(Buffer.byteLength(s)>73){let n=73;while(Buffer.byteLength(s.slice(0,n))>73)n--;o.push(s.slice(0,n));s=' '+s.slice(n)}o.push(s);return o.join('\r\n')};
const base=new Date(Date.UTC(2026,10,30));                // segunda-feira, 30/11/2026
const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Freezer da Familia//PT','CALSCALE:GREGORIAN','X-WR-CALNAME:Freezer da Família'];
DIAS.forEach((d,i)=>{
  const ev=new Date(base);ev.setUTCDate(base.getUTCDate()+i-1);   // noite anterior
  const ymd=ev.toISOString().slice(0,10).replace(/-/g,'');
  const desc=`Passar do freezer para a geladeira:\n`+d.v.map(x=>'• '+x).join('\n')+`\n\nAmanhã (${d.d}): almoço ${d.a.t}; jantar ${d.j.t}.`;
  out.push('BEGIN:VEVENT',`UID:freezer-${d.c}@freezer-da-familia`,'DTSTAMP:20261201T000000Z',
    `DTSTART:${ymd}T203000`,`DTEND:${ymd}T204500`,`RRULE:FREQ=WEEKLY;BYDAY=${BY[(i+6)%7]}`,
    `SUMMARY:${esc('Freezer → geladeira para '+d.d.toLowerCase())}`,`DESCRIPTION:${esc(desc)}`,
    'URL:https://freezer-da-familia.netlify.app/','BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${esc('Tirar do freezer para '+d.d.toLowerCase())}`,'TRIGGER:PT0M','END:VALARM','END:VEVENT');
});
out.push('END:VCALENDAR');
fs.writeFileSync(path.join(__dirname,'alertas.ics'),out.map(fold).join('\r\n')+'\r\n');
console.log('alertas.ics gerado com',DIAS.length,'lembretes');
