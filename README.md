# Lumivo Web — gerador de prévias

1. Crie um arquivo em `clinicas/<slug>.json` (use `clinicas/exemplo.json` como base).
   - `estilo`: `clean-luxo`, `moderno-vibrante` ou `dark-premium`
   - `google`: só a nota e o número de avaliações reais do perfil da clínica (ou remova o campo)
   - `previa.texto`: faixa no topo da prévia
   - `demo: true` mostra o seletor de estilos (só para demonstração)
2. Rode `node build.mjs`. As páginas saem em `dist/<slug>/index.html`.
3. Envie para o GitHub (`git push`). A Cloudflare (Workers) roda `node build.mjs` e publica a pasta `dist`, conforme o `wrangler.jsonc`.
