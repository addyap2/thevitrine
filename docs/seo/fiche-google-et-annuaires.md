# Fiche Google, avis et annuaires

Prepared and updated 23 Dec 2026. The site's service pages sit at positions 77 to 92 for searches like "création site internet var". Copy alone won't fix that: Google also weighs reviews and how many other places name The Vitrine with the same details. Sections 2 and 4 need your own accounts, so they're for you to do; the texts are ready to paste. Section 3 records what's already been done on the Business Profile.

## 1. Use the same details everywhere

Google compares these across sites, so copy them exactly (they match `src/data/business.ts` and the Business Profile):

```
The Vitrine
44 Rue du Bel Air, 83600 Fréjus
Lundi au vendredi, 9 h – 17 h
https://thevitrine.fr/
```

Add the same phone number your Business Profile shows.

## 2. Ask clients for reviews

This should help most. Review link: https://g.page/r/CZql3Y2XlOKiEBM/review

Clients whose sites are live and credit The Vitrine in their footer: Wall Street (Fréjus), Plan B Concept, Ristorante da Lola, Filton Athletic FC, Filton & District Social Club, Jan Stenborg. Cabinet Thorelle once their site is back online.

Message to send (FR):

> Bonjour [prénom], j'espère que tout va bien avec le site ! Si vous en êtes content, un avis Google nous aiderait beaucoup : c'est ce qui permet à d'autres entreprises de nous trouver. Cela prend une minute : https://g.page/r/CZql3Y2XlOKiEBM/review. Merci beaucoup, Antony

(EN, for the Filton clubs and Jan Stenborg):

> Hi [name], hope the site's working well for you! If you're happy with it, a Google review would help us a lot: it's how other businesses find us. It takes a minute: https://g.page/r/CZql3Y2XlOKiEBM/review. Many thanks, Antony

Reply to each review, and mention the type of site in the reply ("le site du pub à Fréjus"): that wording counts too.

## 3. Business Profile: where it stands (23 Dec 2026)

Done on 23 Dec:
- Logo and cover added; nine photos uploaded (six client sites, Antony, Julien, Jan Stenborg at Kungablod). Old screenshots of clients no longer in the portfolio deleted: SR Bien-être, EM Concept, Auto-école La Tour de Mare, So Good Diner.
- "Site multilingue" added as a service.
- The post scheduled for 14 Jan now names Wall Street (Fréjus) and Plan B Concept (Var and Alpes-Maritimes).
- Service area: 15 places, matching the Var and Alpes-Maritimes page. Sainte-Maxime, Saint-Tropez, Grasse and Antibes were added; Google allows 20.

Keep as it is:
- The description. It already names Fréjus, Saint-Raphaël, the Var and the Alpes-Maritimes, the services and the remote work, without a price.
- Categories: Web Designer (primary) and Internet marketing service.

Still worth doing:
- Reviews (section 2): the profile has none yet.
- Post a short update when a client site goes live, with a screenshot and a link to its case study.
- When you remove a client from the portfolio, delete their screenshot from the profile too.

## 4. Other listings

Create these with the same details as section 1. Each needs its own account, which only you can set up.

| Where | Why |
|---|---|
| Apple Business Connect (Apple Maps) | iPhone users searching in Maps and Siri |
| Bing Places | Can import the Google profile in a few clicks; also feeds other search engines |
| PagesJaunes (free listing) | Still a common source of local citations in France |
| LinkedIn company page | A profile Google trusts; link it from your own LinkedIn |
| Malt | Freelance marketplace, already planned in `business.ts` |

When one is live, send me its URL: it goes into `profiles` in `src/data/business.ts`, so the site's structured data names it (`sameAs`).

## 5. Not worth it

- Paid "SEO directories" or link packages: at best ignored, at worst a penalty.
- Keyword-rich footer links on client sites ("création site internet Fréjus"): Google treats those as a link scheme. The current "Site réalisé par The Vitrine" credits are the right kind.
