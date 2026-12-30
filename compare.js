/* Comparison pages: /compare and /compare/<slug>.

   Rules for this file:
   - Every fact about another product must come from that product's own website,
     with the page in `sources`. If their site doesn't say it, write NOT_STATED.
     Never guess, and never describe a competitor's product in a negative way.
   - Update CHECKED whenever the competitor facts are re-checked. Prices and
     limits change often, so re-check at least every three months.
   - Plain server-rendered HTML (the guides shell), no React. */

const { shell, esc } = require('./guides');

const SITE = 'https://letsconvertpdf.com';
const CHECKED = '2026-12-30';
const NOT_STATED = 'Not stated on the pages we checked';

// What each row means, and LetsConvertPDF's own answer.
const ROWS = [
  ['where', 'Where files are processed', '60 of 68 tools run inside your browser, so the file is never uploaded. 8 format conversions (Word, Excel, PowerPoint, HTML and PDF/A) use our server.'],
  ['kept', 'How long files are kept', 'On-device tools: never stored by us, because the file never leaves your device. Server conversions: deleted within 60 seconds.'],
  ['ai', 'AI features (chat, summarize)', 'Chat with PDF, summarize, translate and contract review run on your device with an open model in the browser. Files are not sent to an AI service.'],
  ['free', 'Free use without an account', 'Yes for all on-device tools. Server conversions, Pro tools and batches of more than 10 files need a free account (1,000 credits a month).'],
  ['offline', 'Desktop or offline use', 'No separate download. The site can be installed as an app, and on-device tools keep working offline once loaded.'],
  ['price', 'Paid plans', 'Free plan for everyday use. Pro and Business plans are listed on our pricing page.'],
  ['certs', 'Security certifications', 'Not certified yet. SOC 2 Type II and ISO/IEC 27001 are on our roadmap; we say so on our trust page.'],
];

