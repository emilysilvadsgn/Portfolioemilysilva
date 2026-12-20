# Novo Site de Portfólio — Emily Silva (Pronto para Cloudflare Pages)

Este é o **Projeto 2** (totalmente separado do Agente de Behance). É um site estático ultrarrápido, responsivo (desktop + celular), sem erros de português e pensado para impressionar **recrutadores, agências e infoprodutores**.

---

## 1. Personalização Rápida (5 minutos)

1. **Seus links e contatos:** abra `data/profile.js` e atualize:
   * `links.behance` (seu link real do Behance)
   * `links.linkedin` (seu LinkedIn)
   * `links.instagram` (seu Instagram profissional)
   * `links.email` (seu e-mail profissional)
2. **Capas reais dos seus projetos:**
   * Coloque as imagens de capa em `assets/projetos/` e preencha `coverImage` + `behanceUrl` em `data/projects.json` (e `data/projects-data.js`) — **ou** use o comando do Projeto 1:
     ```powershell
     node ..\behance-case-studio\scripts\sync-to-site.mjs ..\behance-case-studio\projetos\<slug>\case.json
     ```

---

## 2. Como publicar GRÁTIS no Cloudflare Pages (sem precisar comprar domínio ainda!)

### Opção A — Mais fácil (Arrastar e soltar no painel da Cloudflare)
1. Acesse [dash.cloudflare.com](https://dash.cloudflare.com/) e crie/entre na sua conta gratuita.
2. No menu lateral, vá em **Workers & Pages** → **Create** → aba **Pages** → **Direct Upload** (Upload direto).
3. Dê um nome ao projeto (ex.: `emilyvitoria` → o endereço gratuito ficará **`https://emilyvitoria.pages.dev`**!).
4. Arraste a pasta inteira **`emily-portfolio-site`** para o uploader e clique em **Deploy site**.
5. Pronto! Em menos de 1 minuto o site está no ar com HTTPS grátis e velocidade global.

### Opção B — Automática via GitHub
1. Suba esta pasta para um repositório privado ou público no GitHub.
2. Na Cloudflare (**Workers & Pages → Pages → Connect to Git**), selecione o repositório.
3. Deixe **Build command** vazio e **Build output directory** como `/` (raiz).
4. Toda vez que você atualizar um projeto, o site atualiza sozinho!

### Como conectar seu domínio próprio depois
1. Quando comprar seu domínio (ex.: `emilyvitoria.com.br` ou `emilysdesign.com.br`), abra o projeto no Cloudflare Pages → aba **Custom domains** → **Set up a custom domain**.
2. Digite seu domínio e siga os 2 cliques de DNS. O certificado SSL (cadeado HTTPS) é emitido gratuitamente na hora!
