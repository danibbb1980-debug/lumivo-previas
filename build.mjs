// Gerador de prévias Lumivo Web
// Uso: node build.mjs  → lê clinicas/*.json e gera dist/<slug>/index.html
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL(".", import.meta.url).pathname;
const SRC = join(ROOT, "clinicas");
const OUT = join(ROOT, "dist");

const ESTILOS = {
  "clean-luxo": {
    fonts: "family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400&family=Figtree:wght@400;500;600",
    display: "'Bodoni Moda', 'Didot', serif",
    body: "'Figtree', system-ui, sans-serif",
    vars: `--bg:#F7F1EF;--surface:#FFFFFF;--ink:#2E2226;--muted:#76656A;--accent:#9E5563;--on-accent:#FFFFFF;--line:#E5D6D2;--arch-a:#EED8D4;--arch-b:#C4939C;--display-weight:500;--display-track:-0.01em;--radius-btn:999px;--radius-media:999px 999px 24px 24px;`,
  },
  "moderno-vibrante": {
    fonts: "family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600",
    display: "'Bricolage Grotesque', system-ui, sans-serif",
    body: "'Figtree', system-ui, sans-serif",
    vars: `--bg:#FFFFFF;--surface:#F6F0FF;--ink:#1F1A33;--muted:#5E5774;--accent:#B8235A;--on-accent:#FFFFFF;--line:#E4DAF4;--arch-a:#FAD0DF;--arch-b:#B6A2F2;--display-weight:750;--display-track:-0.03em;--radius-btn:14px;--radius-media:200px 200px 28px 28px;`,
  },
  "dark-premium": {
    fonts: "family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400&family=Figtree:wght@400;500;600",
    display: "'Bodoni Moda', 'Didot', serif",
    body: "'Figtree', system-ui, sans-serif",
    vars: `--bg:#1C1613;--surface:#261E1A;--ink:#F2E9DF;--muted:#BBAB9C;--accent:#D4B07A;--on-accent:#1C1613;--line:#3D322B;--arch-a:#3E3028;--arch-b:#9A7650;--display-weight:500;--display-track:-0.01em;--radius-btn:2px;--radius-media:999px 999px 0 0;`,
  },
};

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const waLink = (numero, texto) =>
  numero ? `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}` : "#";

const nota = (n) => Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const WA_ICON = `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>`;

