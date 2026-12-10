// Business facts used in the "What we do" section and in structured data.
// Empty slots are placeholders: the matching line is left off the page (and
// out of the structured data), and the build log lists what's still missing.

/** Starting price for a site vitrine, in euros (e.g. 900). Left empty on
 *  purpose: price is quoted per project (decided 23 October 2026). */
export const priceFrom: number | null = null;

/** Typical time from first call to launch (e.g. "2 à 3 semaines"). Left empty on
 *  purpose: the timescale is set per project, in the quote. */
export const timescale: { fr: string; en: string; it: string } | null = null;

/** WhatsApp numbers, encoded (see src/protect.ts): decoded only when a visitor taps the button. */
export const whatsapp = {
  antony: "NjI4OTI4OTQ2MzM=",
  julien: "NTg1Nzg4NDc2MzM=",
};

/** The Vitrine on Instagram. */
export const instagram = { handle: "@thevitrine.fr", url: "https://www.instagram.com/thevitrine.fr/" };

/** The Vitrine on Facebook. */
export const facebook = { handle: "thevitrine.fr", url: "https://www.facebook.com/thevitrine.fr/" };

/** The Vitrine's Google Business Profile: the listing, and the link that opens
 *  "write a review" (from the profile's "Ask for reviews"). */
export const google = {
  profile: "https://maps.google.com/?cid=11737106957522019738",
  review: "https://g.page/r/CZql3Y2XlOKiEBM/review",
};

/** Where clients can meet us: the address shown on the Google Business Profile
 *  (not the publisher's registered address in src/data/legal.ts). Name,
 *  address and hours here must match the profile, which Google compares. */
export const address = {
  streetAddress: "44 Rue du Bel Air",
  addressLocality: "Fréjus",
  postalCode: "83600",
  addressRegion: "Provence-Alpes-Côte d'Azur",
  addressCountry: "FR",
};

/** Opening hours, as on the Google Business Profile (set 10 December 2026). */
export const openingHours = { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "17:00" };

/** Towns from the profile's service area, for structured data. */
export const serviceTowns = ["Fréjus", "Saint-Raphaël", "Roquebrune-sur-Argens", "Puget-sur-Argens", "Draguignan", "Toulon", "Cannes", "Nice"];

/** The Vitrine's own public profiles: Google, Instagram, Facebook, and later
 *  LinkedIn, Malt… Used as `sameAs` in structured data. */
export const profiles: string[] = [google.profile, instagram.url, facebook.url];

export function missingBusinessFields(): string[] {
  const missing: string[] = [];
  if (profiles.length === 0) missing.push("profiles");
  return missing;
}