const COMPARE = {
  'ilovepdf-alternative': {
    name: 'iLovePDF',
    title: 'iLovePDF Alternative That Doesn\'t Upload Your Files',
    desc: 'LetsConvertPDF vs iLovePDF: where files are processed, how long they are kept, AI, free limits and price, side by side and sourced from both websites.',
    intro: 'iLovePDF is one of the most popular online PDF suites. Its web tools send your file to iLovePDF\'s servers; LetsConvertPDF runs most tools inside your browser instead. Here is a side-by-side comparison using what each company says on its own website.',
    cells: {
      where: 'Web tools: the file is uploaded, encrypted, to iLovePDF servers in the European Economic Area by default. The desktop app processes files locally.',
      kept: 'Deleted within 2 hours. Signed documents and their audit trail are kept for 5 years.',
      ai: 'AI Summarizer and Translate PDF. iLovePDF says its AI tools run on its own servers, without retention or training on your content.',
      free: 'Free tier with per-tool limits (for example 25 files for Merge PDF, 100 MB).',
      offline: 'Desktop app for Mac and Windows, included with Premium.',
      price: 'Premium: US$5 a month billed yearly (US$60), or US$9 billed monthly.',
      certs: NOT_STATED,
    },
    theirStrengths: ['A desktop app that works offline on Mac and Windows.', 'A long track record and a large set of business integrations.', 'Clear, short retention: files are deleted within 2 hours.'],
    sources: ['https://www.ilovepdf.com/help/security', 'https://www.ilovepdf.com/pricing', 'https://www.ilovepdf.com/help/faq'],
  },
  'smallpdf-alternative': {
    name: 'Smallpdf',
    title: 'Smallpdf Alternative: Private PDF Tools That Run on Your Device',
    desc: 'LetsConvertPDF vs Smallpdf: file processing, AI, free use, desktop apps and certifications compared side by side, with sources.',
    intro: 'Smallpdf is a well-known online PDF suite with AI tools and an ISO 27001 certification. LetsConvertPDF takes a different approach: most tools, including AI, run inside your browser so files never leave your device. The table uses only what each company states on its own website.',
    cells: {
      where: NOT_STATED + '. Smallpdf says documents are processed with TLS encryption.',
      kept: NOT_STATED,
      ai: 'Chat with PDF, AI PDF Summarizer, Translate PDF and an AI question generator. Where AI processing happens is not stated on the pricing page.',
      free: 'Free plan with daily download and task limits. Some features, such as sharing, need an account.',
      offline: 'A Windows app is available.',
      price: 'A 7-day free trial is offered. Current prices: see smallpdf.com/pricing.',
      certs: 'ISO/IEC 27001 certified; GDPR, CCPA and nFADP compliant.',
    },
    theirStrengths: ['ISO/IEC 27001 certification, which some procurement teams require.', 'A polished suite with mobile apps and a Windows app.', 'Unlimited AI tools on paid plans.'],
    sources: ['https://smallpdf.com/pricing'],
  },
  'adobe-acrobat-alternative': {
    name: 'Adobe Acrobat online',
    title: 'Adobe Acrobat Online Alternative: Free, No-Upload PDF Tools',
    desc: 'LetsConvertPDF vs Adobe Acrobat online: free tools, AI Assistant, prices and where files are processed, compared side by side with sources.',
    intro: 'Adobe Acrobat is the reference PDF editor, and Adobe offers 25+ free online tools. LetsConvertPDF is a lighter, free alternative for everyday tasks that runs most tools inside your browser. The table uses only what each company states on its own website.',
    cells: {
      where: NOT_STATED,
      kept: NOT_STATED,
      ai: 'Acrobat AI Assistant answers questions about a PDF. Where AI processing happens is not stated on the pages we checked.',
      free: '25+ free online tools to convert, share, fill and sign documents.',
      offline: NOT_STATED,
      price: 'Individuals, yearly plan billed monthly: Standard US$14.99, Pro US$19.99, Studio US$24.99 a month. Month-to-month plans cost more.',
      certs: NOT_STATED,
    },
    theirStrengths: ['The most complete PDF editor, including full text and image editing.', 'Deep integration with other Adobe products and e-signature workflows.', 'Wide acceptance in enterprises and government.'],
    sources: ['https://www.adobe.com/acrobat/online.html', 'https://www.adobe.com/acrobat/pricing.html'],
  },
  'pdfgear-alternative': {
    name: 'PDFgear',
    title: 'PDFgear Alternative: No-Install PDF Tools With On-Device AI',
    desc: 'LetsConvertPDF vs PDFgear: free use, apps, AI and where files are processed, compared side by side with sources.',
    intro: 'PDFgear is a free PDF editor with apps for Windows, Mac, iOS and Android, plus online tools. LetsConvertPDF needs no install: its tools and AI run inside any modern browser. The table uses only what each company states on its own website.',
    cells: {
      where: NOT_STATED + '. PDFgear says its online tools work directly in your web browser.',
      kept: NOT_STATED,
      ai: 'AI features, including a PDF Copilot. Where AI processing happens is not stated on the pages we checked.',
      free: 'Free, without signing up.',
      offline: 'Apps for Windows, Mac, iOS and Android.',
      price: NOT_STATED,
      certs: NOT_STATED,
    },
    theirStrengths: ['Free native apps on every major platform.', 'A full desktop editor for heavier editing work.', 'No sign-up needed.'],
    sources: ['https://www.pdfgear.com/'],
  },
};

const ourFaq = c => [
  [`Does LetsConvertPDF upload my files like ${c.name}?`, 'Not for 60 of its 68 tools: they run inside your browser and the file never leaves your device. The 8 server conversions delete files within 60 seconds.'],
  ['Is LetsConvertPDF free?', 'Yes. All on-device tools are free with no account. Server conversions and Pro tools use a free account with 1,000 credits a month.'],
  ['Can I check that files are not uploaded?', 'Yes. Open your browser\'s developer tools, go to the Network tab and run a tool: no request carries your file. You can also turn on Strict Offline Mode, which blocks every upload.'],
];

const fmt = d => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const TABLE_CSS = '<style>table.cmp{width:100%;border-collapse:collapse;margin:16px 0;font-size:15px}table.cmp th,table.cmp td{border:1px solid var(--line);padding:10px;vertical-align:top;text-align:left}table.cmp th{background:var(--card)}table.cmp td.ns{color:var(--muted);font-style:italic}</style>';
const breadcrumb = (items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });

