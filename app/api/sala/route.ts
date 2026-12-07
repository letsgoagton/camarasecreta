import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Cria uma sala nova no Daily (máximo de 2 participantes, expira em 24h).
export async function POST() {
  const apiKey = process.env.DAILY_API_KEY;
  const domain = process.env.DAILY_DOMAIN;

  if (!apiKey || !domain) {
    return NextResponse.json(
      { erro: "Servidor sem DAILY_API_KEY ou DAILY_DOMAIN configurados." },
      { status: 500 }
    );
  }

  const expira = Math.floor(Date.now() / 1000) + 60 * 60 * 24;

  const resposta = await fetch("https://api.daily.co/v1/rooms", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      privacy: "public",
      properties: {
        max_participants: 2,
        exp: expira,
        eject_at_room_exp: true,
        enable_prejoin_ui: true,
        lang: "pt",
      },
    }),
  });

  if (!resposta.ok) {
    const detalhe = await resposta.text();
    console.error("Erro ao criar sala no Daily:", resposta.status, detalhe);
    return NextResponse.json(
      { erro: "Não foi possível criar a sala." },
      { status: 502 }
    );
  }

  const sala = await resposta.json();
  return NextResponse.json({ id: sala.name });
}
