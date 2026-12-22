/* Meu Treino em Casa — lógica do app (sem dependências). Dados ficam no aparelho (localStorage). */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const KEY = 'treino-casa-v1';
  const S = Object.assign({ log: {}, weights: {}, measures: [], hist: {} }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  // ---------- datas ----------
  const dkey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const widx = (d) => (d.getDay() + 6) % 7; // 0 = segunda
  const monday = (d) => addDays(d, -widx(d));
  const fmt = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

  // ---------- jornada: semanas contadas desde o primeiro uso; a cada 8 semanas, uma semana leve ----------
  if (!S.start) { S.start = dkey(monday(today())); save(); }
  const weekNo = (d) => Math.max(1, Math.round((monday(d) - parse(S.start)) / 6048e5) + 1);
  const isLight = (d) => weekNo(d) % 8 === 0;

  // treino do dia já ajustado: semana leve (menos séries) e "dia corrido" (versão de 15 min)
  function dayBlocks(d) {
    const express = !!(S.log[dkey(d)] && S.log[dkey(d)].express), light = isLight(d);
    const ph = CORE[S.corePhase] ? S.corePhase : 1, swap = Math.ceil(weekNo(d) / 8) % 2 === 0;
    return PLAN[widx(d)].blocks.map((b) => (b.core ? { ...b, title: `${b.title} · fase ${ph}`, note: CORE[ph].note, items: CORE[ph][b.core] } : b))
      .map((b) => ({ ...b, items: (express ? b.items.slice(0, 1) : b.items).map((x) => {
      if (swap && ALT[x.ex]) x = { ...x, ex: ALT[x.ex], alt: true };
      if (x.bike) return express && x.segs.reduce((a, g) => a + g[1], 0) > 10 ? { bike: true, title: 'Bike 10 min', segs: [['Pedal moderado', 10, 'moderado']] } : x;
      let sets = x.sets;
      if (light) sets = Math.max(1, Math.ceil(sets * .6));
      if (express) sets = Math.min(sets, 2);
      return sets === x.sets ? x : { ...x, sets };
    }) }));
  }

  let tab = 'meta';
  let sel = today(); // dia exibido na aba Treino

  // ---------- progresso do dia ----------
  const flat = (blocks) => blocks.flatMap((b, bi) => b.items.map((item, ii) => ({ item, key: `${bi}-${ii}`, n: item.bike ? 1 : item.sets })));
  const dayLog = (k, create) => S.log[k] || (create ? (S.log[k] = { sets: {}, done: false }) : { sets: {}, done: false });
  const dayProgress = (d) => {
    const items = flat(dayBlocks(d)), log = dayLog(dkey(d));
    const total = items.reduce((a, x) => a + x.n, 0);
    const done = items.reduce((a, x) => a + Math.min(log.sets[x.key] || 0, x.n), 0);
    return { total, done, pct: total ? Math.round(done / total * 100) : 0 };
  };
  const isDone = (d) => !!(S.log[dkey(d)] && S.log[dkey(d)].done);
  const streak = () => {
    let d = today(), n = 0;
    if (!isDone(d)) d = addDays(d, -1);
    while (isDone(d)) { n++; d = addDays(d, -1); }
    return n;
  };
  const weekCount = (mon) => PLAN.filter((_, i) => isDone(addDays(mon, i))).length;
  const weekStreak = () => { // semanas seguidas com 5 ou mais treinos
    let m = monday(today()), n = weekCount(m) >= 5 ? 1 : 0;
    for (m = addDays(m, -7); weekCount(m) >= 5; m = addDays(m, -7)) n++;
    return n;
  };

  // ---------- cargas: histórico por exercício e aviso de quando subir ----------
  const curKg = (item) => S.weights[item.ex] ?? item.kg;
  function record(ex, k, kg) {
    const h = S.hist[ex] ||= [], e = h.find((x) => x.d === k);
    if (kg == null) { S.hist[ex] = h.filter((x) => x.d !== k); return; }
    if (e) e.kg = kg; else { h.push({ d: k, kg }); h.sort((a, b) => (a.d < b.d ? -1 : 1)); }
    if (h.length > 400) h.shift();
  }
  function nextUp(item, d) {
    if (!item.w || isLight(d)) return '';
    const cur = curKg(item), last = (S.hist[item.ex] || []).filter((x) => x.d < dkey(d)).slice(-2);
    if (last.length < 2 || last.some((x) => x.kg !== cur)) return '';
    if (cur + 2 > 18) return `<p class="up">🏆 Você chegou ao limite do kit aqui (18 kg). Desça em 3–4 s, faça pausa embaixo ou una as barras.</p>`;
    return `<button class="up" type="button" data-up="${item.ex}" data-kg="${cur + 2}">⬆ 2 treinos completos com ${cur} kg. Fez o máximo de repetições em todas as séries? <b>Subir para ${cur + 2} kg</b></button>`;
  }

  // ---------- peças de interface ----------
  const anim = (id, lazy = true) => `<div class="anim"><img src="img/${id}_0.webp" alt="" ${lazy ? 'loading="lazy"' : ''}><img src="img/${id}_1.webp" alt="" ${lazy ? 'loading="lazy"' : ''}></div>`;

  function openEx(id) {
    const e = EX[id];
    $('#modal-body').innerHTML = `
      <div class="m-imgs">
        <figure><img src="img/${id}_0.webp" alt="${e.n} — posição inicial"><figcaption>1 · Início</figcaption></figure>
        <figure><img src="img/${id}_1.webp" alt="${e.n} — posição final"><figcaption>2 · Final</figcaption></figure>
      </div>
      <div class="m-body">
        <h2>${e.n}</h2><p class="g">${e.g}</p>
        <ol>${e.how.map((h) => `<li>${h}</li>`).join('')}</ol>
        <div class="m-tip">💡 ${e.tip}</div>
        ${(S.hist[id] || []).length ? `<p class="m-hist"><b>Suas cargas:</b> ${S.hist[id].slice(-6).map((x) => `${x.d.slice(8)}/${x.d.slice(5, 7)} · ${x.kg} kg`).join(' → ')}</p>` : ''}
        <button class="btn wide" style="margin:0" data-close type="button">Entendi</button>
      </div>`;
    $('#modal').showModal();
  }
  $('#modal').addEventListener('click', (ev) => {
    if (ev.target.closest('[data-cropsave]') && crop) {
      const c = crop, pos = { x: Math.round(c.pos.x * 10) / 10, y: Math.round(c.pos.y * 10) / 10, z: c.pos.z };
      $('#modal').close(); return c.store.setPos(c.id, pos).then(() => render(true));
    }
    if (ev.target.closest('[data-croprm]') && crop) {
      if (!confirm('Remover esta foto?')) return;
      const c = crop; $('#modal').close(); return c.store.del(c.id).then(() => render(true));
    }
    if (ev.target.id === 'modal' || ev.target.closest('[data-close]')) $('#modal').close();
  });

  // ---------- MURAL DA META (fotos ficam só neste aparelho, em IndexedDB) ----------
  const openDB = (() => {
    let p;
    return () => (p ||= new Promise((res, rej) => {
      const r = indexedDB.open('treino-mural', 2);
      r.onupgradeneeded = () => { for (const n of ['pics', 'evo']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
  })();
  function photoStore(name) {
    let pics = [], n = 0;
    const tx = (mode, fn) => openDB().then((db) => new Promise((res, rej) => {
      const t = db.transaction(name, mode), rq = fn(t.objectStore(name));
      t.oncomplete = () => res(rq.result); t.onerror = () => rej(t.error);
    }));
    async function shrink(file) {
      const bmp = await createImageBitmap(file), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise((r) => c.toBlob(r, 'image/jpeg', .82));
    }
    return {
      get pics() { return pics; },
      async load() {
        try { pics = (await tx('readonly', (s) => s.getAll())).map((p) => ({ id: p.id, d: p.d, pos: p.pos, url: URL.createObjectURL(p.blob) })); }
        catch (e) { pics = []; }
      },
      async add(files) {
        let fail = 0;
        for (const f of files) {
          try { const blob = await shrink(f), id = Date.now() * 100 + (n++ % 100), d = dkey(today()); await tx('readwrite', (s) => s.put({ id, blob, d })); pics.push({ id, d, url: URL.createObjectURL(blob) }); }
          catch (e) { fail++; }
        }
        return fail;
      },
      async del(id) { await tx('readwrite', (s) => s.delete(id)); pics = pics.filter((p) => p.id !== id); },
      async setPos(id, pos) {
        await tx('readwrite', (s) => { const r = s.get(id); r.onsuccess = () => { if (r.result) { r.result.pos = pos; s.put(r.result); } }; return r; });
        const p = pics.find((x) => x.id === id); if (p) p.pos = pos;
      },
    };
  }
  // enquadramento escolhido pela usuária: posição (x, y em %) e zoom
  const fit = (p, def) => { const { x, y, z } = p.pos || def; return `style="object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%"`; };
  const DEF = { pics: { x: 50, y: 25, z: 1 }, evo: { x: 50, y: 50, z: 1 } };

  // editor: arrastar para posicionar, controle para aproximar
  let crop = null;
  function openCrop(store, name, id, ratio) {
    const pic = store.pics.find((x) => x.id === id); if (!pic) return;
    crop = { store, id, pos: { ...(pic.pos || DEF[name]) } };
    $('#modal-body').innerHTML = `<div class="crop" style="aspect-ratio:${ratio}"><img id="crop-img" src="${pic.url}" alt="Foto para enquadrar" draggable="false" ${fit(crop, DEF[name])}></div>
      <div class="m-body"><p class="m-hist" style="margin-bottom:8px">Arraste a foto para enquadrar e use o controle para aproximar.</p>
        <label class="zoom">Zoom <input type="range" id="crop-z" min="1" max="3" step="0.01" value="${crop.pos.z}"></label>
        <div class="row"><button class="btn ghost" type="button" data-croprm>Remover</button><button class="btn ghost" type="button" data-close>Cancelar</button><button class="btn" type="button" data-cropsave>Salvar</button></div></div>`;
    const img = $('#crop-img'), box = img.parentElement, apply = () => { const { x, y, z } = crop.pos; img.style.objectPosition = `${x}% ${y}%`; img.style.transformOrigin = `${x}% ${y}%`; img.style.transform = `scale(${z})`; };
    let last = null;
    box.onpointerdown = (e) => { last = [e.clientX, e.clientY]; box.setPointerCapture(e.pointerId); };
    box.onpointermove = (e) => {
      if (!last || !img.naturalWidth) return;
      const W = box.clientWidth, H = box.clientHeight, sc = Math.max(W / img.naturalWidth, H / img.naturalHeight), z = crop.pos.z;
      const rx = z * (img.naturalWidth * sc - W) + (z - 1) * W, ry = z * (img.naturalHeight * sc - H) + (z - 1) * H;
      const clamp = (v) => Math.min(100, Math.max(0, v));
      if (rx > 1) crop.pos.x = clamp(crop.pos.x - (e.clientX - last[0]) / rx * 100);
      if (ry > 1) crop.pos.y = clamp(crop.pos.y - (e.clientY - last[1]) / ry * 100);
      last = [e.clientX, e.clientY]; apply();
    };
    box.onpointerup = box.onpointercancel = () => { last = null; };
    $('#crop-z').oninput = (e) => { crop.pos.z = +e.target.value; apply(); };
    $('#modal').showModal();
  }
  const Board = photoStore('pics'), Evo = photoStore('evo');
  const br = (k) => `${k.slice(8)}/${k.slice(5, 7)}/${k.slice(2, 4)}`;

  function viewMeta() {
    const t = today(), plan = PLAN[widx(t)], p = dayProgress(t), mon = monday(t);
    const week = PLAN.filter((_, i) => isDone(addDays(mon, i))).length;
    const quote = QUOTES[Math.floor(t.getTime() / 864e5) % QUOTES.length];
    const pics = Board.pics, peso = ([...S.measures].reverse().find((m) => m.peso) || {}).peso;
    return `<section class="vb">
        <p class="vb-kicker">Meu corpo-meta</p>
        <p class="vb-quote">${quote}</p>
        <div class="vb-wall ${pics.length ? '' : 'empty'}">
          ${pics.map((x) => `<button type="button" class="vb-pic" data-pic="${x.id}" aria-label="Foto do mural, toque para enquadrar ou remover"><img src="${x.url}" alt="" ${fit(x, DEF.pics)}></button>`).join('')}
          ${pics.length ? '' : '<label class="vb-add" for="vb-file"><b>＋</b><span>Toque para montar seu mural com as fotos de inspiração</span></label>'}
        </div>
        <input type="file" accept="image/*" multiple hidden id="vb-file">
        ${pics.length ? '<label class="vb-btn" for="vb-file">Adicionar foto</label>' : ''}
        ${pics.length ? '<p class="vb-hint">Toque em uma foto para enquadrar ou remover. As fotos ficam salvas só neste aparelho.</p>' : '<p class="vb-hint">As fotos ficam salvas só neste aparelho, não vão para a internet.</p>'}
      </section>
      <button class="btn wide" type="button" data-go>${isDone(t) ? '✓ Treino de hoje feito' : `Bora treinar: ${plan.title} ›`}</button>
      <div class="stats">
        <div class="stat"><b>${streak()}</b><span>dias seguidos</span></div>
        <div class="stat"><b>${week}/7</b><span>nesta semana</span></div>
        <div class="stat"><b>${p.pct}%</b><span>do treino de hoje</span></div></div>
      <div class="card"><h3>O que estou construindo</h3>
        <ul class="goals">${GOALS.map((g) => `<li><b>${g[0]}</b><span>${g[1]}</span></li>`).join('')}</ul></div>
      <div class="card"><h3>Proteína do dia</h3>${peso
        ? `<p>Meta: <b>${Math.round(peso * 1.6)} a ${Math.round(peso * 2)} g por dia</b>, para ${peso} kg de peso corporal. Dá cerca de ${Math.round(peso * 1.8 / 4)} g em cada uma de 4 refeições.</p><p style="color:var(--mute);font-size:13px">Referências: 1 ovo ≈ 6 g · 100 g de frango ≈ 30 g · 1 copo de leite ≈ 7 g · 1 concha de feijão ≈ 7 g.</p>`
        : '<p style="color:var(--mute);font-size:14px">Registre seu peso corporal na aba Progresso (Medidas) e sua meta diária de proteína aparece aqui.</p>'}</div>
      <div class="card"><h3>Lembrete diário</h3>
        <p style="color:var(--mute);font-size:14px">Escolha o horário do treino e adicione ao calendário do celular: ele avisa todo dia.</p>
        <div class="row"><input type="time" id="rem" value="${S.rem || '07:00'}" aria-label="Horário do treino"><button class="btn" type="button" data-ics>Adicionar ao calendário</button></div></div>
      <div class="card"><h3>Meu porquê</h3>
        <textarea id="why" rows="3" placeholder="Escreva por que você começou. Releia nos dias difíceis.">${(S.why || '').replace(/</g, '&lt;')}</textarea></div>`;
  }

  // ---------- TREINO ----------
  function viewHoje() {
    const plan = PLAN[widx(sel)], k = dkey(sel), log = dayLog(k), p = dayProgress(sel), light = isLight(sel);
    const mon = monday(sel), tk = dkey(today());
    const days = PLAN.map((pl, i) => {
      const d = addDays(mon, i);
      return `<button type="button" data-day="${dkey(d)}" class="${dkey(d) === k ? 'sel' : ''} ${dkey(d) === tk ? 'today' : ''} ${isDone(d) ? 'done' : ''}">${pl.short}<b>${d.getDate()}</b><i></i></button>`;
    }).join('');

    const blocks = dayBlocks(sel).map((b, bi) => `
      <h3 class="block-title">${b.title}</h3>${b.note ? `<p class="block-note">${b.note}</p>` : ''}
      ${b.items.map((item, ii) => {
        const key = `${bi}-${ii}`, n = log.sets[key] || 0;
        if (item.bike) {
          const tot = item.segs.reduce((a, s) => a + s[1], 0);
          return `<div class="ex bike ${n ? 'complete' : ''}">
            <div class="ex-head"><div class="bike-ico">🚴‍♀️</div>
              <div class="ex-info"><b>${item.title}</b><span>${tot} min no total</span></div></div>
            <ul class="segs">${compact(item.segs).map((s) => `<li><span>${s[0]}</span><span>${s[1]} <i class="tag ${s[2]}">${s[2]}</i></span></li>`).join('')}</ul>
            <div class="ex-foot"><button class="btn ghost" type="button" data-bike="${key}">▶ Iniciar cronômetro</button>
              <div class="sets"><button type="button" class="${n ? 'on' : ''}" data-set="${key}" data-i="0" aria-label="Marcar como feito">✓</button></div></div>
          </div>`;
        }
        const e = EX[item.ex], w = S.weights[item.ex];
        return `<div class="ex ${n >= item.sets ? 'complete' : ''}">
          <button class="ex-head" type="button" data-ex="${item.ex}">${anim(item.ex)}
            <div class="ex-info"><b>${e.n}</b><span>${item.sets} × ${item.reps}</span>${item.alt ? '<span class="sug">🔁 Variação deste ciclo</span>' : ''}${item.kg ? `<span class="sug">${w ? 'Sua carga:' : 'Comece com'} ${curKg(item)} kg ${item.one ? '(um halter só)' : 'em cada halter'} · anilhas ${plates(curKg(item))} de cada lado</span>` : ''}<em>Ver como fazer ›</em></div></button>
          <div class="ex-foot">
            <div class="sets">${Array.from({ length: item.sets }, (_, i) => `<button type="button" class="${i < n ? 'on' : ''}" data-set="${key}" data-i="${i}" data-rest="${item.rest}" aria-label="Série ${i + 1}">${i + 1}</button>`).join('')}</div>
            ${item.w ? `<label class="kg">Carga <input type="number" inputmode="decimal" min="0" step="0.5" placeholder="${item.kg}" value="${w ?? ''}" data-w="${item.ex}"> kg</label>` : ''}
          </div>${nextUp(item, sel)}</div>`;
      }).join('')}`).join('');

    return `<div class="days">${days}</div>
      <div class="hero"><small>Semana ${weekNo(sel)}${light ? ' · semana leve' : ''} · ${plan.kind} · ~${log.express ? 15 : plan.min} min</small><h2>${plan.title}</h2>
        <div class="prog"><div style="width:${p.pct}%"></div></div><p>${p.done} de ${p.total} séries concluídas</p>
        ${light ? '<p>🌙 Semana leve: menos séries, mesma carga. É o descanso que faz as próximas 7 semanas renderem.</p>' : ''}
        <button class="hero-btn" type="button" data-express>${log.express ? '↩ Voltar ao treino completo' : '⚡ Dia corrido? Fazer a versão de 15 min'}</button></div>
      ${blocks}
      <button class="btn wide ${log.done ? 'ok' : ''}" type="button" data-finish>${log.done ? '✓ Treino concluído — toque para desfazer' : 'Concluir treino de ' + plan.day.toLowerCase()}</button>`;
  }
  // anilhas (1, 2 e 3 kg) para colocar de cada lado da barra, até 3 por lado
  function plates(kg) {
    let side = Math.round(kg / 2); const out = [];
    for (const p of [3, 2, 1]) while (side >= p && out.length < 3) { out.push(p); side -= p; }
    return out.join(' + ') + ' kg';
  }
  // agrupa os tiros repetidos para a lista ficar curta
  function compact(segs) {
    const shots = segs.filter((s) => s[2] === 'forte');
    if (shots.length < 3) return segs.map((s) => [s[0], `${s[1]} min`, s[2]]);
    const i = segs.findIndex((s) => s[2] === 'forte'), rec = segs[i + 1];
    return [[segs[0][0], `${segs[0][1]} min`, segs[0][2]],
      [`${shots.length}× tiro forte`, `${shots[0][1]} min`, 'forte'],
      [`${shots.length}× recuperação`, `${rec[1]} min`, rec[2]],
      [segs.at(-1)[0], `${segs.at(-1)[1]} min`, segs.at(-1)[2]]];
  }

  // ---------- SEMANA ----------
  function viewSemana() {
    const mon = monday(today());
    const rows = PLAN.map((p, i) => {
      const d = addDays(mon, i);
      return `<tr data-day="${dkey(d)}"><td><b>${p.day}</b><small>${fmt(d)}</small></td>
        <td><b><i class="dot c-${p.color}"></i>${p.title}</b><small>${p.kind}</small></td>
        <td>${p.min} min</td><td>${isDone(d) ? '✅' : dkey(d) === dkey(today()) ? '👉' : '—'}</td></tr>`;
    }).join('');
    const detail = PLAN.map((p, i) => `<div class="card wk-day" style="border-left-color:var(--${p.color})">
        <h3><span>${p.day} — ${p.title}</span><button class="btn ghost" style="padding:4px 12px;min-height:36px" type="button" data-day="${dkey(addDays(mon, i))}">Abrir</button></h3>
        <ol>${dayBlocks(addDays(mon, i)).flatMap((b) => b.items).map((x) => x.bike ? `<li>🚴‍♀️ ${x.title}</li>` : `<li>${EX[x.ex].n} <span>— ${x.sets} × ${x.reps}${x.kg ? ` · ${x.kg} kg` : ''}</span></li>`).join('')}</ol>
      </div>`).join('');
    return `<div class="table-wrap"><table><thead><tr><th>Dia</th><th>Treino</th><th>Duração</th><th>Feito</th></tr></thead><tbody>${rows}</tbody></table></div>
      <button class="btn ghost" type="button" data-print style="width:100%">🖨️ Imprimir / salvar planilha em PDF</button>
      <h3 class="block-title">Planilha detalhada</h3>${detail}`;
  }

  // ---------- EXERCÍCIOS ----------
  function viewExercicios() {
    const groups = {};
    for (const [id, e] of Object.entries(EX)) (groups[e.g.split(' ')[0].replace(/[()]/g, '')] ||= []).push([id, e]);
    return Object.entries(groups).map(([g, list]) => `<h3 class="block-title">${g}</h3><div class="grid">${
      list.map(([id, e]) => `<button class="tile" type="button" data-ex="${id}">${anim(id)}<b>${e.n}</b><span>${e.g}</span></button>`).join('')}</div>`).join('');
  }

  // ---------- PROGRESSO ----------
  function viewProgresso() {
    const t = today(), mon = monday(t);
    const week = PLAN.filter((_, i) => isDone(addDays(mon, i))).length;
    const total = Object.values(S.log).filter((l) => l.done).length;
    const start = addDays(mon, -21);
    const cells = Array.from({ length: 28 }, (_, i) => {
      const d = addDays(start, i);
      return `<div class="${isDone(d) ? 'on' : ''} ${dkey(d) === dkey(t) ? 'now' : ''}">${d.getDate()}</div>`;
    }).join('');
    const ms = [...S.measures].reverse();
    const ph = CORE[S.corePhase] ? S.corePhase : 1, dia = ([...S.measures].reverse().find((m) => m.diastase != null) || {}).diastase;
    const evo = Evo.pics, lastEvo = evo.length ? Math.round((t - parse(evo.at(-1).d)) / 864e5) : null;
    const evoDue = lastEvo == null ? ' Tire as primeiras hoje: são o seu ponto de partida.' : lastEvo >= 30 ? ` <b>Já faz ${lastEvo} dias da última: hora das fotos do mês.</b>` : '';
    const wn = weekNo(t), toLight = 8 - (wn % 8), sinceBk = S.lastBackup ? Math.round((t - parse(S.lastBackup)) / 864e5) : null;
    return `<div class="stats four">
        <div class="stat"><b>${streak()}</b><span>dias seguidos</span></div>
        <div class="stat"><b>${week}/7</b><span>nesta semana</span></div>
        <div class="stat"><b>${weekStreak()}</b><span>semanas seguidas com 5+ treinos</span></div>
        <div class="stat"><b>${total}</b><span>treinos no total</span></div></div>
      <div class="card"><h3>Jornada de 2 anos</h3>
        <div class="prog dark"><div style="width:${Math.min(100, wn / 104 * 100)}%"></div></div>
        <p style="font-size:14px;margin-top:8px">Semana <b>${wn}</b> de 104 · ciclo ${Math.ceil(wn / 8)} · ${isLight(t) ? 'esta é a semana leve' : toLight === 1 ? 'a próxima é a semana leve' : `semana leve em ${toLight} semanas`}</p></div>
      <div class="card"><h3>Últimas 4 semanas</h3>
        <div class="heat">${PLAN.map((p) => `<div class="hd">${p.short[0]}</div>`).join('')}${cells}</div></div>
      <div class="card"><h3>Medidas</h3><p style="color:var(--mute);font-size:14px">Registre a cada 2 semanas, sempre no mesmo horário.</p>
        <form class="form" id="mform">
          <label>Cintura (cm)<input name="cintura" type="number" inputmode="decimal" step="0.1" min="0"></label>
          <label>Peso (kg)<input name="peso" type="number" inputmode="decimal" step="0.1" min="0"></label>
          <label>Diástase (dedos)<input name="diastase" type="number" inputmode="decimal" step="0.5" min="0"></label>
          <button class="btn" style="grid-column:1/-1" type="submit">Salvar medidas de hoje</button>
        </form>
        ${ms.length ? `<div class="table-wrap" style="margin-bottom:0"><table><thead><tr><th>Data</th><th>Cintura</th><th>Peso</th><th>Diástase</th><th></th></tr></thead><tbody>${
          ms.map((m) => `<tr style="cursor:default"><td>${m.date.split('-').reverse().slice(0, 2).join('/')}</td><td>${m.cintura ?? '—'}</td><td>${m.peso ?? '—'}</td><td>${m.diastase ?? '—'}</td><td><button type="button" data-delm="${m.date}" aria-label="Apagar">🗑️</button></td></tr>`).join('')}</tbody></table></div>` : ''}
      </div>
      <div class="card"><h3>Fase do abdômen</h3>
        <div class="seg">${[1, 2, 3].map((n) => `<button type="button" data-phase="${n}" class="${n === ph ? 'on' : ''}">Fase ${n}</button>`).join('')}</div>
        <p style="margin-top:10px"><b>${CORE[ph].name}</b></p>
        <ul>${CORE[ph].base.concat(CORE[ph].plus.filter((x) => !CORE[ph].base.some((y) => y.ex === x.ex))).map((x) => `<li>${EX[x.ex].n}</li>`).join('')}</ul>
        ${ph < 3 ? `<p style="font-size:14px"><b>Quando avançar para a fase ${ph + 1}:</b> ${CORE[ph + 1].when}</p>` : ''}
        <p style="color:var(--mute);font-size:13px">${dia == null ? 'Registre a diástase em Medidas (autoteste no Guia) para acompanhar.' : `Sua última medida: ${dia} dedo(s). Pela medida, a fase indicada é a ${dia <= 1 ? 3 : dia <= 2 ? 2 : 1}${(dia <= 1 ? 3 : dia <= 2 ? 2 : 1) > ph ? ', desde que os exercícios da fase atual estejam sem abaulamento.' : '.'}`}</p></div>
      <div class="card"><h3>Fotos de evolução</h3>
        <p style="color:var(--mute);font-size:14px">Uma vez por mês: mesma luz, mesma roupa, frente, lado e costas. Ficam salvas só neste aparelho.${evoDue}</p>
        ${evo.length >= 2 ? `<div class="m-imgs ba"><figure><img src="${evo[0].url}" alt="Primeira foto" ${fit(evo[0], DEF.evo)}><figcaption>Início · ${br(evo[0].d)}</figcaption></figure><figure><img src="${evo.at(-1).url}" alt="Foto mais recente" ${fit(evo.at(-1), DEF.evo)}><figcaption>Agora · ${br(evo.at(-1).d)}</figcaption></figure></div>` : ''}
        <div class="evo-grid">${evo.map((x) => `<button type="button" class="evo" data-evo="${x.id}" aria-label="Foto de ${br(x.d)}, toque para enquadrar ou remover"><img src="${x.url}" alt="" ${fit(x, DEF.evo)}><span>${br(x.d)}</span></button>`).join('')}
          <label class="evo add"><input type="file" accept="image/*" multiple hidden id="evo-file"><b>＋</b><span>Adicionar</span></label></div></div>
      <div class="card"><h3>Cargas atuais</h3>${
        Object.keys(S.weights).length ? `<ul>${Object.entries(S.weights).filter(([id]) => EX[id]).map(([id, w]) => { const f = (S.hist[id] || [])[0]; return `<li>${EX[id].n}: ${f && f.kg !== w ? `${f.kg} → ` : ''}<b>${w} kg</b></li>`; }).join('')}</ul>`
          : '<p style="color:var(--mute);font-size:14px">Anote a carga nos exercícios e ela aparece aqui.</p>'}</div>
      <div class="card"><h3>Backup dos seus dados</h3>
        <p style="color:var(--mute);font-size:14px">Tudo fica salvo só neste aparelho. Baixe uma cópia de vez em quando para não perder o histórico.${sinceBk == null ? ' Você ainda não fez nenhum backup.' : ` Último backup há ${sinceBk} dia(s).`}</p>
        <div class="row"><button class="btn" type="button" data-export>Baixar backup</button>
          <label class="btn ghost">Restaurar backup<input type="file" accept="application/json,.json" hidden id="imp"></label></div></div>`;
  }

  // ---------- render ----------
  const TITLES = { meta: 'Minha meta', hoje: null, semana: 'Planilha semanal', exercicios: 'Exercícios', progresso: 'Meu progresso', guia: 'Guia e cuidados' };
  function render(keepScroll) {
    const y = scrollY;
    const view = { meta: viewMeta, hoje: viewHoje, semana: viewSemana, exercicios: viewExercicios, progresso: viewProgresso, guia: () => GUIDE }[tab]();
    $('#view').innerHTML = view;
    const isToday = dkey(sel) === dkey(today());
    $('#top-sub').textContent = tab === 'hoje' ? sel.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : '7 dias · halteres + bike';
    $('#top-title').textContent = TITLES[tab] || (isToday ? 'Treino de hoje' : 'Treino de ' + PLAN[widx(sel)].day.toLowerCase());
    $('#streak').textContent = `🔥 ${streak()}`;
    document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    scrollTo(0, keepScroll ? y : 0);
  }

  // ---------- eventos ----------
  $('#tabs').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    tab = b.dataset.tab; if (tab === 'hoje') sel = today(); render();
  });

  $('#view').addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-set],[data-ex],[data-day],[data-bike],[data-finish],[data-print],[data-delm],[data-go],[data-pic],[data-up],[data-express],[data-export],[data-phase],[data-evo],[data-ics]');
    if (!t) return;
    if (t.hasAttribute('data-go')) { tab = 'hoje'; sel = today(); return render(); }
    if (t.dataset.pic) return openCrop(Board, 'pics', +t.dataset.pic, '1');
    if (t.dataset.phase) { S.corePhase = +t.dataset.phase; save(); return render(true); }
    if (t.dataset.evo) return openCrop(Evo, 'evo', +t.dataset.evo, '3/4');
    if (t.hasAttribute('data-ics')) {
      const [h, m] = (S.rem || '07:00').split(':'), d = dkey(today()).replace(/-/g, '');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Meu Treino em Casa//PT-BR', 'BEGIN:VEVENT', 'UID:treino-diario@meu-treino-em-casa',
        `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${h}${m}00`, 'DURATION:PT45M', 'RRULE:FREQ=DAILY', 'SUMMARY:Treino 💪', `URL:${location.origin}/`,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hora do treino', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'treino-diario.ics'; a.click();
      return;
    }
    if (t.dataset.up) { S.weights[t.dataset.up] = +t.dataset.kg; save(); return render(true); }
    if (t.hasAttribute('data-export')) {
      S.lastBackup = dkey(today()); save();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
      a.download = `meu-treino-backup-${S.lastBackup}.json`; a.click();
      return render(true);
    }
    if (t.dataset.ex) return openEx(t.dataset.ex);
    if (t.dataset.day) { const [y, m, d] = t.dataset.day.split('-').map(Number); sel = new Date(y, m - 1, d); tab = 'hoje'; return render(tab !== 'hoje'); }
    if (t.hasAttribute('data-print')) return print();
    if (t.dataset.delm) { S.measures = S.measures.filter((m) => m.date !== t.dataset.delm); save(); return render(true); }

    const k = dkey(sel), log = dayLog(k, true), blocks = dayBlocks(sel);
    if (t.hasAttribute('data-express')) { log.express = !log.express; save(); return render(); }
    if (t.dataset.bike) {
      const [bi, ii] = t.dataset.bike.split('-').map(Number), item = blocks[bi].items[ii];
      return Timer.run(item.segs.map((s) => ({ label: s[0], sec: s[1] * 60, cls: s[2] })), () => { dayLog(k, true).sets[t.dataset.bike] = 1; autoDone(k); save(); render(true); });
    }
    if (t.dataset.set) {
      const i = +t.dataset.i, cur = log.sets[t.dataset.set] || 0;
      const next = i < cur ? i : i + 1;
      log.sets[t.dataset.set] = next;
      const [bi, ii] = t.dataset.set.split('-').map(Number), item = blocks[bi].items[ii];
      if (item.w && !log.express) record(item.ex, k, next >= item.sets ? curKg(item) : null);
      if (next > cur && +t.dataset.rest) Timer.run([{ label: 'Descanso', sec: +t.dataset.rest }]);
      autoDone(k);
    }
    if (t.hasAttribute('data-finish')) log.done = !log.done;
    save(); render(true);
  });
  function autoDone(k) {
    const [y, m, d] = k.split('-').map(Number), p = dayProgress(new Date(y, m - 1, d));
    if (p.done === p.total) S.log[k].done = true;
  }

  $('#view').addEventListener('change', (ev) => {
    if (ev.target.id === 'vb-file') {
      const files = [...ev.target.files]; if (!files.length) return;
      return Board.add(files).then((fail) => { render(true); if (fail) alert(`${fail} foto(s) não puderam ser lidas. Tente outro formato (JPG ou PNG).`); });
    }
    if (ev.target.id === 'evo-file') {
      const files = [...ev.target.files]; if (!files.length) return;
      return Evo.add(files).then((fail) => { render(true); if (fail) alert(`${fail} foto(s) não puderam ser lidas. Tente outro formato (JPG ou PNG).`); });
    }
    if (ev.target.id === 'rem') { S.rem = ev.target.value || '07:00'; return save(); }
    if (ev.target.id === 'imp') {
      const f = ev.target.files[0]; if (!f) return;
      return f.text().then((txt) => {
        const data = JSON.parse(txt);
        if (!data || typeof data.log !== 'object') throw new Error('formato');
        if (!confirm('Restaurar este backup? Os dados atuais deste aparelho serão substituídos.')) return;
        for (const key of Object.keys(S)) delete S[key];
        Object.assign(S, { log: {}, weights: {}, measures: [], hist: {} }, data); save(); render();
      }).catch(() => alert('Não consegui ler esse arquivo. Escolha um backup baixado por este app.'));
    }
    if (ev.target.id === 'why') { S.why = ev.target.value.slice(0, 600); return save(); }
    const id = ev.target.dataset.w; if (!id) return;
    const v = parseFloat(ev.target.value);
    if (v > 0) S.weights[id] = v; else delete S.weights[id];
    const h = (S.hist[id] || []).find((x) => x.d === dkey(sel)); if (h && v > 0) h.kg = v;
    save(); render(true);
  });
  $('#view').addEventListener('submit', (ev) => {
    if (ev.target.id !== 'mform') return;
    ev.preventDefault();
    const f = new FormData(ev.target), m = { date: dkey(today()) };
    for (const n of ['cintura', 'peso', 'diastase']) { const v = parseFloat(f.get(n)); if (v >= 0) m[n] = v; }
    if (Object.keys(m).length < 2) return;
    const old = S.measures.find((x) => x.date === m.date);
    if (old) Object.assign(old, m); else S.measures.push(m);
    save(); render(true);
  });

  // ---------- cronômetro (descanso e bike) ----------
  const Timer = (() => {
    let queue = [], idx = 0, end = 0, dur = 0, raf = 0, onEnd = null, ac = null, lock = null;
    const el = $('#timer');
    const beep = (f = 880, ms = 180) => {
      try {
        ac ||= new (window.AudioContext || window.webkitAudioContext)();
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(.25, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + ms / 1000);
        o.start(); o.stop(ac.currentTime + ms / 1000);
      } catch (e) { /* sem áudio */ }
      navigator.vibrate && navigator.vibrate(200);
    };
    function start() {
      const s = queue[idx]; dur = s.sec * 1000; end = Date.now() + dur;
      el.className = s.cls || ''; el.hidden = false;
      tick();
    }
    function tick() {
      cancelAnimationFrame(raf);
      const left = end - Date.now();
      if (left <= 0) {
        beep(idx + 1 < queue.length ? 660 : 990, 350);
        if (++idx < queue.length) return start();
        return stop(true);
      }
      const s = Math.ceil(left / 1000);
      $('#timer-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      $('#timer-label').textContent = queue[idx].label + (queue.length > 1 ? ` · etapa ${idx + 1}/${queue.length}` : '');
      $('#timer-bar').style.transform = `scaleX(${left / dur})`;
      raf = requestAnimationFrame(tick);
    }
    function stop(finished) {
      cancelAnimationFrame(raf); el.hidden = true; queue = [];
      lock && lock.release().catch(() => {}); lock = null;
      if (finished && onEnd) onEnd();
      onEnd = null;
    }
    $('#timer-plus').onclick = () => { end += 15000; dur += 15000; };
    $('#timer-skip').onclick = () => { end = Date.now(); };
    $('#timer-stop').onclick = () => stop(false);
    // se a aba voltar do segundo plano, o tempo continua certo porque usa o relógio
    document.addEventListener('visibilitychange', () => { if (!document.hidden && queue.length) tick(); });
    return {
      run(q, cb) {
        queue = q; idx = 0; onEnd = cb || null; beep(520, 80);
        if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {});
        start();
      },
    };
  })();

  navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {});
  render();
  Board.load().then(() => { if (tab === 'meta') render(true); });
  Evo.load().then(() => { if (tab === 'progresso') render(true); });

  // funciona sem internet: registra o service worker e guarda as fotos dos exercícios em segundo plano
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => setTimeout(() => {
      Object.keys(EX).forEach((id) => [0, 1].forEach((n) => fetch(`img/${id}_${n}.webp`).catch(() => {})));
    }, 3000)).catch(() => {});
  }
})();
