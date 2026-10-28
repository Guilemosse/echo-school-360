import NextAuth from "next-auth";

/**
 * Fase 1: fundacao de autenticacao.
 *
 * Nenhum provedor esta habilitado intencionalmente.
 * O login demonstrativo NAO concede sessao Auth.js.
 *
 * A integracao com identidade real sera implementada
 * numa fase posterior, junto com autorizacao e banco.
 */
export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth({
  providers: [],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  trustHost: false,
});