function pagina(c) {
  c.promessa = c.promessa || "Atendimento individual e tratamentos planejados para o seu objetivo, com hora marcada.";
  const e = ESTILOS[c.estilo];
  if (!e) throw new Error(`Estilo desconhecido em ${c.slug}: ${c.estilo}`);
  const msg = c.mensagemWhatsapp || "Olá! Vi o site e gostaria de agendar uma avaliação.";
  const wa = waLink(c.whatsapp, msg);
  const inicial = (c.nomeCurto || c.nome).trim().charAt(0).toUpperCase();
  const g = c.google && c.google.nota ? c.google : null;
  const mapa = `https://www.google.com/maps?q=${encodeURIComponent(`${c.endereco}, ${c.cidade}`)}&output=embed`;

  const heroMedia = c.fotos?.hero
    ? `<img src="${esc(c.fotos.hero)}" alt="${esc(c.fotos.heroAlt || `Ambiente da ${c.nome}`)}" />`
    : `<span class="monograma" aria-hidden="true">${esc(inicial)}</span>`;

  const tratamentos = c.tratamentos
    .map(
      (t) => `
        <li class="tratamento">
          <div class="tratamento__linha">
            <h3>${esc(t.nome)}</h3>
            <span class="pontilhado" aria-hidden="true"></span>
            <a href="${waLink(c.whatsapp, `Olá! Vi o site e gostaria de saber mais sobre ${t.nome}.`)}" aria-label="Perguntar sobre ${esc(t.nome)} pelo WhatsApp">Perguntar</a>
          </div>
          ${t.descricao ? `<p>${esc(t.descricao)}</p>` : ""}
        </li>`
    )
    .join("");

  const diferenciais = (c.diferenciais || []).map((d) => `<li>${esc(d)}</li>`).join("");
  const horarios = (c.horarios || [])
    .map((h) => `<div><dt>${esc(h.dias)}</dt><dd>${esc(h.horas)}</dd></div>`)
    .join("");

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>${esc(c.nome)} | ${esc(c.cidade)}</title>
<meta name="description" content="${esc(c.promessa)}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link id="estilo" rel="stylesheet" href="/estilos/${esc(c.estilo)}.css" />
<link rel="stylesheet" href="/base.css" />
</head>
<body data-estilo="${esc(c.estilo)}">
${c.previa?.ativa !== false ? `<p class="previa">${esc(c.previa?.texto || `Prévia criada pela Lumivo Web para ${c.nome}.`)}</p>` : ""}
<header class="wrap nav">
  <a class="nav__marca" href="#topo">${esc(c.nome)}</a>
  <a class="btn btn--leve" href="${wa}">Agendar avaliação</a>
</header>
<main id="topo">
  <div class="wrap hero">
    <div>
      <p class="hero__cidade">${esc(c.tipo || "Clínica de estética")} em ${esc(c.cidade)}</p>
      <h1>${esc(c.nome)}</h1>
      <p class="hero__promessa">${esc(c.promessa)}</p>
      <div class="hero__acoes">
        <a class="btn" href="${wa}">${WA_ICON}Agendar pelo WhatsApp</a>
        ${g ? `<span class="hero__nota"><strong>${nota(g.nota)}</strong> no Google, com ${g.avaliacoes} avaliações</span>` : ""}
      </div>
    </div>
    <div class="hero__media"><div class="arco">${heroMedia}</div></div>
  </div>

  <section class="cardapio" id="tratamentos">
    <div class="wrap">
      <h2 class="secao-titulo">Tratamentos</h2>
      <p class="secao-intro">${esc(c.introTratamentos || "Todo tratamento começa com uma avaliação. Escolha o que te interessa e tire suas dúvidas direto com a equipe.")}</p>
      <ul class="lista">${tratamentos}
      </ul>
    </div>
  </section>

  ${c.sobre ? `<section class="sobre" id="sobre">
    <div class="wrap sobre__grid">
      <div>
        <h2 class="secao-titulo">${esc(c.tituloSobre || "Quem cuida de você")}</h2>
        ${c.sobre.split("\n").map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
      ${diferenciais ? `<ul class="diferenciais">${diferenciais}</ul>` : ""}
    </div>
  </section>` : ""}

  ${g ? `<section id="avaliacoes">
    <div class="wrap avaliacao">
      <div class="avaliacao__nota">${nota(g.nota)}</div>
      <div class="avaliacao__texto">
        <div class="estrelas" aria-hidden="true">★★★★★</div>
        <p>Nota média de ${g.avaliacoes} avaliações de clientes no Google.</p>
        ${g.link ? `<a href="${esc(g.link)}" target="_blank" rel="noopener">Ler as avaliações no Google</a>` : ""}
      </div>
    </div>
  </section>` : ""}

  <section class="visita" id="visita">
    <div class="wrap visita__grid">
      <div>
        <h2 class="secao-titulo">Como chegar</h2>
        <address>${esc(c.endereco)}<br />${esc(c.cidade)}</address>
        ${horarios ? `<dl class="horarios">${horarios}</dl>` : ""}
      </div>
      <iframe class="mapa" title="Mapa com a localização da ${esc(c.nome)}" src="${mapa}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div>
  </section>

  <section class="final">
    <div class="wrap">
      <h2 class="secao-titulo">Agende sua avaliação</h2>
      <p>Mande uma mensagem e a equipe responde com os horários disponíveis.</p>
      <a class="btn" href="${wa}">${WA_ICON}Agendar pelo WhatsApp</a>
    </div>
  </section>
</main>
<footer>
  <div class="wrap">
    <span>${esc(c.nome)}, ${esc(c.cidade)}${c.instagram ? ` | <a href="https://instagram.com/${esc(c.instagram.replace("@", ""))}" target="_blank" rel="noopener">${esc(c.instagram)}</a>` : ""}</span>
    <span>Site por <a href="https://lumivoweb.com.br" target="_blank" rel="noopener">Lumivo Web</a></span>
  </div>
</footer>
<a class="flutuante" href="${wa}" aria-label="Agendar pelo WhatsApp">${WA_ICON}</a>
${c.demo ? `<div class="seletor" role="group" aria-label="Escolher estilo do site">
  ${Object.entries({ "clean-luxo": "Clean Luxo", "moderno-vibrante": "Moderno Vibrante", "dark-premium": "Dark Premium" }).map(([k, v]) => `<button type="button" data-estilo="${k}" aria-pressed="${k === c.estilo}">${v}</button>`).join("")}
</div>
<script>document.querySelectorAll(".seletor button").forEach(b=>b.addEventListener("click",()=>{document.getElementById("estilo").href="/estilos/"+b.dataset.estilo+".css";document.querySelectorAll(".seletor button").forEach(x=>x.setAttribute("aria-pressed",x===b))}))</script>` : ""}
</body>
</html>`;
}

const BASE_CSS = `*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--body);font-size:1.0625rem;line-height:1.6;-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}
a{color:inherit}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:4px}
.wrap{width:min(var(--max),100% - 2.5rem);margin-inline:auto}
.previa{background:var(--ink);color:var(--bg);font-size:.875rem;text-align:center;padding:.5rem 1rem}
.nav{display:flex;align-items:center;justify-content:space-between;padding-block:1.25rem}
.nav__marca{font-family:var(--display);font-weight:var(--display-weight);font-size:1.25rem;text-decoration:none;letter-spacing:var(--display-track)}
.btn{display:inline-flex;align-items:center;gap:.6rem;background:var(--accent);color:var(--on-accent);text-decoration:none;font-weight:600;padding:.95rem 1.5rem;border-radius:var(--radius-btn);transition:transform .15s ease,filter .15s ease}
.btn:hover{filter:brightness(1.06);transform:translateY(-1px)}
.btn--leve{background:transparent;color:var(--ink);border:1px solid var(--line);padding:.6rem 1.1rem}
.hero{display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(2rem,5vw,4.5rem);align-items:center;padding-block:clamp(2rem,6vw,5rem) clamp(3rem,8vw,6.5rem)}
.hero h1{font-family:var(--display);font-weight:var(--display-weight);letter-spacing:var(--display-track);font-size:clamp(2.75rem,7.2vw,5.75rem);line-height:.98;margin:0 0 1.5rem}
.hero__promessa{font-size:clamp(1.125rem,1.8vw,1.3rem);color:var(--muted);max-width:34ch;margin:0 0 2rem}
.hero__acoes{display:flex;flex-wrap:wrap;align-items:center;gap:1rem 1.5rem}
.hero__nota{color:var(--muted);font-size:.95rem}
.hero__nota strong{color:var(--ink)}
.hero__cidade{margin:0 0 1rem;color:var(--muted);font-size:.95rem}
.arco{position:relative;aspect-ratio:4/5;border-radius:var(--radius-media);overflow:hidden;background:linear-gradient(165deg,var(--arch-a),var(--arch-b));display:grid;place-items:center;animation:surge 1.1s cubic-bezier(.2,.7,.2,1) both}
.arco img{width:100%;height:100%;object-fit:cover}
.monograma{font-family:var(--display);font-weight:var(--display-weight);font-size:clamp(9rem,22vw,17rem);line-height:1;color:var(--bg);opacity:.9;font-style:italic}
@keyframes surge{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0 0 0 0)}}
section{padding-block:clamp(3.5rem,8vw,6rem)}
.secao-titulo{font-family:var(--display);font-weight:var(--display-weight);letter-spacing:var(--display-track);font-size:clamp(2rem,4.2vw,3rem);line-height:1.08;margin:0 0 .75rem}
.secao-intro{color:var(--muted);max-width:52ch;margin:0 0 2.5rem}
.cardapio{border-top:1px solid var(--line)}
.lista{list-style:none;margin:0;padding:0;max-width:820px}
.tratamento{padding-block:1.4rem;border-bottom:1px solid var(--line)}
.tratamento__linha{display:flex;align-items:baseline;gap:1rem}
.tratamento h3{font-family:var(--display);font-weight:var(--display-weight);font-size:clamp(1.3rem,2.4vw,1.65rem);margin:0;letter-spacing:var(--display-track)}
.pontilhado{flex:1;border-bottom:2px dotted var(--line);transform:translateY(-.3em);min-width:1.5rem}
.tratamento a{font-weight:600;color:var(--accent);text-decoration:none;white-space:nowrap}
.tratamento a:hover{text-decoration:underline}
.tratamento p{margin:.4rem 0 0;color:var(--muted);max-width:60ch}
.sobre{background:var(--surface)}
.sobre__grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(2rem,5vw,4rem);align-items:start}
.sobre p{margin:0 0 1rem;max-width:58ch}
.diferenciais{list-style:none;margin:0;padding:0}
.diferenciais li{padding:1rem 0 1rem 2rem;border-bottom:1px solid var(--line);position:relative}
.diferenciais li::before{content:"";position:absolute;left:0;top:1.45rem;width:.7rem;height:.7rem;border-radius:50%;background:var(--accent)}
.avaliacao{display:flex;flex-wrap:wrap;align-items:center;gap:1.5rem 3rem}
.avaliacao__nota{font-family:var(--display);font-weight:var(--display-weight);font-size:clamp(4.5rem,11vw,8rem);line-height:1;letter-spacing:var(--display-track)}
.avaliacao__texto p{margin:0 0 .75rem;font-size:1.15rem;max-width:36ch}
.estrelas{color:var(--accent);font-size:1.4rem;letter-spacing:.15em}
.visita__grid{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(2rem,5vw,4rem)}
.visita address{font-style:normal;font-size:1.15rem;margin:0 0 2rem}
.horarios{margin:0}
.horarios div{display:flex;justify-content:space-between;gap:1rem;padding:.75rem 0;border-bottom:1px solid var(--line)}
.horarios dt{font-weight:600}
.horarios dd{margin:0;color:var(--muted)}
.mapa{width:100%;min-height:340px;border:0;border-radius:18px;filter:saturate(.85)}
.final{text-align:center}
.final .secao-titulo{margin-inline:auto;max-width:18ch}
.final p{color:var(--muted);margin:0 auto 2rem;max-width:46ch}
footer{border-top:1px solid var(--line);padding-block:2rem;color:var(--muted);font-size:.9rem}
footer .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.75rem}
.flutuante{position:fixed;right:1.1rem;bottom:1.1rem;z-index:10;width:3.6rem;height:3.6rem;border-radius:50%;display:grid;place-items:center;background:#1FA855;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.18)}
.flutuante svg{width:1.8rem;height:1.8rem}
@media (max-width:860px){
  .hero,.sobre__grid,.visita__grid{grid-template-columns:1fr}
  .hero__media{order:-1;max-width:340px;width:72%;margin-inline:auto}
  .arco{aspect-ratio:1/1.05}
  .nav .btn--leve{display:none}
  body{padding-bottom:4.5rem}
}
.seletor{position:fixed;left:1rem;bottom:1.1rem;z-index:11;display:flex;gap:.25rem;padding:.3rem;border-radius:999px;background:var(--surface);border:1px solid var(--line);box-shadow:0 8px 24px rgba(0,0,0,.12)}
.seletor button{font:inherit;font-size:.85rem;font-weight:600;border:0;border-radius:999px;padding:.5rem .85rem;background:transparent;color:var(--ink);cursor:pointer}
.seletor button[aria-pressed="true"]{background:var(--accent);color:var(--on-accent)}
@media (max-width:520px){.seletor{left:.5rem;right:5rem;overflow-x:auto}.seletor button{white-space:nowrap;padding:.5rem .6rem}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;

// ---- build ----
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });

