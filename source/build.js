// Builds the resume from resume.json as two ATS-friendly files:
//   <Name>_Resume.pdf  - rendered by Microsoft Edge (text-based, tagged PDF)
//   <Name>_Resume.docx - native Word document (opens in Word and Google Docs)
// Usage: node build.js [outputDir] [--text]
//   outputDir defaults to the folder above this one; --text prints the DOCX text the way an ATS reads it.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const puppeteer = require('puppeteer-core');
const {
  Document, Packer, Paragraph, TextRun, ExternalHyperlink, Tab,
  AlignmentType, TabStopType, BorderStyle, LevelFormat, HeadingLevel,
} = require('docx');

const args = process.argv.slice(2);
const SRC = __dirname;
const OUT = path.resolve(args.find(a => !a.startsWith('--')) || path.join(SRC, '..'));
const data = JSON.parse(fs.readFileSync(path.join(SRC, 'resume.json'), 'utf8'));
const BASE = `${data.name.replace(/\s+/g, '_')}_Resume`;

// ---- Design tokens shared by both outputs
const FONT = 'Calibri';
const PT = { body: 10.5, name: 22, headline: 11.5, contact: 10, heading: 11 };
const MM = { top: 13, bottom: 12, side: 15 }; // page margins
const C = { ink: '1D232B', muted: '4B5563', accent: '1F4E79', rule: 'C9D3DF', sep: '9AA5B1' };
const H = {
  summary: 'Professional Summary', skills: 'Technical Skills', experience: 'Work Experience',
  education: 'Education', languages: 'Languages',
};

// "**bold** rest" -> [{ text, bold }]
const parts = s => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean)
  .map(t => (t.startsWith('**') ? { text: t.slice(2, -2), bold: true } : { text: t, bold: false }));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Keep hyphenated words (AI-assisted, on-site) on one line: a PDF line break after a hyphen
// makes text extractors glue the halves together ("AIassisted"), which hides the keyword from an ATS.
const txt = s => esc(s).replace(/([^\s<>]*\w[-–]\w[^\s<>]*)/g, '<span class="nb">$1</span>');
const rich = s => parts(s).map(p => (p.bold ? `<strong>${txt(p.text)}</strong>` : txt(p.text))).join('');

// ------------------------------------------------------------------ HTML -> PDF
function renderHtml() {
  const item = i => (i.href ? `<a href="${esc(i.href)}">${esc(i.text)}</a>` : esc(i.text));
  const SEP = '<span class="sep"> | </span>';
  const row = (cls, left, right) => `<div class="row ${cls}"><span>${left}</span><span class="r">${right}</span></div>`;
  const jobs = data.experience.map(j => `
    <div class="job">
      ${row('title', esc(j.title), esc(j.dates))}
      ${row('org', esc(j.company), esc(j.location))}
      ${j.context ? `<div class="context">${txt(j.context)}</div>` : ''}
      <ul>${j.bullets.map(b => `<li>${rich(b)}</li>`).join('')}</ul>
    </div>`).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(data.name)} - Resume</title>
