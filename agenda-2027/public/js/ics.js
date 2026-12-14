// Monta arquivos .ics (calendário) para a agenda do celular. Eventos de dia inteiro, sem hora e sem fuso.

import { somarDias } from "./datas.js";

const compacta = (data) => data.replaceAll("-", "");
const escapar = (s) => String(s).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");

// Linhas de até 75 bytes, como o formato pede.
function dobrar(linha) {
  const enc = new TextEncoder();
  if (enc.encode(linha).length <= 75) return linha;
  const partes = [];
  let atual = "";
  for (const ch of linha) {
    if (enc.encode(atual + ch).length > (partes.length ? 74 : 75)) { partes.push(atual); atual = ch; }
    else atual += ch;
  }
  partes.push(atual);
  return partes.join("\r\n ");
}

function calendario(nome, eventos) {
  const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Agenda 2027//PT-BR", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${escapar(nome)}`];
  for (const e of eventos) {
    linhas.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}@agenda-2027`,
      "DTSTAMP:20261214T000000Z",
      `DTSTART;VALUE=DATE:${compacta(e.de)}`,
      `DTEND;VALUE=DATE:${compacta(somarDias(e.ate || e.de, 1))}`,
      `SUMMARY:${escapar(e.titulo)}`,
    );
    if (e.descricao) linhas.push(`DESCRIPTION:${escapar(e.descricao)}`);
    linhas.push("TRANSP:TRANSPARENT", "END:VEVENT");
  }
  linhas.push("END:VCALENDAR");
  return linhas.map(dobrar).join("\r\n") + "\r\n";
}

/** O calendário do GPS: uma marcação por dia e tipo, mais as janelas de revisão. */
export function icsDoGps(plano) {
  const eventos = [];
  for (const mes of plano.meses) {
    for (const tipo of ["dinheiro", "conversa", "comecar"]) {
      for (const data of mes.gps[tipo] || []) {
        eventos.push({
          uid: `gps-${compacta(data)}-${tipo}`, de: data,
          titulo: `GPS: ${plano.tiposGps[tipo].rotulo}`,
          descricao: `Serve para: ${plano.tiposGps[tipo].uso}.`,
        });
      }
    }
  }
  eventos.sort((a, b) => (a.de < b.de ? -1 : a.de > b.de ? 1 : 0));
  for (const j of plano.janelasRevisao) {
    eventos.push({ uid: `gps-revisao-${compacta(j.de)}`, de: j.de, ate: j.ate, titulo: "GPS: janela de revisão", descricao: j.regra });
  }
  return calendario("GPS da Carreira", eventos);
}

/** Os passos com data (e cada aula de segunda), menos os escondidos. */
export function icsDosPassos(modelo, rotuloFrente) {
  const eventos = [];
  for (const p of modelo.passos) {
    if (p.oculto) continue;
    const descricao = [rotuloFrente(p.frente), p.nota].filter(Boolean).join("\n");
    if (p.aulas) for (const a of p.aulas) eventos.push({ uid: `passo-${p.id}-${compacta(a.data)}`, de: a.data, titulo: p.texto, descricao });
    else if (p.data) eventos.push({ uid: `passo-${p.id}`, de: p.data, titulo: p.texto, descricao });
  }
  eventos.sort((a, b) => (a.de < b.de ? -1 : a.de > b.de ? 1 : 0));
  return calendario("Agenda 2027: passos", eventos);
}
