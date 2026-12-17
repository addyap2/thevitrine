// Senders we never want to hear from again. A match is accepted silently (200, nothing
// sent), so the sender sees "success" and has no reason to try a workaround.
// Add entries in lower case. Phones are compared as digits only, ignoring a leading 0 / 33.

const EMAILS = [
  "alexis.felten3342@probox.my.id",
  "communication.prestalgo@gmail.com",
];
// Whole email domains (matches the domain and any subdomain).
const EMAIL_DOMAINS = [
  "probox.my.id",
  "webfixstudio.be",
];
const PHONES = [
  "723926732", // 07 23 92 67 32 (Alexis Felten, Nov 2026)
  "756863111", // 07 56 86 31 11 (Prestalgo energy-broker pitch, Dec 2026)
];
// Domains that, if linked or mentioned anywhere in the message, mark it as spam.
const LINK_DOMAINS = [
  "unpartage.online",
  "pixelform.fr",
  "webfix-demos.pages.dev",
  "webfixstudio.be",
];
// Words (company names, sign-offs) that mark a message as spam wherever they appear.
const TERMS = [
  "prestalgo",
  "fixwat",
];

const national = (s) => String(s || "").replace(/\D/g, "").replace(/^(00)?33/, "").replace(/^0+/, "");
const domainHit = (host, list) => list.some((d) => host === d || host.endsWith("." + d));

export function isBlocked({ email = "", phone = "", text = "" } = {}) {
  const mail = String(email).trim().toLowerCase();
  if (EMAILS.includes(mail)) return true;
  const at = mail.lastIndexOf("@");
  if (at > -1 && domainHit(mail.slice(at + 1), EMAIL_DOMAINS)) return true;
  const digits = national(phone);
  if (digits && PHONES.includes(digits)) return true;
  const body = String(text).toLowerCase();
  if (LINK_DOMAINS.some((d) => body.includes(d)) || TERMS.some((t) => body.includes(t))) return true;
  return looksLikeSpam(text);
}

// Mass prospecting that a person sends by hand gets past the bot checks, so the text is
// scored too. Each rule adds its weight; SPAM_SCORE or more is spam. Single ordinary
// phrases ("sans engagement", a link) stay below the line so a real client never trips it.
const SPAM_SCORE = 3;
const RULES = [
  // An opt-out line only appears in bulk mail.
  [3, "opt-out", /r[ée]pond(?:ez|re|s)?\b[^\n]{0,40}\bstop\b|ne (?:plus |souhaitez plus |voulez plus )[^\n]{0,20}(?:contact|sollicit|recevoir)|d[ée]sinscri|\bunsubscribe\b|\bopt[- ]?out\b|reply\s+["'«]?\s*stop|rispond[ie][^\n]{0,30}\bstop\b|cancellar(?:ti|si) dalla/i],
  // Legal boilerplate that bulk prospectors add to look compliant.
  [3, "bulk-legal", /ce message est une publicit[ée]|int[ée]r[êe]t l[ée]gitime|rgpd art|je (?:ne )?(?:te|vous) l'envoie une seule fois|via le formulaire de contact de (?:ton|votre) site|this (?:message|email) is an? (?:advertisement|commercial)|legitimate interest|through (?:the|your) (?:website )?contact form|tramite il modulo di contatto/i],
  // Alphabets none of our clients write in.
  [3, "script", /[\u0400-\u04FF\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]{4}/],
  // Survey builders and link shorteners: the pitch points somewhere else to "qualify" us.
  [2, "funnel-link", /\b(?:bit\.ly|tinyurl\.com|cutt\.ly|t\.ly|is\.gd|rebrand\.ly|shorturl\.at|forms\.gle|typeform\.com|tally\.so|jotform\.com)\b/i],
  // Typical cold-pitch wording (FR / EN / IT).
  [1, "pitch", /sans engagement|gratuitement et sans|courtier|ren[ée]goci|[ée]lectricit[ée]\s*(?:\/|et|ou)\s*gaz|pas int[ée]ress[ée]\s*\?|je ne (?:t'|vous )[ée]crirai plus|paiement unique|d[ée]mo de|r[ée]serv[ée] aux (?:entreprises|professionnels)|en \d+ secondes|soyez contact[ée]|leads? qualifi[ée]s|rendez-vous qualifi[ée]s|premi[èe]re page (?:de|sur) google/i],
  [1, "pitch-en", /no obligation|first page of google|page (?:one|1) of google|backlinks?|guest post|domain authority|increase your (?:traffic|sales|ranking)|white[- ]label|outsourc|offshore team/i],
  [1, "pitch-it", /senza impegno|prima pagina (?:di|su) google|lead qualificati/i],
];

export function spamSignals(text) {
  const body = String(text || "");
  const hits = [];
  let score = 0;
  for (const [weight, name, re] of RULES) {
    // Pitch rules count every distinct phrase; the others count once.
    const n = name.startsWith("pitch") ? new Set((body.match(new RegExp(re.source, "gi")) || []).map((m) => m.toLowerCase())).size : (re.test(body) ? 1 : 0);
    if (n) { score += weight * n; hits.push(name); }
  }
  return { score, hits };
}

export function looksLikeSpam(text) {
  const { score, hits } = spamSignals(text);
  if (score < SPAM_SCORE) return false;
  // Rule names only, never the message: enough to spot a real client caught by mistake.
  console.info(JSON.stringify({ event: "spam_filtered", score, hits }));
  return true;
}
