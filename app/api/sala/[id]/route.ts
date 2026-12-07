import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Confere se a sala existe e devolve a URL para entrar.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const apiKey = process.env.DAILY_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { erro: "Servidor sem DAILY_API_KEY configurada." },
      { status: 500 }
    );
  }

  // Só aceita nomes de sala no formato que o Daily gera.
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ erro: "Sala inválida." }, { status: 400 });
  }

  const resposta = await fetch(
    `https://api.daily.co/v1/rooms/${encodeURIComponent(id)}`,
    { headers: { Authorization: `Bearer ${apiKey}` } }
  );

  if (resposta.status === 404) {
    return NextResponse.json(
      { erro: "Sala não encontrada ou expirada." },
      { status: 404 }
    );
  }
  if (!resposta.ok) {
    return NextResponse.json(
      { erro: `Não foi possível verificar a sala (Daily respondeu ${resposta.status}).` },
      { status: 502 }
    );
  }

  const sala = await resposta.json();

  // O Daily já devolve a URL correta da sala, com o subdomínio da sua conta.
  let url: string | undefined = sala.url;
  if (!url && process.env.DAILY_DOMAIN) {
    url = `https://${process.env.DAILY_DOMAIN}.daily.co/${id}`;
  }
  if (!url) {
    return NextResponse.json(
      { erro: "O Daily não devolveu a URL da sala." },
      { status: 502 }
    );
  }

  return NextResponse.json({ url });
}
