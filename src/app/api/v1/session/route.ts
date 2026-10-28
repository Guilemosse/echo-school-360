import { auth } from "@/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return Response.json(
      {
        error: "UNAUTHORIZED",
        message: "Sessao autenticada obrigatoria.",
      },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }

  return Response.json(
    {
      authenticated: true,
      user: {
        id: session.user.id,
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
