# my365.co.il — code fixes package

Everything here is drop-in for the current static site. No framework, no build step.
Back up the live files before uploading.

## 1. Files

| File | What it is |
|---|---|
| `index.html` | Patched homepage (head, schema, images, form, footer) |
| `styles.css` | Original + a "Patch additions" block at the end (all new rules are there) |
| `script.js` | Rewritten lead handling: form posts to `send.php`, no mailto popup, no PII in dataLayer |
| `send.php` | **New.** Server-side form handler: validation, honeypot, rate limit, mail + CSV backup |
| `.htaccess` | **New.** HTTPS + www redirects, security headers, gzip/brotli, caching, 404 |
| `404.html` | **New.** Branded not-found page |
| `privacy.html` | **New.** Privacy policy draft (fill in the `[ ]` fields) |
| `accessibility.html` | **New.** Accessibility statement draft (required by Israeli regulations) |
| `sitemap.xml` | Updated: 3 URLs, fresh `lastmod` |
| `favicon.ico`, `assets/favicon-32.png`, `assets/favicon-192.png`, `assets/apple-touch-icon.png` | **New.** Real icons instead of a cropped JPEG |
| `assets/og-image.jpg` | **New.** 1200×630 share card for WhatsApp/Facebook/LinkedIn |
| `assets/logos/*` | Same 13 logo files, renamed to ASCII (`לוגו.jpg` → `logo.jpg`, etc.) |

## 2. Deploy order

1. Back up `index.html`, `styles.css`, `script.js`, `.htaccess`, and the `assets/logos/` folder.
2. Upload everything, keeping the folder structure (`assets/logos/…`).
3. The old Hebrew-named logo files can stay on the server until you confirm everything renders.
4. Confirm PHP is available on the hosting (most Israeli Apache packages include it):
   open `https://my365.co.il/send.php` — it should redirect to `/` rather than download as text.
   If it downloads or 500s, ask the host to enable PHP 7.4+ for the domain.
5. Test the form on the live site: submit once from a desktop browser with **no** WhatsApp logged in.
   The lead must arrive at `lior@my365.co.il` with a copy in `leads.csv` (see §4).
6. Run the checks in §3.

## 3. Post-deploy checklist

- [ ] `http://my365.co.il` → 301 → `https://my365.co.il`
- [ ] `https://www.my365.co.il` → 301 → `https://my365.co.il`
- [ ] `curl -I https://my365.co.il/styles.css` shows `content-encoding: gzip` and `cache-control`
- [ ] `curl -I https://my365.co.il/` shows `strict-transport-security`
- [ ] `https://my365.co.il/no-such-page` shows the branded 404 with a 404 status
- [ ] Form: empty submit blocked, bad email blocked, unchecked consent blocked, good submit → thank-you page
- [ ] Lead actually landed in the mailbox (check spam folder once, then mark not-spam)
- [ ] Paste the URL into WhatsApp to verify the new share card
- [ ] Google Search Console: resubmit `sitemap.xml`; test the homepage for FAQ + LocalBusiness validity

## 4. Leads backup

`send.php` writes every lead to `../leads.csv` (one level above `public_html`), so a mail
failure never loses a lead. If your host uses a different path, change `$LOG_FILE` at the top
of the file. If the file ends up inside the web root, `.htaccess` already blocks it.

## 5. Before going live — needs your input

- **Address, business hours, ע.מ/ח.פ** — appear as `[ ]` in `privacy.html` and as a `TODO`
  comment in `index.html`. Add them to the footer **and** to the `LocalBusiness` JSON-LD
  (`"address": { "streetAddress": …, "addressLocality": …, "postalCode": … }`) to qualify
  for local results.
- **Legal pages** — both drafts are templates. Have a lawyer skim them; the accessibility
  statement also needs a named accessibility coordinator (רכז/ת נגישות).
- **`og-image.jpg`** — regenerate if the phone number or tagline changes (it is a rendered PNG).

## 6. Revert notes

- The hero headline size is the last block in `styles.css` (`/* 6. Hero H1 */`). Delete that
  block to restore the original 72px / 7-line headline.
- `script.js` no longer opens the `mailto:` copy window and no longer redirects to
  `thank-you.html` after a WhatsApp click. If you want the old redirect back, add it to the
  WhatsApp click handler.

## 7. Still worth doing (content, not code)

Service pages for the individual offerings, photos of real work, named testimonials with
company and role, a "how we work" section, and a support-package comparison.
