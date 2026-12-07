# Videochamada (Next.js + Daily)

Sistema de videochamada entre duas pessoas, pronto para a Vercel.

## Como funciona

1. A pessoa abre o site e clica em **Criar nova sala**.
2. O servidor cria uma sala no Daily (máximo de 2 participantes, expira em 24h).
3. Ela é levada para `/sala/<id>` e usa o botão **Copiar link** para mandar à outra pessoa.
4. Os dois entram pelo mesmo link. Ninguém precisa de conta no Daily.

A chave da API do Daily fica apenas no servidor (rotas em `app/api`).

## Rodar localmente

```bash
npm install
cp .env.example .env.local   # e preencha os dois valores
npm run dev
```

Abra http://localhost:3000.

## Variáveis de ambiente

| Nome | O que é |
|---|---|
| `DAILY_API_KEY` | Chave em Daily Dashboard > Developers |
| `DAILY_DOMAIN` | Subdomínio da conta, sem `https://` e sem `.daily.co` (ex.: `meusite`) |

## Deploy na Vercel

1. Suba esta pasta para um repositório no GitHub.
2. Na Vercel: **Add New > Project** e escolha o repositório.
3. Em **Environment Variables**, adicione `DAILY_API_KEY` e `DAILY_DOMAIN`.
4. Clique em **Deploy**.

O navegador só libera câmera e microfone em páginas HTTPS, e a Vercel já entrega HTTPS.

## Observações

- Quem tiver o link da sala consegue entrar enquanto houver vaga, então envie só para a pessoa certa.
  Para restringir mais, o próximo passo é usar salas privadas com token de acesso gerado pela API.
- Tela de espera, idioma e outras opções ficam em `app/api/sala/route.ts` (propriedades da sala).
