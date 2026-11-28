# REGRESSÃO A MEDIA

Terminal do **Projeto RAM** — peça de ARG para RPG. O visitante entra num sistema
restrito da Diretoria de Continuidade (T.U.R.) operado por **K. Minerva**, começa
numa tela de reconstrução de índice com contagem regressiva e, quando a janela
abre, recebe o terminal de autenticação.

Feito com **React 19 + Vite 6**, sem roteador e sem backend. Um único bundle
estático: dá para hospedar em qualquer lugar (Vercel, Netlify, GitHub Pages).

---

## Rodar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # gera dist/
npm run preview    # serve o dist/ em http://localhost:4173
```

> **Abre por `localhost` ou `https`, nunca por `file://`.**
> O login usa `crypto.subtle` (Web Crypto), que o navegador só expõe em contexto
> seguro. Abrir `dist/index.html` com duplo clique cai na mensagem
> "TERMINAL SEM SUPORTE CRIPTOGRÁFICO".

---

## Publicar na Vercel

1. Suba o repositório no GitHub (privado).
2. Vercel → **Add New… → Project** → importe o repositório.
3. Preset: **Vite** (a Vercel detecta sozinha). Build `npm run build`, output `dist`.
4. Deploy. Nada de variável de ambiente.

O `vercel.json` já traz o rewrite catch-all `/(.*) → /index.html`, que é o que
faz qualquer caminho cair no app em vez de dar 404 (documentação da Vercel sobre
Vite SPA). O site não usa rotas, mas o rewrite também serve para não vazar
caminho inexistente.

O domínio `regressaoamedia.vercel.app` precisa ser atribuído ao projeto
(Settings → Domains).

---

## O relógio

A janela de acesso é um **instante absoluto**, não uma data local do visitante:

```
src/lib/time.js  →  UNLOCK_AT = Date.parse("2026-11-28T17:00:00-03:00")
```

`-03:00` fixa o horário de Brasília, então abre às **17:00 BRT** para qualquer
pessoa, em qualquer fuso, independente do relógio do computador estar certo
(se o relógio do aparelho estiver errado, ele abre na hora errada — é o limite de
um site sem backend).

Para mudar a data/hora basta trocar essa string. Para mudar o dia do ARG:

```js
export const UNLOCK_AT = Date.parse("2027-03-14T20:00:00-03:00");
```

### Porcentagem

`progress()` em `src/lib/time.js` mapeia as **24 h anteriores** à abertura:
0 % quando faltam 24 h, 99,999 % no último segundo, 100 % exatamente na hora.
O número nunca passa de 99,999 antes da hora — a barra não mente.

A tela de boot mostra a contagem, e quando o relógio cruza 17:00 ela roda a
sequência final (log de "janela autorizada"), fecha em 100 % e entrega o login
sozinha, sem recarregar. Quem chega depois das 17:00 vai direto ao login.

### Testar sem esperar

Em **desenvolvimento** existe um override por query string. Ele é um *offset*,
então o relógio continua andando e dá para assistir a virada:

```
http://localhost:5173/?t=2026-11-28T16:59:50-03:00   # 10s antes de abrir
http://localhost:5173/?t=2026-11-28T17:00:05-03:00   # já aberto
```

Esse atalho é compilado fora da build de produção (`import.meta.env.DEV` +
tree-shaking); no bundle final não sobra nem o `URLSearchParams`. Confirmado
com `grep` no `dist/`. Portanto **não** existe como burlar o horário pelo deploy.

---

## Credenciais

| campo | valor |
|---|---|
| identificador | `Server-Projeto-RAM` |
| chave de acesso | `31eb31c9c973efc585c6e7eb55302024a527f5f2c124c23bcce3e7ad091a25cb` |

⚠️ Repositório privado. **Não torne público sem trocar a chave.**

O bundle **não contém** nem o usuário nem a senha em texto puro — só o
`SHA-256` de `sal + valor normalizado`:

```
src/lib/auth.js
ID_DIGEST  = 578c5d77…   (SHA-256 de "RAM::ID::server-projeto-ram")
KEY_DIGEST = 0db606d7…   (SHA-256 de "RAM::KEY::31eb31c9…")
```

Normalização: identificador vai para minúsculas e perde espaços; a chave vai
para minúsculas e é aparada (hex não deveria diferenciar caixa). O campo de
chave também mostra o digest parcial do que você digita, em tempo real, na
linha `DIGEST LOCAL` — quando bate com o alvo, o prefixo é `0db606d7f0af52e3`.

