"use client";

import { useEffect, useRef, useState } from "react";
import DailyIframe, { DailyCall } from "@daily-co/daily-js";

// Extrai uma mensagem legível de qualquer tipo de erro (inclusive objetos do Daily).
function mensagemDeErro(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  if (e && typeof e === "object") {
    const o = e as Record<string, unknown>;
    const interno = o.error as Record<string, unknown> | undefined;
    const texto =
      (typeof o.errorMsg === "string" && o.errorMsg) ||
      (typeof o.message === "string" && o.message) ||
      (interno && typeof interno.message === "string" && interno.message) ||
      "";
    if (texto) return texto;
    try {
      return JSON.stringify(e);
    } catch {
      return "";
    }
  }
  return "";
}

export default function Chamada({ id }: { id: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [erro, setErro] = useState("");
  const [status, setStatus] = useState<"carregando" | "ativa" | "encerrada">(
    "carregando"
  );
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let frame: DailyCall | null = null;
    let cancelado = false;

    async function iniciar() {
      try {
        const r = await fetch(`/api/sala/${id}`);
        const dados = await r.json();
        if (!r.ok) throw new Error(dados.erro || "Erro ao abrir a sala.");
        if (cancelado || !container.current) return;

        // Evita instâncias duplicadas (ex.: modo estrito do React em dev).
        const existente = DailyIframe.getCallInstance();
        if (existente) await existente.destroy();
        if (cancelado || !container.current) return;

        frame = DailyIframe.createFrame(container.current, {
          iframeStyle: { width: "100%", height: "100%", border: "0" },
          showLeaveButton: true,
          showFullscreenButton: true,
        });

        frame.on("left-meeting", () => setStatus("encerrada"));
        frame.on("error", (ev) => {
          console.error("Erro do Daily:", ev);
          const detalhe = mensagemDeErro(ev);
          setErro(
            detalhe
              ? `Ocorreu um erro na chamada: ${detalhe}`
              : "Ocorreu um erro na chamada."
          );
        });

        await frame.join({ url: dados.url });
        if (!cancelado) setStatus("ativa");
      } catch (e) {
        console.error("Erro ao abrir a sala:", e);
        if (!cancelado) {
          const detalhe = mensagemDeErro(e);
          setErro(
            detalhe && detalhe !== "Erro ao abrir a sala."
              ? `Erro ao abrir a sala: ${detalhe}`
              : "Erro ao abrir a sala."
          );
        }
      }
    }

    iniciar();

    return () => {
      cancelado = true;
      if (frame) frame.destroy();
    };
  }, [id]);

  async function copiarLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.prompt("Copie o link:", window.location.href);
    }
  }

  if (erro) {
    return (
      <main style={centro}>
        <p style={{ color: "#f87171", maxWidth: 480 }}>{erro}</p>
        <a href="/" style={link}>Voltar ao início</a>
      </main>
    );
  }

  if (status === "encerrada") {
    return (
      <main style={centro}>
        <p>Você saiu da chamada.</p>
        <a href={`/sala/${id}`} style={link}>Entrar novamente</a>
        <a href="/" style={link}>Criar nova sala</a>
      </main>
    );
  }

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          padding: "10px 16px",
          background: "#1e293b",
        }}
      >
        <span style={{ fontSize: 14, color: "#94a3b8" }}>
          {status === "carregando" ? "Conectando..." : "Envie o link para a outra pessoa"}
        </span>
        <button onClick={copiarLink} style={botao}>
          {copiado ? "Link copiado!" : "Copiar link"}
        </button>
      </div>
      <div ref={container} style={{ flex: 1, minHeight: 0 }} />
    </div>
  );
}

const centro: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 12,
  padding: 24,
  textAlign: "center",
};

const link: React.CSSProperties = { color: "#60a5fa" };

const botao: React.CSSProperties = {
  padding: "8px 14px",
  fontSize: 14,
  fontWeight: 600,
  border: "none",
  borderRadius: 8,
  background: "#2563eb",
  color: "white",
  cursor: "pointer",
};
