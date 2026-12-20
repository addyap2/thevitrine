---
name: thevitrine-social-post
description: Make and publish a single branded The Vitrine social post (Instagram carousel or single image, mirrored on The Vitrine Facebook page) — slides in the Vitrine look, a French caption, publishing or scheduling through Meta Business Suite to @thevitrine.fr and the Facebook page, then Antony and Julien added as Instagram collaborators. Use this whenever the user wants a new Vitrine post, carousel, quiz, tip, client showcase or announcement for Instagram or Facebook, asks to "post this", "schedule a post", "make a carousel about X", or wants one more post in the style of "Le test Vitrine", even if they don't name Instagram or Business Suite. Not for video reels (use thevitrine-promo-reel).
---

# The Vitrine social post

One post at a time, made with the same template as the "Le test Vitrine" series and published to Instagram and the Facebook page together. The whole job is: agree the content → render the slides → show them → publish or schedule → add collaborators → confirm it's live or scheduled.

## Accounts and settings

| Thing | Value |
|---|---|
| Instagram | @thevitrine.fr (Professional, Business) |
| Facebook page | The Vitrine (page asset 1409535362245016) |
| Business Suite | portfolio "Antony Addy - Pro", business_id 696365196901865 |
| Composer | `https://business.facebook.com/latest/composer/?asset_id=1409535362245016&business_id=696365196901865` |
| Planner | `https://business.facebook.com/latest/content_calendar?business_id=696365196901865&asset_id=1409535362245016` |
| Instagram collaborators | @antonyaddy and @julien.woob |
| DM keyword | VITRINE → saved reply with shortcut `vitrine` in the Business Suite inbox (sent by hand; no keyword automation exists) |
| Free offer / CTA | Audit express gratuit sur thevitrine.fr → `https://thevitrine.fr/audit-express/` |
| Default time | 18:00 (Europe/Paris) |

## 1. Agree the content

Get the topic (or the user's own text) and the date. Write in French unless told otherwise, in the Vitrine voice: direct, warm, practical, written for small business owners (commerçants, artisans, indépendants).

- No place names anywhere (Fréjus, Saint-Raphaël, Var, Côte d'Azur…): the brand must not read as a local-only agency.
- French typography: narrow no-break space (`\u202f`) before `? ! : ;` and inside « ».
- Caption shape used so far: an emoji + hook line, a short line, one or two lines of substance, an engagement nudge (save / comment / share), `👉 Audit express gratuit sur thevitrine.fr`, then the hashtags.
- Base hashtags: `#thevitrine #siteinternet #webdesign #entrepreneur #commercant #artisan #petiteentreprise #visibilite #marketingdigital` plus 2–3 topical ones.

## 2. Render the slides

The template lives in `marketing/insta-quiz/`:
- `index.html` lays out every slide (1080 × 1350, 4:5) from `content.js`: navy night background, amber halo, Fraunces titles with an amber italic `*accent*`, Inter labels, logo from `public/brand/`, footer pill with thevitrine.fr and @thevitrine.fr.
- `render.mjs` screenshots each `.slide` to `slides/<slug>/<n>.png` with Playwright (from the repo's node_modules). `node render.mjs 3` renders only post 3.
- Fonts come from `marketing/promo-video/fonts/` (not committed). If they're missing, the slides fall back to system fonts and look wrong — stop and tell the user rather than posting.

For a new post, copy the folder to `marketing/<post-slug>/` (or add an entry to a copy of `content.js`) and adapt the slide layouts rather than editing the Christmas series in place. The series' snow and garland were a seasonal extra: drop them outside the holidays. Keep the brand tokens from `src/styles/tokens.css` (night `#081227`, night-2 `#10234d`, lamp `#ffc27d`, lamp-hot `#ffe2b8`, cream `#f6f2ea`, text-lo `#b4c0dc`, line `#22305a`).

Look at every rendered PNG before going further: titles that wrap badly, hyphenated words split across lines, text colliding with the footer pill. Then send the slides and caption to the user and wait for their OK — publishing is outward-facing, so it needs a clear yes for this post.

## 3. Publish or schedule in Business Suite (Chrome)

The user does every Meta sign-in, security check and passkey themselves; if one appears, say so and wait.

1. Open the composer. "Post to" defaults to **The Vitrine and thevitrine.fr** — keep both for a normal post (untick one only if the user wants a single platform).
2. Add the images. The "Add photo/video" button opens a native file picker you can't drive, so first run this in the page, then click the button and upload to the `file-input` that appears (find it with `find "file-input"`):
   ```js
   if(!window.__cap){window.__cap=true;const o=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==='file'){this.style.display='block';if(!this.isConnected)document.body.appendChild(this);return;}return o.apply(this,arguments)};}
   ```
   Upload the PNGs in order (1.png … n.png) in one call and check the preview order.
3. Type the caption in the text box.
4. To schedule: switch on "Set date and time", pick the day in the calendar popup, then click the `hours` and `minutes` spinbuttons and type `18` and `00`. Zoom in to confirm the date and time before clicking.
5. Leave "Share to Facebook story" off. If turning it off asks a question, choose **"Don't share this post"**, never "Stop sharing all posts" (that changes a standing setting).
6. Click Schedule / Publish. After success Meta offers a paid boost: always choose **"Maybe later"** — boosting spends money and needs its own explicit request.
7. A spinner that hangs on "Scheduling your post" usually still succeeded: check the planner before retrying, so the post isn't created twice.

## 4. Add the collaborators on Instagram

Business Suite doesn't add collaborators, so do it on instagram.com:
- Scheduled post: `https://www.instagram.com/scheduled_content/` → open the post → **Add collaborators** → search `julien.woob`, tick it → clear the field, search `antonyaddy`, tick it (not "addyantony") → Done → the field reads "2 people" → Save.
- Already-published post: open it from the profile, ⋯ → Edit, same steps.

Each collaborator must accept the invite in their Instagram app before the post shows on their profile; mention that in the wrap-up.

## 5. Confirm and report

Check the Business Suite planner (scheduled) or Content → Published (live) and make sure the post appears once on each platform. Report: what went out, where, when, collaborators added, nothing boosted. If anything was left undone (an invite not accepted, a security prompt pending), say so plainly.
