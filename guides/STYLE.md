# Guide style rules

These rules are for anyone writing a guide in this folder, including the weekly
SEO task. Edit them freely; the task reads this file every week.

## Who we write for
People with a PDF job to do right now: a student shrinking a file to upload, an
office worker merging scans, a freelancer signing a contract. Many are on a
phone. Many care that their documents stay private.

## Voice
- Plain, friendly English. Short sentences. No hype words ("revolutionary",
  "seamless", "ultimate").
- Answer the question in the first two sentences, then explain.
- Say "your file never leaves your device" only for tools that run in the
  browser (`local: true` in `seo.js`). Server tools (Word, Excel, PowerPoint,
  PDF/A, HTML) delete files within 60 seconds; say that instead.

## Accuracy (most important)
- Only describe features that exist. Check the tool in `public/index.html`,
  `public/js/*.js(x)` and `seo.js` before writing about it.
- No invented numbers, studies, quotes or customer stories.
- Don't name competitors or make claims about them.

## Shape of a guide
- File: `guides/<keyword-slug>.md`, lowercase words with dashes.
- Front matter: `title` (60 chars max, includes the main keyword),
  `description` (150–160 chars), `tool` (one slug from `seo.js`), `date`.
- 600–1,200 words. Structure:
  1. Two-sentence answer.
  2. `## Steps` with a numbered list that matches the real tool.
  3. Two to four `##` sections on common problems, tips or "why" questions.
  4. `## Questions` with 3–4 `###` questions people really search for.
- Link to the tool once in the text, plus one or two related tools or guides,
  for example `[Compress PDF](/compress-pdf)`.
- Allowed formatting: `##`/`###`, lists, `> tips`, **bold**, *italic*,
  `code`, and links. No HTML.

## Writing for AI answers (GEO)
ChatGPT, Perplexity, Copilot and Google's AI answers quote pages that answer
clearly. The checker (`npm run check:guides`) prints hints for these.
- The first two sentences must answer the title's question on their own.
- Open each `##` section with one sentence that answers its heading, then explain.
- Use concrete facts from the code (levels, limits, sizes), not vague words.
- Always include `## Questions` with 3–4 `###` questions. They become FAQ data.
- Keep the tool's name and the words "free" and "your file never leaves your
  device" (for local tools) close together, so a quoted sentence carries them.
- Pricing facts (since Dec 2026): standard on-device tools are free with no
  sign-up. Only Pro on-device AI (Bank Statement to Excel, Cross-check
  Documents), server conversions (Word, Excel, PowerPoint, PDF/A, HTML), batches
  of more than 10 files, saved workflows and paid plans need an account (Google, Microsoft or an
  email link); free accounts get 1,000 credits a month. Never write "sign in
  with Google to start".

## Choosing topics
- One clear search intent per guide ("how to sign a PDF on iPhone"), not a
  broad topic ("all about PDFs").
- Never write a second guide for a topic already covered; update the old one
  and set `updated:` instead.
- Prefer long-tail questions where privacy (files never uploaded) or
  verified, secure use is a real advantage.

## Topic backlog
Pick from here first, and remove a line once its guide is merged.
- How to fill out a PDF form that isn't fillable
- How to remove a password from a PDF you own
- How to translate a PDF and keep the formatting
- How to check a contract for risky clauses before signing
- How to turn invoices into an Excel spreadsheet
- How to add Bates numbers to legal documents
- How to compare two versions of a PDF
- How to summarize a long PDF quickly
- How to convert a PDF to PDF/A for archiving
- How to rotate one page in a PDF
- How to combine photos of documents into one PDF on your phone
- How to reduce a PDF's size for an online application form
- How to add a signature and date to a PDF on iPhone
- How to copy text from a scanned PDF