function renderCompare(slug) {
  const c = COMPARE[slug];
  if (!c) return null;
  const url = `${SITE}/compare/${slug}`;
  const rows = ROWS.map(([k, label, ours]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(ours)}</td><td${c.cells[k].startsWith(NOT_STATED) ? ' class="ns"' : ''}>${esc(c.cells[k])}</td></tr>`).join('');
  const faq = ourFaq(c);
  const others = Object.entries(COMPARE).filter(([s]) => s !== slug);
  const body = `${TABLE_CSS}<main><p class="crumbs"><a href="/compare">Comparisons</a> › ${esc(c.name)}</p>
<article><h1>LetsConvertPDF vs ${esc(c.name)}</h1><p class="meta">Facts checked on ${fmt(CHECKED)} · LetsConvertPDF team</p>
<p>${esc(c.intro)}</p>
<table class="cmp"><thead><tr><th scope="col"></th><th scope="col">LetsConvertPDF</th><th scope="col">${esc(c.name)}</th></tr></thead><tbody>${rows}</tbody></table>
<p class="meta">We are LetsConvertPDF, so this page is not neutral. Every ${esc(c.name)} fact comes from its own website (sources below). Where a cell says "${NOT_STATED}", we could not confirm it there, so we didn't guess. Spotted something out of date? Tell us and we'll fix it.</p>
<h2>Where ${esc(c.name)} is the better fit</h2><ul>${c.theirStrengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
<h2>Where LetsConvertPDF is the better fit</h2><ul><li>Confidential files (bank statements, IDs, contracts, client records) that should not be uploaded anywhere.</li><li>On-device AI: chat with a PDF or summarize it without sending it to an AI service.</li><li>Quick tasks with no install and no account.</li><li>Teams with data rules, such as <a href="/pdf-tools-for-banks">banks</a>, <a href="/pdf-tools-for-accountants">accountants and auditors</a> and <a href="/pdf-tools-for-lawyers">law firms</a>.</li></ul>
<h2>Questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}
<h2>Sources</h2><ul>${c.sources.map(s => `<li><a href="${s}" rel="nofollow noopener">${esc(s)}</a></li>`).join('')}<li><a href="/trust">LetsConvertPDF trust and security</a> · <a href="/privacy">which tools run on your device</a></li></ul></article>
<div class="cta"><p><strong>Try it on your own file</strong><br><span style="color:var(--muted)">Free, no sign-up, and your file never leaves your device.</span></p><a class="btn" href="/merge-pdf">Merge a PDF</a></div>
<h2>Other comparisons</h2><ul class="cards">${others.map(([s, o]) => `<li><a href="/compare/${s}">LetsConvertPDF vs ${esc(o.name)}</a></li>`).join('')}</ul></main>`;
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: `LetsConvertPDF vs ${c.name}`, url, description: c.desc, dateModified: CHECKED, publisher: { '@id': `${SITE}/#org` } },
    breadcrumb([['LetsConvertPDF', `${SITE}/`], ['Comparisons', `${SITE}/compare`], [c.name, url]]),
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  return shell({ title: `${c.title} | LetsConvertPDF`.length <= 75 ? `${c.title} | LetsConvertPDF` : c.title, desc: c.desc, url, body, schema });
}

function renderIndex() {
  const body = `<main><h1>LetsConvertPDF compared</h1><p class="meta">Side-by-side comparisons with popular PDF tools, using only what each company says on its own website. Checked on ${fmt(CHECKED)}.</p>
<ul class="cards">${Object.entries(COMPARE).map(([s, c]) => `<li><a href="/compare/${s}">LetsConvertPDF vs ${esc(c.name)}</a><p>${esc(c.desc)}</p></li>`).join('')}</ul></main>`;
  return shell({ title: 'LetsConvertPDF vs iLovePDF, Smallpdf, Adobe and PDFgear | LetsConvertPDF', desc: 'Objective, sourced comparisons of LetsConvertPDF with iLovePDF, Smallpdf, Adobe Acrobat online and PDFgear: privacy, AI, free use and price.', url: `${SITE}/compare`, body });
}

function sitemapEntries() {
  return [{ loc: `${SITE}/compare`, lastmod: CHECKED, priority: '0.6' },
    ...Object.keys(COMPARE).map(s => ({ loc: `${SITE}/compare/${s}`, lastmod: CHECKED, priority: '0.7' }))];
}

module.exports = { COMPARE, CHECKED, renderCompare, renderIndex, sitemapEntries };
