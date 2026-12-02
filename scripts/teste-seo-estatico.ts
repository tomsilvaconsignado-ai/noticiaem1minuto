// Teste do SEO estático (texto da matéria no HTML, sitemap e robots): npx tsx scripts/teste-seo-estatico.ts
import assert from 'node:assert/strict';
import { conteudoEstatico, colocarNoRoot, robotsTxt, sitemapXml, sitemapNoticiasXml } from './seo-estatico';

const origem = 'https://www.noticiaem1minuto.com.br';
const art = {
  title: 'Obra na <Ponte> começa', subtitle: 'Trânsito muda & tem desvio', author: 'Redação',
  content: 'Primeiro parágrafo.\n<script>alert(1)</script>\nSegundo.', imageUrl: 'https://x/foto.jpg',
  createdAt: '2026-12-01T10:00:00Z', updatedAt: '2026-12-02T10:00:00Z',
};

// texto da matéria vai para o HTML, escapado e sem script
const html = conteudoEstatico(art);
assert.ok(html.includes('<h1>Obra na &lt;Ponte&gt; começa</h1>'));
assert.ok(html.includes('Trânsito muda &amp; tem desvio'));
assert.ok(html.includes('<p>Primeiro parágrafo.</p>') && html.includes('<p>Segundo.</p>'));
assert.ok(!html.includes('<script'));
assert.ok(html.includes('<time datetime="2026-12-01T10:00:00Z">'));
assert.ok(html.includes('src="https://x/foto.jpg"'));

// troca só o "Carregando..." dentro do root
const base = '<html><body>\n<div id="root">\n<div><div></div><p>Carregando</p></div>\n</div>\n</body></html>';
const com = colocarNoRoot(base, '<article>X</article>');
assert.equal(com, '<html><body>\n<div id="root"><article>X</article></div>\n</body></html>');
assert.equal(colocarNoRoot('<html><body>sem root</body></html>', 'X'), '<html><body>sem root</body></html>');

// robots aponta os sitemaps e não bloqueia o site
const robots = robotsTxt(origem);
assert.match(robots, /User-agent: \*/);
assert.match(robots, /Sitemap: https:\/\/www\.noticiaem1minuto\.com\.br\/sitemap\.xml/);
assert.ok(!/Disallow: \/\s*$/m.test(robots));

// sitemap com data e endereço escapado
const sm = sitemapXml([{ loc: `${origem}/`, lastmod: '2026-12-02T10:00:00Z' }, { loc: `${origem}/noticia/a&b/`, lastmod: '2026-12-01T10:00:00Z' }]);
assert.ok(sm.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
assert.ok(sm.includes('<loc>https://www.noticiaem1minuto.com.br/noticia/a&amp;b/</loc>'));
assert.ok(sm.includes('<lastmod>2026-12-02T10:00:00Z</lastmod>'));

// sitemap de notícias: só as últimas 48 h, no formato do Google Notícias
const agora = Date.parse('2026-12-02T12:00:00Z');
const sn = sitemapNoticiasXml([
  { loc: `${origem}/noticia/nova/`, title: 'Nova & quente', publishedAt: '2026-12-02T08:00:00Z' },
  { loc: `${origem}/noticia/velha/`, title: 'Velha', publishedAt: '2026-11-20T08:00:00Z' },
], agora);
assert.ok(sn.includes('xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"'));
assert.ok(sn.includes('<news:name>Notícia em 1 Minuto</news:name>') && sn.includes('<news:language>pt</news:language>'));
assert.ok(sn.includes('<news:title>Nova &amp; quente</news:title>'));
assert.ok(!sn.includes('velha'));

console.log('seo-estatico: todos os casos ok');
