import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  AUTH_COOKIE_ROLE,
  isUserRole,
} from "@/lib/auth/roles";

const protectedRoots = {
  "/gestor": "gestor",
  "/professor": "professor",
  "/aluno": "aluno",
  "/responsavel": "responsavel",
} as const;

export function proxy(
  request: NextRequest
) {
  const pathname =
    request.nextUrl.pathname;

  /*
   * O login permanece sempre acessível.
   */
  if (
    pathname === "/" ||
    pathname === "/login"
  ) {
    return NextResponse.next();
  }

  const rawRole =
    request.cookies.get(
      AUTH_COOKIE_ROLE
    )?.value;

  const role =
    rawRole &&
    isUserRole(rawRole)
      ? rawRole
      : undefined;

  const protectedEntry =
    Object.entries(
      protectedRoots
    ).find(([prefix]) =>
      pathname === prefix ||
      pathname.startsWith(
        `${prefix}/`
      )
    );

  /*
   * Rota pública.
   */
  if (!protectedEntry) {
    return NextResponse.next();
  }

  /*
   * Rota protegida sem identificação
   * de sessão/perfil.
   */
  if (!rawRole) {
    const loginUrl =
      new URL(
        "/login",
        request.url
      );

    loginUrl.searchParams.set(
      "reason",
      "session-required"
    );

    return NextResponse.redirect(
      loginUrl
    );
  }

  /*
   * Existe cookie, mas seu valor não
   * representa um perfil reconhecido.
   */
  if (!role) {
    return NextResponse.redirect(
      new URL(
        "/perfil-invalido",
        request.url
      )
    );
  }

  const requiredRole =
    protectedEntry[1];

  /*
   * O usuário possui perfil válido,
   * porém está tentando entrar na área
   * pertencente a outro perfil.
   */
  if (role !== requiredRole) {
    return NextResponse.redirect(
      new URL(
        "/acesso-negado",
        request.url
      )
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/gestor/:path*",
    "/professor/:path*",
    "/aluno/:path*",
    "/responsavel/:path*",
  ],
};