const arquivos = readdirSync(SRC).filter((f) => f.endsWith(".json"));
for (const f of arquivos) {
  const c = JSON.parse(readFileSync(join(SRC, f), "utf8"));
  if (!c.slug || !/^[a-z0-9-]+$/.test(c.slug)) throw new Error(`Slug inválido em ${f}`);
  mkdirSync(join(OUT, c.slug), { recursive: true });
  writeFileSync(join(OUT, c.slug, "index.html"), pagina(c));
  console.log(`ok  /${c.slug}`);
}

// Raiz não lista as prévias (para não expor quem está sendo abordado)
writeFileSync(
  join(OUT, "index.html"),
  `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Lumivo Web</title><style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;color:#333}</style></head><body><p>Lumivo Web</p></body></html>`
);
mkdirSync(join(OUT, "estilos"), { recursive: true });
for (const [k, e] of Object.entries(ESTILOS)) {
  writeFileSync(join(OUT, "estilos", `${k}.css`), `@import url("https://fonts.googleapis.com/css2?${e.fonts}&display=swap");\n:root{${e.vars}--display:${e.display};--body:${e.body};--max:1120px}\n`);
}
writeFileSync(join(OUT, "base.css"), BASE_CSS.replace(/\n\s*/g, "\n"));
writeFileSync(join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
// Cloudflare Pages: cabeçalho para não aparecer no Google
writeFileSync(join(OUT, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n");
console.log(`${arquivos.length} prévia(s) gerada(s) em dist/`);
