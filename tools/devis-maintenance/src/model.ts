import { categories, services, starterIds } from './catalogue';
import type { Service } from './catalogue';

export interface Party { name: string; contact: string; email: string; phone: string; address: string; registration: string; vatNumber: string }
export type Billing = 'monthly' | 'quarterly' | 'annual';
export interface Quote {
  id: string; reference: string; title: string; date: string; validDays: number;
  client: Party; provider: Party; website: string;
  selected: string[]; prices: Record<string, number>; billing: Billing;
  discount: number; annualDiscount: number; vat: number; setup: number;
  commitment: number; startDate: string; payment: string; conditions: string; notes: string;
}
export interface SavedQuote { quote: Quote; savedAt: string; savedBy?: string }
export const blankParty = (): Party => ({ name: '', contact: '', email: '', phone: '', address: '', registration: '', vatNumber: '' });
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function createQuote(): Quote {
  const date = localDate();
  return {
    id: crypto.randomUUID(), reference: `DEV-${date.slice(0, 4)}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
    title: 'Maintenance de site web', date, validDays: 30, client: blankParty(), provider: blankParty(), website: '',
    selected: [...starterIds], prices: Object.fromEntries(services.map(s => [s.id, s.price])), billing: 'monthly',
    discount: 0, annualDiscount: 10, vat: 0, setup: 0, commitment: 12, startDate: '',
    payment: 'Paiement à réception de facture par virement bancaire. Clients professionnels : tout retard de paiement entraîne des pénalités au taux de trois fois le taux d’intérêt légal et une indemnité forfaitaire de 40 € pour frais de recouvrement (art. L441-10 du Code de commerce).',
    conditions: 'Les prestations sont réalisées les jours ouvrés. Les volumes inclus sont précisés pour chaque service et ne sont pas reportables. Toute demande hors périmètre fait l’objet d’un devis complémentaire. Les licences et achats tiers sont exclus sauf mention explicite. Renouvellement et résiliation selon accord écrit entre les parties.', notes: '',
  };
}
export const money = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);
export const numeric = (n: number, max = 1_000_000) => Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
export const round = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export function totals(q: Quote) {
  const monthlyBase = round(services.filter(s => q.selected.includes(s.id)).reduce((sum, s) => sum + numeric(q.prices[s.id] ?? s.price), 0));
  const commercialDiscount = round(monthlyBase * numeric(q.discount, 100) / 100);
  const monthlyAfterDiscount = round(monthlyBase - commercialDiscount);
  const yearlyBeforeDiscount = round(monthlyAfterDiscount * 12);
  const annualSaving = q.billing === 'annual' ? round(yearlyBeforeDiscount * numeric(q.annualDiscount, 100) / 100) : 0;
  const yearlyNet = round(yearlyBeforeDiscount - annualSaving);
  const periodNet = q.billing === 'annual' ? yearlyNet : q.billing === 'quarterly' ? round(monthlyAfterDiscount * 3) : monthlyAfterDiscount;
  const tax = round(periodNet * numeric(q.vat, 100) / 100);
  const periodGross = round(periodNet + tax);
  const setup = round(numeric(q.setup));
  const setupTax = round(setup * numeric(q.vat, 100) / 100);
  const firstPaymentNet = round(periodNet + setup);
  const firstPaymentGross = round(periodGross + setup + setupTax);
  const budgetMonths = q.billing === 'monthly' && q.commitment > 0 && q.commitment < 12 ? q.commitment : 12;
  const budgetNet = budgetMonths === 12 ? round(yearlyNet + setup) : round(monthlyAfterDiscount * budgetMonths + setup);
  return { budgetMonths, budgetNet, monthlyBase, commercialDiscount, monthlyAfterDiscount, yearlyBeforeDiscount, annualSaving, yearlyNet, periodNet, tax, periodGross, setup, setupTax, firstPaymentNet, firstPaymentGross, firstYearNet: round(yearlyNet + setup), effectiveMonthly: round(yearlyNet / 12) };
}
export function expiryDate(q: Quote) {
  const d = new Date(`${q.date}T12:00:00`); d.setDate(d.getDate() + q.validDays); return localDate(d);
}
export const displayDate = (s: string) => s ? new Date(`${s}T12:00:00`).toLocaleDateString('fr-FR') : 'À convenir';

const isRecord = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const validDate = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x));
const partyKeys = ['name', 'contact', 'email', 'phone', 'address', 'registration', 'vatNumber'];
/**
 * Reads a stored quote, or returns null when it isn't one. Quotes outlive the catalogue: a
 * service added since the quote was saved gets its catalogue price (unselected), and a service
 * removed from the catalogue is dropped. Only malformed data is refused.
 */
export function toQuote(x: unknown): Quote | null {
  if (!isRecord(x)) return null;
  if (!['id','reference','title','website','startDate','payment','conditions','notes'].every(k => typeof x[k] === 'string')) return null;
  if (!validDate(x.date) || (x.startDate !== '' && !validDate(x.startDate))) return null;
  if (!['monthly','quarterly','annual'].includes(x.billing as string)) return null;
  if (!['discount','annualDiscount','vat','setup','validDays','commitment'].every(k => typeof x[k] === 'number' && Number.isFinite(x[k]) && Number(x[k]) >= 0)) return null;
  if (Number(x.discount) > 100 || Number(x.annualDiscount) > 100 || Number(x.vat) > 100 || Number(x.validDays) > 365 || Number(x.commitment) > 120 || Number(x.setup) > 1_000_000) return null;
  if (!Array.isArray(x.selected) || !x.selected.every(id => typeof id === 'string')) return null;
  if (!isRecord(x.prices)) return null;
  const stored = x.prices;
  const validPrice = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1_000_000;
  if (!Object.values(stored).every(validPrice)) return null;
  if (!['client','provider'].every(k => isRecord(x[k]) && partyKeys.every(p => typeof (x[k] as Record<string, unknown>)[p] === 'string'))) return null;
  const known = new Set(services.map(s => s.id));
  return {
    ...(x as unknown as Quote),
    selected: [...new Set(x.selected as string[])].filter(id => known.has(id)),
    prices: Object.fromEntries(services.map(s => [s.id, (stored[s.id] as number | undefined) ?? s.price])),
  };
}
export const isQuote = (x: unknown) => toQuote(x) !== null;
/** Reads a stored list of saved quotes, or returns null when any entry is malformed. */
export function toSavedList(x: unknown): SavedQuote[] | null {
  if (!Array.isArray(x)) return null;
  const out: SavedQuote[] = [];
  for (const s of x) {
    const item = toSavedItem(s);
    if (!item) return null;
    out.push(item);
  }
  return out;
}
export function toSavedItem(s: unknown): SavedQuote | null {
  if (!isRecord(s) || typeof s.savedAt !== 'string' || Number.isNaN(Date.parse(s.savedAt))) return null;
  const quote = toQuote(s.quote);
  return quote ? { ...(s as unknown as SavedQuote), quote } : null;
}
export function exportErrors(q: Quote) {
  const errors: string[] = [];
  if (!q.provider.name.trim()) errors.push('Renseignez le nom du prestataire.');
  if (!q.client.name.trim()) errors.push('Renseignez le nom du client.');
  if (!q.reference.trim()) errors.push('Renseignez la référence du devis.');
  if (!q.date || !validDate(q.date)) errors.push('Renseignez une date valide.');
  if (!q.selected.length) errors.push('Sélectionnez au moins une prestation.');
  return errors;
}

// ── Shared helpers used by the on-screen preview and the PDF ──────────────
export const periodLabel = (q: Quote) => (q.billing === 'annual' ? 'an' : q.billing === 'quarterly' ? 'trimestre' : 'mois');
/** "mensuelle", "trimestrielle" or "annuelle", as in "Facturation …". */
export const billingName = (q: Quote) => ({ monthly: 'mensuelle', quarterly: 'trimestrielle', annual: 'annuelle' })[q.billing];
/** A price of 0 is shown as included rather than as "0,00 €". */
export const linePrice = (n: number) => (n === 0 ? 'Inclus' : money(n));
export const selectedServices = (q: Quote) => {
  const chosen = new Set(q.selected);
  return services.filter(s => chosen.has(s.id));
};
/** Selected services under their category, in catalogue order; empty categories are left out. */
export const groupedServices = (q: Quote): { name: string; items: Service[] }[] => {
  const chosen = selectedServices(q);
  return categories
    .map(c => ({ name: c.name, items: chosen.filter(s => s.category === c.id) }))
    .filter(g => g.items.length > 0);
};
export const partyLines = (party: Party) =>
  [party.contact, party.address, party.email, party.phone,
    party.registration && `SIRET / identifiant : ${party.registration}`,
    party.vatNumber && `N° TVA : ${party.vatNumber}`].filter((l): l is string => !!l);
export interface SummaryRow { label: string; value: string; highlight?: boolean }
/** The 293 B mention French micro-entrepreneurs must print when they charge no VAT. */
export const NO_VAT_MENTION = 'TVA non applicable, art. 293 B du CGI';
export const noVat = (q: Quote) => q.vat === 0;
export const budgetLabel = (t: ReturnType<typeof totals>, suffix = 'HT') =>
  t.budgetMonths === 12 ? `Budget de la première année ${suffix}` : `Budget sur ${t.budgetMonths} mois ${suffix}`;
export function summaryRows(q: Quote, t = totals(q)): SummaryRow[] {
  const period = periodLabel(q);
  const discounts = [
    ...(q.discount > 0 ? [{ label: `Remise commerciale (${q.discount} %) / mois`, value: `− ${money(t.commercialDiscount)}` }] : []),
    ...(q.billing === 'annual' ? [{ label: `Remise annuelle (${q.annualDiscount} %) / an`, value: `− ${money(t.annualSaving)}` }] : []),
  ];
  if (noVat(q)) {
    // Franchise en base: no VAT lines, the net amount is what the client pays.
    return [
      { label: 'Base mensuelle', value: money(t.monthlyBase) },
      ...discounts,
      { label: `Abonnement / ${period}`, value: money(t.periodNet) },
      ...(t.setup > 0 ? [{ label: 'Mise en service (une fois)', value: money(t.setup) }] : []),
      { label: 'Premier règlement', value: money(t.firstPaymentNet), highlight: true },
      { label: budgetLabel(t, '').trim(), value: money(t.budgetNet) },
    ];
  }
  return [
    { label: 'Base mensuelle HT', value: money(t.monthlyBase) },
    ...discounts,
    { label: `Abonnement HT / ${period}`, value: money(t.periodNet) },
    { label: `TVA (${q.vat} %) / ${period}`, value: money(t.tax) },
    { label: `Abonnement TTC / ${period}`, value: money(t.periodGross) },
    { label: 'Mise en service HT (une fois)', value: money(t.setup) },
    { label: 'TVA sur la mise en service', value: money(t.setupTax) },
    { label: 'Premier règlement TTC', value: money(t.firstPaymentGross), highlight: true },
    { label: budgetLabel(t), value: money(t.budgetNet) },
  ];
}
/** True when a quote is still a blank new quote (nothing worth keeping), whoever issues it. */
export function isPristine(q: Quote) {
  const { id, reference, date, provider } = q;
  return JSON.stringify(q) === JSON.stringify({ ...createQuote(), id, reference, date, provider });
}
/** Puts a quote at the top of the saved list, replacing any older version of it. */
export const upsertSaved = (list: SavedQuote[], quote: Quote): SavedQuote[] =>
  [{ quote: structuredClone(quote), savedAt: new Date().toISOString() }, ...list.filter(s => s.quote.id !== quote.id)];
export const termsLine = (q: Quote) =>
  `Facturation ${billingName(q)} · ${q.commitment ? `Engagement de ${q.commitment} mois` : 'Sans engagement'}`;
