// Grimório Lenormand — configuração de acesso (o mesmo banco e o mesmo login do COB e do Grimório Arcano)
//
// modo:
//   'assinantes' → só entra quem tem acesso: cadastro no COB com o acesso liberado (assinatura do Coven)
//   'login'      → pede login por e-mail, mas não confere o acesso (para testar)
//   'desligado'  → sem login: o app abre para qualquer pessoa e o progresso fica só no aparelho
//
// A chave "anon" é pública por natureza: pode ficar aqui. NUNCA coloque a "service_role" neste arquivo.
window.GL_CONFIG = {
  modo: 'assinantes',
  supabaseUrl: 'https://garcewmgyljmscygqrab.supabase.co',
  supabaseAnonKey: 'sb_publishable_PQ7lWZMrCMPS7KXX16gjpg_u8NZ6n9P',
  // dias que o app continua liberado sem internet depois da última confirmação de acesso
  diasOffline: 7,
  // checkout da assinatura do Coven (botão de quem ainda não tem acesso)
  checkoutCoven: 'https://pay.kiwify.com.br/gBIjxOd'
};
