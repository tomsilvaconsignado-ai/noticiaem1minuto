// SEO estático para o Google: o texto da matéria já dentro do HTML (o site é React e, sem isto,
// o Google só vê "Carregando..." até rodar o JavaScript), sitemap.xml, sitemap de notícias e robots.txt.
// Usado por scripts/prerender.ts no build.
import { formatarMateria } from '../src/lib/assets';

const PORTAL = 'Notícia em 1 Minuto';

const esc = (s: string) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface MateriaEstatica {
  title: string; subtitle?: string; author?: string; content?: string; imageUrl?: string;
  createdAt?: string; updatedAt?: string;
}

/** Matéria em HTML simples, que o React substitui ao abrir (o leitor vê o texto na hora) */
export function conteudoEstatico(a: MateriaEstatica): string {
  const data = a.createdAt
    ? `<p style="color:#64748b;font-size:14px"><time datetime="${esc(a.createdAt)}">${esc(new Date(a.createdAt).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }))}</time>${a.author ? ` · ${esc(a.author)}` : ''}</p>`
    : '';
  const foto = a.imageUrl && !a.imageUrl.startsWith('data:')
    ? `<img src="${esc(a.imageUrl)}" alt="${esc(a.title)}" style="width:100%;height:auto;border-radius:12px" loading="eager">`
    : '';
  return `<article style="max-width:760px;margin:24px auto;padding:0 16px;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;color:#1e293b;line-height:1.65">`
    + `<p style="font-weight:800;color:#0057b8">${PORTAL}</p>`
    + `<h1>${esc(a.title)}</h1>`
    + (a.subtitle ? `<p style="font-size:18px;color:#475569">${esc(a.subtitle)}</p>` : '')
    + data + foto
    + formatarMateria(a.content || '')
    + `</article>`;
}

/** Troca o "Carregando..." de dentro do <div id="root"> pelo conteúdo estático */
export function colocarNoRoot(html: string, conteudo: string): string {
  return html.replace(/<div id="root">[\s\S]*?<\/div>(\s*<\/body>)/, (_m, fim) => `<div id="root">${conteudo}</div>${fim}`);
}

export function robotsTxt(origem: string): string {
  return `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${origem}/sitemap.xml\nSitemap: ${origem}/sitemap-noticias.xml\n`;
}

export function sitemapXml(urls: Array<{ loc: string; lastmod?: string }>): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + urls.map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${esc(u.lastmod)}</lastmod>` : ''}</url>`).join('\n')
    + `\n</urlset>\n`;
}

/** Sitemap do Google Notícias: só matérias das últimas 48 horas */
export function sitemapNoticiasXml(itens: Array<{ loc: string; title: string; publishedAt: string }>, agora = Date.now()): string {
  const recentes = itens.filter((i) => agora - Date.parse(i.publishedAt) <= 48 * 3_600_000);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n`
    + recentes.map((i) => `  <url><loc>${esc(i.loc)}</loc><news:news><news:publication><news:name>${PORTAL}</news:name><news:language>pt</news:language></news:publication>`
      + `<news:publication_date>${esc(i.publishedAt)}</news:publication_date><news:title>${esc(i.title)}</news:title></news:news></url>`).join('\n')
    + `\n</urlset>\n`;
}
