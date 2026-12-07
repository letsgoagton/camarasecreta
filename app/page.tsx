"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function criarSala() {
    setCarregando(true);
    setErro("");
    try {
      const r = await fetch("/api/sala", { method: "POST" });
      const dados = await r.json();
      if (!r.ok) throw new Error(dados.erro || "Erro ao criar a sala.");
      router.push(`/sala/${dados.id}`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao criar a sala.");
      setCarregando(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: 24,
        textAlign: "center",
      }}
    >
      <h1 style={{ margin: 0, fontSize: 32 }}>Videochamada</h1>
      <p style={{ margin: 0, color: "#94a3b8", maxWidth: 360 }}>
        Crie uma sala e envie o link para a outra pessoa. A sala aceita
        2 participantes e expira em 24 horas.
      </p>
      <button
        onClick={criarSala}
        disabled={carregando}
        style={{
          padding: "14px 28px",
          fontSize: 16,
          fontWeight: 600,
          border: "none",
          borderRadius: 10,
          background: carregando ? "#475569" : "#2563eb",
          color: "white",
          cursor: carregando ? "default" : "pointer",
        }}
      >
        {carregando ? "Criando sala..." : "Criar nova sala"}
      </button>
      {erro && <p style={{ color: "#f87171", margin: 0 }}>{erro}</p>}
    </main>
  );
}