<meta name="author" content="${esc(data.name)}">
<style>
  @page { size: A4; }
  html, body { margin: 0; padding: 0; background: #fff; }
  body {
    font-family: ${FONT}, Carlito, Arial, sans-serif; font-size: ${PT.body}pt; line-height: 1.22; color: #${C.ink};
    font-variant-ligatures: none; font-feature-settings: "liga" 0, "clig" 0, "dlig" 0;
    font-kerning: none; /* Word does not kern by default, so the PDF line breaks match the DOCX */
    -webkit-print-color-adjust: exact; print-color-adjust: exact;
  }
  a { color: inherit; text-decoration: none; }
  header { text-align: center; }
  h1 { font-size: ${PT.name}pt; line-height: 1.1; margin: 0; color: #${C.accent}; letter-spacing: 0.4pt; }
  .headline { font-size: ${PT.headline}pt; font-weight: 700; margin-top: 2pt; }
  .contact { font-size: ${PT.contact}pt; color: #${C.muted}; margin-top: 2pt; }
  .sep { color: #${C.sep}; }
  h2 {
    font-size: ${PT.heading}pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1pt; color: #${C.accent};
    border-bottom: 0.75pt solid #${C.rule}; padding-bottom: 1.5pt; margin: 9pt 0 4pt;
  }
  p { margin: 0; }
  .skills p { margin-bottom: 1.5pt; }
  .job + .job { margin-top: 6pt; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 10pt; }
  .row .r { white-space: nowrap; }
  .title { font-weight: 700; }
  .org .r { color: #${C.muted}; }
  .context { font-style: italic; color: #${C.muted}; }
  ul { margin: 2pt 0 0; padding-left: 12pt; }
  li { margin-bottom: 1.5pt; padding-left: 1pt; }
  li::marker { color: #${C.accent}; }
  .edu p + p { margin-top: 1.5pt; } /* years stay inline: right-aligned years here get pulled out of order by some PDF parsers */
  .nb { white-space: nowrap; }
</style>
</head>
<body>
<header>
  <h1>${esc(data.name)}</h1>
  <div class="headline">${esc(data.headline)}</div>
  ${data.contact.map(line => `<div class="contact">${line.map(item).join(SEP)}</div>`).join('\n  ')}
</header>
<section><h2>${H.summary}</h2><p>${rich(data.summary)}</p></section>
<section class="skills"><h2>${H.skills}</h2>${data.skills.map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${txt(v)}</p>`).join('')}</section>
<section><h2>${H.experience}</h2>${jobs}</section>
<section class="edu"><h2>${H.education}</h2>${data.education.map(e =>
  `<p><strong>${esc(e.degree)}</strong>${SEP}${esc(e.school)}${SEP}${esc(e.dates)}</p>`).join('')}</section>
${data.languages ? `<section><h2>${H.languages}</h2><p>${esc(data.languages)}</p></section>` : ''}
</body>
</html>`;
}

async function buildPdf(htmlPath, pdfPath) {
  const edge = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ].find(p => fs.existsSync(p));
  if (!edge) throw new Error('Microsoft Edge not found');

  const browser = await puppeteer.launch({
    executablePath: edge,
    headless: true,
    userDataDir: path.join(os.tmpdir(), 'resume-build-edge-profile'),
    args: ['--no-first-run', '--no-default-browser-check', '--disable-extensions'],
  });
  try {
    const page = await browser.newPage();
    const px = mm => (mm * 96) / 25.4;
    await page.setViewport({ width: Math.round(px(210 - 2 * MM.side)), height: 400 });
    await page.emulateMediaType('print');
    await page.goto('file:///' + htmlPath.replace(/\\/g, '/'), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const used = await page.evaluate(() =>
      Math.ceil(document.body.lastElementChild.getBoundingClientRect().bottom + window.scrollY));
    const avail = Math.floor(px(297 - MM.top - MM.bottom));
    console.log(`PDF fit: content is ${used}px tall, one A4 page holds ${avail}px (${Math.round((100 * used) / avail)}% used)`);
    await page.pdf({
      path: pdfPath, format: 'A4', printBackground: true, tagged: true, outline: false,
      margin: { top: `${MM.top}mm`, bottom: `${MM.bottom}mm`, left: `${MM.side}mm`, right: `${MM.side}mm` },
    });
  } finally {
    await browser.close();
  }
}

// ------------------------------------------------------------------ DOCX
async function buildDocx(docxPath) {
  const twip = mm => Math.round((mm * 1440) / 25.4);
  const hp = pt => Math.round(pt * 2); // docx sizes are half-points
  const PAGE_W = 11906, PAGE_H = 16838; // A4 in twips
  const rightTab = [{ type: TabStopType.RIGHT, position: PAGE_W - 2 * twip(MM.side) }];

  const runs = s => parts(s).map(p => new TextRun({ text: p.text, bold: p.bold }));
  const tabbed = (left, right, paragraph = {}) => new Paragraph({
    tabStops: rightTab, keepNext: true, keepLines: true, ...paragraph,
    children: [...left, new TextRun({ children: [new Tab()] }), ...right],
  });
  const heading = text => new Paragraph({
    heading: HeadingLevel.HEADING_1, keepNext: true,
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.rule, space: 1 } },
    children: [new TextRun(text)],
  });
  const contact = line => new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 40 },
    children: line.flatMap((i, n) => {
      const run = new TextRun({ text: i.text, color: C.muted, size: hp(PT.contact) });
      const node = i.href ? new ExternalHyperlink({ link: i.href, children: [run] }) : run;
      return n === 0 ? [node] : [new TextRun({ text: ' | ', color: C.sep, size: hp(PT.contact) }), node];
    }),
  });

  const children = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: data.name, bold: true, size: hp(PT.name), color: C.accent, characterSpacing: 8 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { before: 40 },
      children: [new TextRun({ text: data.headline, bold: true, size: hp(PT.headline) })],
    }),
    ...data.contact.map(contact),

    heading(H.summary),
    new Paragraph({ children: runs(data.summary) }),

    heading(H.skills),
    ...data.skills.map(([k, v]) => new Paragraph({
      spacing: { after: 30 }, children: [new TextRun({ text: `${k}: `, bold: true }), new TextRun(v)],
    })),

    heading(H.experience),
    ...data.experience.flatMap((j, idx) => [
      tabbed([new TextRun({ text: j.title, bold: true })], [new TextRun({ text: j.dates, bold: true })],
        { spacing: { before: idx ? 120 : 0 } }),
      tabbed([new TextRun(j.company)], [new TextRun({ text: j.location, color: C.muted })]),
      ...(j.context ? [new Paragraph({
        keepNext: true, children: [new TextRun({ text: j.context, italics: true, color: C.muted })],
      })] : []),
      ...j.bullets.map(b => new Paragraph({
        numbering: { reference: 'bullets', level: 0 }, spacing: { before: 30 }, children: runs(b),
      })),
    ]),

    heading(H.education),
    ...data.education.map(e => new Paragraph({
      spacing: { after: 30 },
      children: [
        new TextRun({ text: e.degree, bold: true }),
        new TextRun({ text: ' | ', color: C.sep }), new TextRun(e.school),
        new TextRun({ text: ' | ', color: C.sep }), new TextRun(e.dates),
      ],
    })),

    ...(data.languages ? [heading(H.languages), new Paragraph({ children: [new TextRun(data.languages)] })] : []),
  ];

  const doc = new Document({
    creator: data.name,
    lastModifiedBy: data.name,
    title: `${data.name} - Resume`,
    subject: data.headline,
    keywords: data.keywords || '',
    description: `Resume of ${data.name}`,
    styles: {
      default: {
        document: {
          run: { font: FONT, size: hp(PT.body), color: C.ink },
          paragraph: { spacing: { line: 240, before: 0, after: 0 } },
        },
        heading1: {
          run: { font: FONT, size: hp(PT.heading), bold: true, allCaps: true, characterSpacing: 20, color: C.accent },
          paragraph: { spacing: { before: 180, after: 80 } },
        },
      },
    },
    numbering: {
      config: [{
        reference: 'bullets',
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: '\u2022', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 280, hanging: 200 } }, run: { color: C.accent } },
        }],
      }],
    },
    sections: [{
      properties: {
        page: {
          size: { width: PAGE_W, height: PAGE_H },
          margin: { top: twip(MM.top), bottom: twip(MM.bottom), left: twip(MM.side), right: twip(MM.side), header: 0, footer: 0 },
        },
      },
      children,
    }],
  });
  fs.writeFileSync(docxPath, await Packer.toBuffer(doc));
}

// ------------------------------------------------------------------ main
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const htmlPath = path.join(SRC, 'resume.html');
  const pdfPath = path.join(OUT, `${BASE}.pdf`);
  const docxPath = path.join(OUT, `${BASE}.docx`);

  fs.writeFileSync(htmlPath, renderHtml());
  await buildPdf(htmlPath, pdfPath);
  await buildDocx(docxPath);
  console.log(`Wrote ${pdfPath}\nWrote ${docxPath}`);

  if (args.includes('--text')) {
    const { value } = await require('mammoth').extractRawText({ path: docxPath });
    console.log('\n--- DOCX text as an ATS reads it ---\n' + value.replace(/\n{2,}/g, '\n'));
  }
})().catch(err => { console.error(err); process.exit(1); });