### Trocar a chave

```bash
node -e "const c=require('crypto');console.log(c.createHash('sha256').update('RAM::KEY::'+process.argv[1].toLowerCase()).digest('hex'))" SUA_CHAVE_NOVA
```

Cole o resultado em `KEY_DIGEST` (`src/lib/auth.js`). Mesma coisa para o
identificador, com o sal `RAM::ID::`.

---

## Enigmas (o que falta)

O hub já tem a mecânica de **desbloquear / descriptografar** funcionando: campo
de chave, verificação por digest, abertura do pacote e persistência na aba
(`sessionStorage`). O que falta são as chaves e o conteúdo — de propósito, para
serem desenhados depois.

Tudo em `src/content/ram.js`:

```js
{
  id: "ARQ-01",
  name: "indice_continuidade.ram",
  state: "sealed",
  keyDigest: null,          // ← null = "CANAL DE CHAVE FECHADO"
  cipher: "1a7f 3c02 …",    // ← texto cifrado decorativo
  body: null,               // ← o que aparece depois de abrir
}
```

Para transformar um pacote em enigma:

1. Gere o digest da chave do jogador:

```bash
node -e "const c=require('crypto');console.log(c.createHash('sha256').update('RAM::SEAL::'+process.argv[1].toLowerCase()).digest('hex'))" SENHA_DO_ENIGMA
```

2. Cole em `keyDigest` e escreva a recompensa em `body`.
3. A partir daí o campo valida de verdade: chave errada responde
   `CHAVE REJEITADA`, chave certa abre o pacote e troca a cifra pelo texto.

O mecanismo foi testado ponta a ponta (chave errada, chave certa, persistência,
volta ao selado depois do logout). Pacotes com `keyDigest: null` respondem
`CANAL DE CHAVE FECHADO — nenhuma chave foi emitida para este pacote`, que é a
frase que segura o jogador sem parecer bug.

Outros textos que você vai querer editar: `CHANNELS` (comunicadores),
`FILES` (arquivos), `CLEARED` (módulos ainda sem conteúdo), `HUB.modules`
(nomes/status do menu), `PROJECT` (títulos e classificação).

---

## Estrutura

```
src/
  main.jsx              entrada
  App.jsx               máquina de estados: boot → login → hub
  content/ram.js        TODO o texto, canais, arquivos e selos
  lib/
    time.js             janela absoluta, progresso, relógio de Brasília
    auth.js             digests, sessão, selos dos pacotes
  hooks/useNow.js       tick que sempre deriva de Date.now()
  components/
    Shell.jsx           moldura (barra superior, rodapé, relógio)
    Dossier.jsx         coluna de dossiê (marca + ficha técnica)
    BootScreen.jsx      reconstrução do índice + contagem
    LoginScreen.jsx     autenticação
    HubScreen.jsx       módulos, comunicadores, arquivos
    Countdown.jsx       contador
  styles/global.css     sistema visual inteiro
```

---

## Limites (leia antes de abrir para muita gente)

O portão é **client-side**. Não há servidor, então:

- quem abrir o DevTools consegue marcar a sessão na mão (`localStorage`) e entrar;
- quem trocar o relógio do computador abre a janela antes da hora;
- o "acesso" é teatral, não segurança de verdade.

Para um ARG é o comportamento aceitável: o objetivo é criar ritual, não proteger
dado sigiloso. Se um dia precisar de portão real, o caminho é uma função
serverless (`/api/login`) validando a chave com `scrypt`/`argon2` e devolvendo um
cookie; a interface não muda.

Cada tentativa errada mostra o contador `n / 5` e, na quinta, um bloqueio de 30
segundos — só para dar peso, sem travar ninguém de verdade.

---

## Detalhes que não são decoração

- `prefers-reduced-motion` desliga animações e pulsos.
- Foco de teclado visível em âmbar; campos com `label` real, não placeholder.
- `robots: noindex,nofollow,noarchive` — site de ARG não deve aparecer no Google.
- A contagem sempre deriva de `Date.now()`; nenhum contador é incrementado, então
  aba em segundo plano não atrasa o relógio.
- Fontes: Instrument Serif (marca) + IBM Plex Mono (sistema), via Google Fonts,
  com fallback de sistema.
