import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { NO_VAT_MENTION, billingName, displayDate, expiryDate, exportErrors, groupedServices, linePrice, noVat, partyLines, summaryRows } from './model';
import type { Party, Quote } from './model';

type RGB = [number, number, number];
// The Vitrine palette
const NAVY: RGB = [8, 18, 39];      // night  #081227
const ACCENT: RGB = [168, 67, 31];  // rust   #a8431f
const LAMP: RGB = [255, 194, 125];  // lamp   #ffc27d
const PAPER: RGB = [250, 247, 242]; // paper  tint of #f6f3ee
const MUTED: RGB = [93, 87, 79];    // ink-soft #5d574f
/** Logo is 250 × 64 in its SVG viewBox. */
const LOGO_W = 54, LOGO_H = LOGO_W * 64 / 250;
const PAGE_BOTTOM = 276;

/** jsPDF's built-in Helvetica only covers Latin-1: swap the characters it cannot draw. */
const pdfText = (s: string) => s
  .replaceAll(' ', ' ').replaceAll(' ', ' ')
  .replaceAll('œ', 'oe').replaceAll('Œ', 'OE')
  .replaceAll('’', "'").replaceAll('–', '-').replaceAll('−', '-').replaceAll('…', '...');

const lastTableY = (doc: jsPDF) => (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;

/**
 * `indicative`: a non-binding price proposal, sent before the official quote (no signature block).
 * `compact`: a tighter layout (parties side by side, smaller type) so a short quote fits on one page.
 * `priceLabels`: text shown instead of a service's price, such as "Offert".
 * `costing`: a costing sheet ("Chiffrage") with no provider, client, reference or website.
 */
export function buildPdf(q: Quote, opts: { logo?: string; indicative?: boolean; compact?: boolean; priceLabels?: Record<string, string>; costing?: boolean } = {}) {
  const c = !!opts.compact;
  const costing = !!opts.costing;
  const errors = exportErrors(q);
  if (errors.length) throw new Error(errors.join(' '));
  const doc = new jsPDF();
  doc.setProperties(costing ? { title: q.title, subject: 'Chiffrage' }
    : { title: `${q.reference} - ${q.title}`, subject: opts.indicative ? 'Devis indicatif de maintenance web' : 'Devis de maintenance web', author: q.provider.name });

  // Header band
  const band = c ? 32 : 48;
  doc.setFillColor(...NAVY); doc.rect(0, 0, 210, band, 'F');
  doc.setFillColor(...LAMP); doc.rect(0, band, 210, 2, 'F');
  if (opts.logo) doc.addImage(opts.logo, 'PNG', 16, c ? 7 : 10, LOGO_W, LOGO_H);
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(c ? 20 : 25); doc.text(costing ? 'CHIFFRAGE' : opts.indicative ? 'DEVIS INDICATIF' : 'DEVIS', 194, c ? 15 : 22, { align: 'right' });
  if ((c && opts.indicative) || costing) {
    doc.setFontSize(c ? 8.5 : 9.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(...LAMP);
    doc.text(pdfText('Document indicatif et non contractuel'), 194, c ? 21.5 : 29, { align: 'right' });
  }
  doc.setFontSize(c ? 10 : 11); doc.setFont('helvetica', 'normal'); doc.setTextColor(246, 242, 234);
  doc.text(doc.splitTextToSize(pdfText(q.title), 170).slice(0, 2).join('\n'), 16, c ? 25 : 36);

  let y = c ? 42 : 61;
  const step = c ? 4 : 5; // line height of body text
  const bottom = c ? PAGE_BOTTOM + 5 : PAGE_BOTTOM;
  const room = (height: number) => { if (y + height > bottom) { doc.addPage(); y = 20; } };
  const section = (title: string, body: string, small = false) => {
    room(20);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(c ? 9.5 : 11); doc.setTextColor(...ACCENT);
    doc.text(pdfText(title), 16, y); y += c ? 5 : 7;
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...NAVY); doc.setFontSize(c ? (small ? 8 : 9) : (small ? 9 : 10));
    const lines: string[] = doc.splitTextToSize(pdfText(body || 'Non renseigné'), 176);
    for (const line of lines) { room(6); doc.text(line, 16, y); y += step; }
    y += c ? 3 : 5;
  };
  /** Provider and client side by side (compact layout). */
  const partiesSideBySide = () => {
    let bottom = y;
    for (const [label, party, x] of [['PRESTATAIRE', q.provider, 16], ['CLIENT', q.client, 110]] as const) {
      let yy = y;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...ACCENT); doc.text(label, x, yy); yy += 5;
      doc.setFontSize(9); doc.setTextColor(...NAVY); doc.text(pdfText(party.name), x, yy); yy += step;
      doc.setFont('helvetica', 'normal');
      for (const line of partyLines(party).flatMap(l => doc.splitTextToSize(pdfText(l), 84) as string[])) { doc.text(line, x, yy); yy += step; }
      bottom = Math.max(bottom, yy);
    }
    y = bottom + 3;
  };
  const partyText = (party: Party) => [party.name, ...partyLines(party)].join('\n');

  const terms = `Facturation ${billingName(q)} • Engagement : ${q.commitment ? `${q.commitment} mois` : 'sans engagement'} • Début : ${displayDate(q.startDate)}`;
  if (costing) section(`Établi le ${displayDate(q.date)}`, terms);
  else {
    section(`Référence : ${q.reference}`, [
      `Émis le ${displayDate(q.date)} • Valable jusqu’au ${displayDate(expiryDate(q))}`,
      `Site : ${q.website || 'À préciser'}`,
      terms,
      ...(c && opts.indicative ? ['Un devis officiel vous sera adressé après votre accord sur cette proposition.'] : []),
    ].join('\n'));
  }
  if (costing) { /* no parties on a costing sheet */ }
  else if (c) partiesSideBySide();
  else { section('PRESTATAIRE', partyText(q.provider)); section('CLIENT', partyText(q.client)); }

  // Services: a column header, then one block per category. Each block keeps its heading
  // with at least its first service, and repeats the heading if it runs onto a new page.
  const pad = c ? 1.7 : 3.5;
  room(40);
  const margin = { left: 16, right: 16, bottom: 22, top: 20 };
  const columns = { 0: { cellWidth: 144 }, 1: { cellWidth: 34, halign: 'right' as const } };
  autoTable(doc, {
    startY: y, margin, theme: 'plain', head: [['Prestations incluses', { content: noVat(q) ? 'Prix / mois' : 'Prix HT / mois', styles: { halign: 'right' } }]], body: [],
    styles: { font: 'helvetica', fontSize: 9, cellPadding: pad }, // a navy border hides the hairline some viewers show between the two filled cells
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: 'bold', lineWidth: 0.4, lineColor: NAVY },
    columnStyles: columns,
  });
  y = lastTableY(doc);
  const textWidth = columns[0].cellWidth - 7; // minus left and right padding (3.5 each)
  for (const group of groupedServices(q)) {
    room(26);
    // Each service name is split into lines in bold here, so we know how many lines it takes;
    // autotable lays out the cell as usual, then the name lines are redrawn in bold.
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    const names = group.items.map(s => doc.splitTextToSize(pdfText(s.name), textWidth) as string[]);
    doc.setFont('helvetica', 'normal');
    const bold = new Map<number, string[]>();
    autoTable(doc, {
      startY: y, margin, theme: 'plain', showHead: 'everyPage', rowPageBreak: 'avoid',
      head: [[pdfText(group.name.toUpperCase()), '']],
      body: group.items.map((s, i) => [`${names[i].join('\n')}\n${pdfText(s.description)}`, pdfText(opts.priceLabels?.[s.id] ?? linePrice(q.prices[s.id]))]),
      styles: { font: 'helvetica', fontSize: 9, cellPadding: { top: pad, bottom: pad, left: 3.5, right: 3.5 }, overflow: 'linebreak', textColor: NAVY, lineColor: [232, 226, 216], lineWidth: { bottom: 0.2 } },
      headStyles: { fillColor: PAPER, textColor: ACCENT, fontStyle: 'bold', fontSize: 8.5, lineWidth: 0, cellPadding: { top: c ? 2.6 : 4.5, bottom: c ? 1.4 : 2.5, left: 3.5, right: 3.5 } },
      columnStyles: columns,
      willDrawCell(data) {
        if (data.section !== 'body' || data.column.index !== 0) return;
        const n = names[data.row.index].length;
        bold.set(data.row.index, data.cell.text.slice(0, n));
        data.cell.text = [...Array(n).fill(''), ...data.cell.text.slice(n)]; // keep the description where it is
      },
      didDrawCell(data) {
        if (data.section !== 'body' || data.column.index !== 0) return;
        const lines = bold.get(data.row.index) ?? [];
        const size = data.cell.styles.fontSize / doc.internal.scaleFactor;
        const { x, y: top } = data.cell.getTextPos();
        doc.setFont('helvetica', 'bold'); doc.setTextColor(...NAVY);
        lines.forEach((line, i) => doc.text(line, x, top + size * (2 - 1.15) + i * size * doc.getLineHeightFactor()));
        doc.setFont('helvetica', 'normal');
      },
    });
    y = lastTableY(doc);
  }
  y = lastTableY(doc) + (c ? 5 : 12);

  // Totals. In the compact layout and on a costing sheet the notes sit to their left instead of below.
  const beside = c || costing;
  const summary = summaryRows(q);
  room(c ? 45 : beside ? 55 : 90);
  const totalsTop = y;
  let notesBottom = y;
  if (beside && q.notes.trim()) {
    let yy = y + 3;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(c ? 9.5 : 11); doc.setTextColor(...ACCENT); doc.text(pdfText('PRÉCISIONS'), 16, yy); yy += c ? 5 : 7;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(c ? 8.5 : 9.5); doc.setTextColor(...NAVY);
    for (const line of doc.splitTextToSize(pdfText(q.notes), 78) as string[]) { doc.text(line, 16, yy); yy += step; }
    notesBottom = yy;
  }
  autoTable(doc, {
    startY: totalsTop, margin: { left: beside ? 104 : 65, right: 16, bottom: 22 },
    body: summary.map(r => [pdfText(r.label), pdfText(r.value)]), theme: 'plain',
    styles: { fontSize: c ? 9 : 10, cellPadding: c ? 1.6 : 2.7, textColor: NAVY },
    columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
    didParseCell(data) {
      if (summary[data.row.index]?.highlight) { data.cell.styles.fillColor = NAVY; data.cell.styles.textColor = 255; }
    },
  });
  y = lastTableY(doc) + (c ? 4.5 : 6);
  if (noVat(q) && !costing) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(c ? 8 : 9); doc.setTextColor(...NAVY);
    doc.text(pdfText(NO_VAT_MENTION), 194, y, { align: 'right' });
    y += c ? 4 : 6;
  }
  y = Math.max(y, notesBottom) + (c ? 3 : 6);

  if (c) {
    const terms = [q.payment, q.conditions].filter(t => t.trim()).join('\n');
    if (terms) section('CONDITIONS', terms, true); // left out when both are empty
  }
  else {
    if (q.payment.trim()) section('MODALITÉS DE PAIEMENT', q.payment, true);
    if (q.conditions.trim()) section('CONDITIONS DE L’ABONNEMENT', q.conditions, true);
  }
  if (!beside && q.notes.trim()) section('PRÉCISIONS', q.notes, true);

  if (costing || (opts.indicative && c)) {
    // The notice is already in the header and the reference block.
  } else if (opts.indicative) {
    room(16); doc.setDrawColor(210, 214, 225); doc.line(16, y, 194, y); y += c ? 6 : 8;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(c ? 9 : 10); doc.setTextColor(...ACCENT);
    doc.text(pdfText('Document indicatif et non contractuel.'), 16, y); y += step;
    doc.setFont('helvetica', 'normal'); doc.setTextColor(...NAVY);
    doc.text(pdfText('Un devis officiel vous sera adressé après votre accord sur cette proposition.'), 16, y);
  } else {
    room(38); doc.setDrawColor(210, 214, 225); doc.line(16, y, 194, y); y += 8;
    doc.setFontSize(10); doc.text(pdfText('Bon pour accord – date et signature du client :'), 16, y);
  }

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFontSize(8); doc.setTextColor(...MUTED);
    if (!costing) doc.text(doc.splitTextToSize(pdfText(`${q.provider.name} • ${q.reference}`), 150)[0], 16, 287);
    doc.text(`${i} / ${pages}`, 194, 287, { align: 'right' });
  }
  return doc;
}

/** Loads the light PNG logo (1500 × 384) as a data URL. Resolves to undefined if it cannot load. */
async function loadLogo(): Promise<string | undefined> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}brand/logo-light.png`);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch { return undefined; }
}

export async function downloadPdf(q: Quote) {
  const safeName = q.reference.replace(/[^\p{L}\p{N}_-]/gu, '-').slice(0, 80) || 'devis';
  buildPdf(q, { logo: await loadLogo() }).save(`${safeName}.pdf`);
}
