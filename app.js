/* Meu Treino em Casa — lógica do app (sem dependências). Dados ficam no aparelho (localStorage). */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const KEY = 'treino-casa-v1';
  const S = Object.assign({ log: {}, weights: {}, measures: [] }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  // ---------- datas ----------
  const dkey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const widx = (d) => (d.getDay() + 6) % 7; // 0 = segunda
  const monday = (d) => addDays(d, -widx(d));
  const fmt = (d) => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  let tab = 'meta';
  let sel = today(); // dia exibido na aba Treino

  // ---------- progresso do dia ----------
  const flat = (plan) => plan.blocks.flatMap((b, bi) => b.items.map((item, ii) => ({ item, key: `${bi}-${ii}`, n: item.bike ? 1 : item.sets })));
  const dayLog = (k, create) => S.log[k] || (create ? (S.log[k] = { sets: {}, done: false }) : { sets: {}, done: false });
  const dayProgress = (d) => {
    const items = flat(PLAN[widx(d)]), log = dayLog(dkey(d));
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
        <button class="btn wide" style="margin:0" data-close type="button">Entendi</button>
      </div>`;
    $('#modal').showModal();
  }
  $('#modal').addEventListener('click', (ev) => { if (ev.target.id === 'modal' || ev.target.closest('[data-close]')) $('#modal').close(); });

  // ---------- MURAL DA META (fotos ficam só neste aparelho, em IndexedDB) ----------
  const Board = (() => {
    let db, pics = [], n = 0;
    const open = () => new Promise((res, rej) => {
      const r = indexedDB.open('treino-mural', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('pics', { keyPath: 'id' });
      r.onsuccess = () => res(db = r.result); r.onerror = () => rej(r.error);
    });
    const tx = (mode, fn) => new Promise((res, rej) => {
      const t = db.transaction('pics', mode), rq = fn(t.objectStore('pics'));
      t.oncomplete = () => res(rq.result); t.onerror = () => rej(t.error);
    });
    async function shrink(file) {
      const bmp = await createImageBitmap(file), k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise((r) => c.toBlob(r, 'image/jpeg', .82));
    }
    return {
      get pics() { return pics; },
      async load() {
        try { await open(); pics = (await tx('readonly', (s) => s.getAll())).map((p) => ({ id: p.id, url: URL.createObjectURL(p.blob) })); }
        catch (e) { pics = []; }
      },
      async add(files) {
        let fail = 0;
        for (const f of files) {
          try { const blob = await shrink(f), id = Date.now() * 100 + (n++ % 100); await tx('readwrite', (s) => s.put({ id, blob })); pics.push({ id, url: URL.createObjectURL(blob) }); }
          catch (e) { fail++; }
        }
        return fail;
      },
      async del(id) { await tx('readwrite', (s) => s.delete(id)); pics = pics.filter((p) => p.id !== id); },
    };
  })();

  function viewMeta() {
    const t = today(), plan = PLAN[widx(t)], p = dayProgress(t), mon = monday(t);
    const week = PLAN.filter((_, i) => isDone(addDays(mon, i))).length;
    const quote = QUOTES[Math.floor(t.getTime() / 864e5) % QUOTES.length];
    const pics = Board.pics;
    return `<section class="vb">
        <p class="vb-kicker">Meu corpo-meta</p>
        <p class="vb-quote">${quote}</p>
        <div class="vb-wall ${pics.length ? '' : 'empty'}">
          ${pics.map((x) => `<button type="button" class="vb-pic" data-pic="${x.id}" aria-label="Foto do mural, toque para remover"><img src="${x.url}" alt=""></button>`).join('')}
          <label class="vb-add"><input type="file" accept="image/*" multiple hidden id="vb-file">
            <b>＋</b><span>${pics.length ? 'Adicionar fotos' : 'Toque para montar seu mural com as fotos de inspiração'}</span></label>
        </div>
        ${pics.length ? '<p class="vb-hint">Toque em uma foto para remover. As fotos ficam salvas só neste aparelho.</p>' : '<p class="vb-hint">As fotos ficam salvas só neste aparelho, não vão para a internet.</p>'}
      </section>
      <button class="btn wide" type="button" data-go>${isDone(t) ? '✓ Treino de hoje feito' : `Bora treinar: ${plan.title} ›`}</button>
      <div class="stats">
        <div class="stat"><b>${streak()}</b><span>dias seguidos</span></div>
        <div class="stat"><b>${week}/7</b><span>nesta semana</span></div>
        <div class="stat"><b>${p.pct}%</b><span>do treino de hoje</span></div></div>
      <div class="card"><h3>O que estou construindo</h3>
        <ul class="goals">${GOALS.map((g) => `<li><b>${g[0]}</b><span>${g[1]}</span></li>`).join('')}</ul></div>
      <div class="card"><h3>Meu porquê</h3>
        <textarea id="why" rows="3" placeholder="Escreva por que você começou. Releia nos dias difíceis.">${(S.why || '').replace(/</g, '&lt;')}</textarea></div>`;
  }

  // ---------- TREINO ----------
  function viewHoje() {
    const plan = PLAN[widx(sel)], k = dkey(sel), log = dayLog(k), p = dayProgress(sel);
    const mon = monday(sel), tk = dkey(today());
    const days = PLAN.map((pl, i) => {
      const d = addDays(mon, i);
      return `<button type="button" data-day="${dkey(d)}" class="${dkey(d) === k ? 'sel' : ''} ${dkey(d) === tk ? 'today' : ''} ${isDone(d) ? 'done' : ''}">${pl.short}<b>${d.getDate()}</b><i></i></button>`;
    }).join('');

    const blocks = plan.blocks.map((b, bi) => `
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
            <div class="ex-info"><b>${e.n}</b><span>${item.sets} × ${item.reps}</span>${item.kg ? `<span class="sug">Comece com ${item.kg} kg ${item.one ? '(um halter só)' : 'em cada halter'} · anilhas ${plates(item.kg)} de cada lado</span>` : ''}<em>Ver como fazer ›</em></div></button>
          <div class="ex-foot">
            <div class="sets">${Array.from({ length: item.sets }, (_, i) => `<button type="button" class="${i < n ? 'on' : ''}" data-set="${key}" data-i="${i}" data-rest="${item.rest}" aria-label="Série ${i + 1}">${i + 1}</button>`).join('')}</div>
            ${item.w ? `<label class="kg">Carga <input type="number" inputmode="decimal" min="0" step="0.5" placeholder="${item.kg}" value="${w ?? ''}" data-w="${item.ex}"> kg</label>` : ''}
          </div></div>`;
      }).join('')}`).join('');

    return `<div class="days">${days}</div>
      <div class="hero"><small>${plan.kind} · ~${plan.min} min</small><h2>${plan.title}</h2>
        <div class="prog"><div style="width:${p.pct}%"></div></div><p>${p.done} de ${p.total} séries concluídas</p></div>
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
        <ol>${p.blocks.flatMap((b) => b.items).map((x) => x.bike ? `<li>🚴‍♀️ ${x.title}</li>` : `<li>${EX[x.ex].n} <span>— ${x.sets} × ${x.reps}${x.kg ? ` · ${x.kg} kg` : ''}</span></li>`).join('')}</ol>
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
    return `<div class="stats">
        <div class="stat"><b>${streak()}</b><span>dias seguidos</span></div>
        <div class="stat"><b>${week}/7</b><span>nesta semana</span></div>
        <div class="stat"><b>${total}</b><span>treinos no total</span></div></div>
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
      <div class="card"><h3>Cargas atuais</h3>${
        Object.keys(S.weights).length ? `<ul>${Object.entries(S.weights).filter(([id]) => EX[id]).map(([id, w]) => `<li>${EX[id].n}: <b>${w} kg</b></li>`).join('')}</ul>`
          : '<p style="color:var(--mute);font-size:14px">Anote a carga nos exercícios e ela aparece aqui.</p>'}</div>`;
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
    const t = ev.target.closest('[data-set],[data-ex],[data-day],[data-bike],[data-finish],[data-print],[data-delm],[data-go],[data-pic]');
    if (!t) return;
    if (t.hasAttribute('data-go')) { tab = 'hoje'; sel = today(); return render(); }
    if (t.dataset.pic) { if (confirm('Remover esta foto do mural?')) Board.del(+t.dataset.pic).then(() => render(true)); return; }
    if (t.dataset.ex) return openEx(t.dataset.ex);
    if (t.dataset.day) { const [y, m, d] = t.dataset.day.split('-').map(Number); sel = new Date(y, m - 1, d); tab = 'hoje'; return render(tab !== 'hoje'); }
    if (t.hasAttribute('data-print')) return print();
    if (t.dataset.delm) { S.measures = S.measures.filter((m) => m.date !== t.dataset.delm); save(); return render(true); }

    const k = dkey(sel), log = dayLog(k, true), plan = PLAN[widx(sel)];
    if (t.dataset.bike) {
      const [bi, ii] = t.dataset.bike.split('-').map(Number), item = plan.blocks[bi].items[ii];
      return Timer.run(item.segs.map((s) => ({ label: s[0], sec: s[1] * 60, cls: s[2] })), () => { dayLog(k, true).sets[t.dataset.bike] = 1; autoDone(k); save(); render(true); });
    }
    if (t.dataset.set) {
      const i = +t.dataset.i, cur = log.sets[t.dataset.set] || 0;
      const next = i < cur ? i : i + 1;
      log.sets[t.dataset.set] = next;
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
    if (ev.target.id === 'why') { S.why = ev.target.value.slice(0, 600); return save(); }
    const id = ev.target.dataset.w; if (!id) return;
    const v = parseFloat(ev.target.value);
    if (v > 0) S.weights[id] = v; else delete S.weights[id];
    save();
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
        if (q.length > 1 && navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {});
        start();
      },
    };
  })();

  render();
  Board.load().then(() => { if (tab === 'meta') render(true); });
})();
