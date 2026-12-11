// Grimório Lenormand — login por código, conferência de acesso e sincronização do progresso.
// O login é o mesmo do COB e do Grimório Arcano: a sessão fica guardada com a mesma chave (cob-sessao),
// então quem já entrou em um deles abre este app sem digitar nada.
// O progresso fica em progresso_lenormand (supabase/lenormand.sql); enquanto a tabela não existir, fica só no aparelho.
(function(){
  const CFG = window.GL_CONFIG || {};
  const VALIDOS = ['login', 'assinantes'];
  const modo = VALIDOS.includes(CFG.modo) ? CFG.modo : 'desligado';
  const CACHE_KEY = 'gl-acesso', LIB = '../vendor/supabase-2.117.2.js', SESSAO = 'cob-sessao', TABELA = 'progresso_lenormand';

  const A = {
    modo,
    enabled: modo !== 'desligado' && !!CFG.supabaseUrl && !!CFG.supabaseAnonKey,
    estado: 'carregando',       // carregando | email | codigo | sem-acesso | ok | erro
    email: '', user: null, nome: '', erro: '', ocupado: false,
    sync: 'ok',                 // ok | enviando | pendente | local (sem a tabela no banco)
    onChange: () => {}, getData: () => ({}), applyData: () => {}, limparLocal: () => {},
  };
  let sb = null, pushTimer = null, semTabela = false;

  const lerCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch(e) { return null; } };
  const gravarCache = v => { try { v ? localStorage.setItem(CACHE_KEY, JSON.stringify(v)) : localStorage.removeItem(CACHE_KEY); } catch(e) {} };
  const muda = patch => { Object.assign(A, patch); A.onChange(); };
  const offline = e => !navigator.onLine || /fetch|network|Failed to fetch|NetworkError|Load failed/i.test(String(e && (e.message || e)));
  const faltaTabela = e => e && (e.code === 'PGRST205' || e.code === '42P01' || /progresso_lenormand/.test(String(e.message || '')) && /find|exist|schema cache/i.test(String(e.message || '')));

  function carregarLib(){
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((ok, falha) => { const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => falha(new Error('Failed to fetch biblioteca')); document.head.appendChild(s); });
  }

  // Entra quem tem cadastro no COB com o acesso liberado. A regra fica no banco (função e_assinante).
  async function conferirAcesso(){
    if (A.modo === 'login') return true;
    const { data, error } = await sb.rpc('e_assinante');
    if (error) throw error;
    return data === true;
  }

  async function entrar(user){
    A.user = user; A.email = user.email || A.email;
    let liberado;
    try {
      liberado = await conferirAcesso();
      gravarCache({ uid: user.id, email: A.email, ok: liberado, em: Date.now() });
    } catch(e) {
      const c = lerCache(), limite = (CFG.diasOffline || 7) * 864e5;
      if (offline(e) && c && c.uid === user.id && c.ok && Date.now() - c.em < limite) liberado = true;
      else if (offline(e)) return muda({ estado: 'erro', erro: 'Sem internet. Conecte-se uma vez para confirmar o seu acesso.' });
      else return muda({ estado: 'erro', erro: 'Não foi possível conferir o seu acesso agora. Tente de novo em instantes.' });
    }
    if (!liberado) return muda({ estado: 'sem-acesso' });
    muda({ estado: 'ok' });
    carregarNome();
    puxar();
  }
  // o primeiro nome vem do cadastro do COB, só para o cumprimento
  async function carregarNome(){
    try { const { data } = await sb.from('cob_membros').select('nome').eq('user_id', A.user.id).maybeSingle(); if (data && data.nome) muda({ nome: String(data.nome).trim().split(/\s+/)[0] }); } catch(e) {}
  }

  // ---------- sincronização ----------
  async function puxar(){
    if (!sb || semTabela) return;
    try {
      const { data, error } = await sb.from(TABELA).select('dados').eq('user_id', A.user.id).maybeSingle();
      if (error) throw error;
      A.applyData(data && data.dados || null, A.user.id);
      await empurrar();
    } catch(e) { if (faltaTabela(e)) { semTabela = true; muda({ sync: 'local' }); } else muda({ sync: 'pendente' }); }
  }
  async function empurrar(){
    if (!sb || !A.user || A.estado !== 'ok' || semTabela) return;
    muda({ sync: 'enviando' });
    try {
      const { error } = await sb.from(TABELA).upsert({ user_id: A.user.id, dados: A.getData(), atualizado_em: new Date().toISOString() });
      if (error) throw error;
      muda({ sync: 'ok' });
    } catch(e) { if (faltaTabela(e)) { semTabela = true; muda({ sync: 'local' }); } else muda({ sync: 'pendente' }); }
  }
  A.agendarEnvio = () => {
    if (!A.enabled || A.estado !== 'ok' || semTabela) return;
    clearTimeout(pushTimer); pushTimer = setTimeout(empurrar, 2000);
  };
  window.addEventListener('online', () => {
    if (!sb) { if (A.enabled) A.iniciar({}); return; }
    if (A.estado === 'ok') puxar(); else if (A.estado === 'erro' && A.user) entrar(A.user);
  });

  // ---------- login ----------
  A.enviarCodigo = async email => {
    email = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return muda({ erro: 'Confira o e-mail.' });
    muda({ ocupado: true, erro: '', email });
    // só entra quem já tem cadastro no COB: este app não cria conta
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    if (error) return muda({ ocupado: false, erro: offline(error) ? 'Sem internet.' : /rate|limit|seconds/i.test(error.message) ? 'Muitas tentativas. Espere um minuto e peça outro código.' : /signups? not allowed|not found|user/i.test(error.message) ? 'Não encontrei cadastro com esse e-mail. Use o mesmo e-mail do seu cadastro no COB.' : 'Não foi possível enviar o código. Tente de novo.' });
    muda({ ocupado: false, estado: 'codigo' });
  };
  A.validarCodigo = async codigo => {
    codigo = String(codigo || '').replace(/\D/g, '');
    if (codigo.length < 6) return muda({ erro: 'O código tem pelo menos 6 números.' });
    muda({ ocupado: true, erro: '' });
    const { data, error } = await sb.auth.verifyOtp({ email: A.email, token: codigo, type: 'email' });
    if (error || !data || !data.user) return muda({ ocupado: false, erro: offline(error) ? 'Sem internet.' : 'Esse código não entrou. Confira os números ou peça outro.' });
    muda({ ocupado: false, estado: 'carregando' });
    await entrar(data.user);
  };
  A.trocarEmail = () => muda({ estado: 'email', erro: '' });
  A.tentarDeNovo = () => { if (A.user) { muda({ estado: 'carregando', erro: '' }); entrar(A.user); } else muda({ estado: 'email', erro: '' }); };
  A.sair = async () => {
    clearTimeout(pushTimer);
    if (A.estado === 'ok') await empurrar();
    try { await sb.auth.signOut(); } catch(e) {}
    gravarCache(null);
    A.limparLocal();
    muda({ estado: 'email', user: null, nome: '', erro: '' });
  };

  A.iniciar = async (hooks) => {
    Object.assign(A, hooks);
    if (!A.enabled) return;
    try {
      await carregarLib();
      sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: SESSAO } });
      const { data } = await sb.auth.getSession();
      const user = data && data.session && data.session.user;
      if (user) await entrar(user); else muda({ estado: 'email' });
    } catch(e) {
      const c = lerCache(), limite = (CFG.diasOffline || 7) * 864e5;
      if (c && c.ok && Date.now() - c.em < limite) { A.user = { id: c.uid, email: c.email }; A.email = c.email; muda({ estado: 'ok', sync: 'pendente' }); return; }
      muda({ estado: 'erro', erro: offline(e) ? 'Sem internet. Conecte-se para entrar pela primeira vez.' : 'Não foi possível iniciar o login.' });
    }
  };
  A.uid = () => A.user && A.user.id;
  window.GL_AUTH = A;
})();
