/* Server-rendered SEO for each tool URL (/merge-pdf, /chat-with-pdf, …).
   The SPA is one HTML file that builds itself in the browser, which search
   engines index poorly. For every tool URL the server sends that same file
   with its own title, description, canonical URL, FAQ structured data and a
   readable article inside #root. React replaces the article on load, so
   visitors see the app and crawlers see a real page.
   Keep slugs in sync with TOOLS in public/index.html. */

const SITE = 'https://letsconvertpdf.com';

const LOCAL = 'Your file is processed inside your browser and is never uploaded to our servers.';
const SERVER = 'Your file is sent over HTTPS to our converter, processed in an isolated folder and deleted within 60 seconds.';

/** slug → page content. `local` decides which privacy line is shown. */
const PAGES = {
  'chat-with-pdf': {
    title: 'Chat with PDF Free — Private AI That Runs on Your Device',
    h1: 'Chat with your PDF, privately',
    desc: 'Ask questions about any PDF and get answers with page references. The AI runs in your browser, so your document is never uploaded. Free to start.',
    intro: 'Upload a contract, report, paper or manual and ask it anything. Every answer links to the page it came from, so you can check it in one click. Unlike other "chat with PDF" tools, the AI model runs on your own device: your document and your questions never reach anyone\'s server.',
    steps: ['Choose a PDF from your device.', 'Pick Instant mode (works everywhere) or Smart AI (an on-device language model).', 'Ask a question and click any page reference to see the source.'],
    faq: [
      ['Is my document sent to an AI company?', 'No. Smart AI downloads an open model to your browser once and runs it locally with WebGPU. Instant mode needs no model at all. Your text never leaves your device.'],
      ['Does it work with scanned PDFs?', 'Yes. If the PDF has no text layer, we offer to run OCR on your device first, then you can chat with it.'],
      ['What devices support Smart AI?', 'Recent Chrome or Edge on a laptop or desktop with WebGPU. Every other device can use Instant mode, which quotes the exact sentences that answer your question.'],
    ],
    local: true,
  },
  'summarize-pdf': {
    title: 'Summarize PDF Free — AI Summary Without Uploading',
    h1: 'Summarize any PDF in seconds',
    desc: 'Get the key points and action items from a PDF with page references. On-device AI: your file is never uploaded. Free and private.',
    intro: 'Turn a long PDF into a short list of key points, decisions and deadlines. Each point links to its page so you can verify it. The summary is produced on your device, so confidential documents stay confidential.',
    steps: ['Choose a PDF.', 'Read the instant summary, or switch to Smart AI for a written summary.', 'Copy it or download it as a text file.'],
    faq: [
      ['How long can the PDF be?', 'Instant mode handles documents of hundreds of pages. Smart AI reads long documents in sections and then combines them.'],
      ['Is the summary accurate?', 'Instant mode quotes sentences directly from your document. Smart AI writes its own wording and cites pages; always check important facts against the cited page.'],
    ],
    local: true,
  },
  'ocr-pdf': {
    title: 'OCR PDF Free — Make Scanned PDFs Searchable, Privately',
    h1: 'Make scanned PDFs searchable',
    desc: 'Add a searchable, selectable text layer to scanned PDFs. OCR runs in your browser; nothing is uploaded. Free online OCR.',
    intro: 'Scanned contracts, receipts and old documents are just pictures of text. OCR PDF recognises the words and adds an invisible text layer, so you can search, select and copy them, while every page looks exactly the same.',
    steps: ['Choose a scanned PDF.', 'Wait a few seconds per page while your device reads the text.', 'Download the searchable PDF.'],
    faq: [
      ['Which languages are supported?', 'English, Spanish, French, German, Portuguese, Italian, Dutch, Indonesian and Malay, Turkish and Polish. You can combine two languages for mixed documents.'],
      ['Will my PDF look different?', 'No. The text layer is invisible; the original page images are untouched.'],
    ],
    local: true,
  },
  'merge-pdf': {
    title: 'Merge PDF Free — Combine PDFs Without Uploading',
    h1: 'Merge PDF files',
    desc: 'Combine multiple PDFs into one file in the order you choose. Runs in your browser: files are never uploaded. Free to start.',
    intro: 'Put several PDFs together into a single document. Reorder the files before merging; pages keep their original quality.',
    steps: ['Choose two or more PDFs.', 'Use the arrows to put them in the order you want.', 'Merge and download one PDF.'],
    faq: [['Is there a file limit?', 'No fixed limit; it depends on your device\'s memory. Files of several hundred pages merge in seconds.']],
    local: true,
  },
  'split-pdf': {
    title: 'Split PDF Free — Separate PDF Pages Privately',
    h1: 'Split a PDF into pages',
    desc: 'Split a PDF into one file per page, downloaded as a ZIP. Processed in your browser, never uploaded. Free.',
    intro: 'Separate every page of a PDF into its own file. All pages are packaged in a ZIP for one download.',
    steps: ['Choose a PDF.', 'Split it.', 'Download single pages or everything as a ZIP.'],
    faq: [['Do the pages lose quality?', 'No. Pages are copied as they are, without re-rendering.']],
    local: true,
  },
  'organize-pdf': {
    title: 'Organize PDF Pages Free — Reorder and Delete Pages',
    h1: 'Reorder and delete PDF pages',
    desc: 'Rearrange, remove or duplicate PDF pages by typing the order you want. Runs privately in your browser. Free.',
    intro: 'Type the page order you want, leaving out pages to delete, and get a new PDF in that order.',
    steps: ['Choose a PDF.', 'Enter the new page order, for example 3,1,2.', 'Download the reorganised PDF.'],
    faq: [['How do I delete a page?', 'Leave its number out of the order.']],
    local: true,
  },
  'crop-pdf': {
    title: 'Crop PDF Free — Trim PDF Margins Online',
    h1: 'Crop PDF margins',
    desc: 'Trim white margins from every page of a PDF. Processed on your device, never uploaded. Free.',
    intro: 'Remove unwanted margins from all pages at once, useful for reading on phones and e-readers.',
    steps: ['Choose a PDF.', 'Set how much margin to remove.', 'Download the cropped PDF.'],
    faq: [['Is cropped content deleted?', 'It is hidden by the new page box; the PDF keeps the original content underneath.']],
    local: true,
  },
  'rotate-pdf': {
    title: 'Rotate PDF Free — Turn PDF Pages Permanently',
    h1: 'Rotate PDF pages',
    desc: 'Rotate PDF pages by 90, 180 or 270 degrees and save it permanently. Runs in your browser. Free.',
    intro: 'Fix sideways or upside-down scans by rotating pages and saving the result.',
    steps: ['Choose a PDF.', 'Pick the rotation.', 'Download the rotated PDF.'],
    faq: [['Is rotation permanent?', 'Yes, the rotation is saved in the file.']],
    local: true,
  },
  'compress-pdf': {
    title: 'Compress PDF Free — Reduce PDF Size Without Uploading',
    h1: 'Compress a PDF',
    desc: 'Shrink PDF file size by re-compressing images, right in your browser. Text stays sharp. Your file is never uploaded. Free.',
    intro: 'Make a PDF small enough to email or upload. We re-compress the images inside it at the strength you choose, while text, fonts and vector graphics stay exactly as they were.',
    steps: ['Choose a PDF.', 'Pick Light, Recommended or Strong compression.', 'Download the smaller file and see how much you saved.'],
    faq: [
      ['How much smaller will my PDF get?', 'Image-heavy PDFs such as scans and brochures often shrink by 50 to 90 percent. Text-only PDFs are already small and may not change.'],
      ['Will text become blurry?', 'No. Only images are re-compressed; text stays vector and searchable.'],
    ],
    local: true,
  },
  'jpg-to-pdf': {
    title: 'JPG to PDF Free — Convert Images to PDF Privately',
    h1: 'Convert images to PDF',
    desc: 'Turn JPG, PNG, WebP and other images into a single PDF. Converted in your browser, never uploaded. Free.',
    intro: 'Combine photos, scans or screenshots into one PDF, one image per page.',
    steps: ['Choose one or more images.', 'Put them in order.', 'Download the PDF.'],
    faq: [['Which formats work?', 'JPG, PNG, WebP, GIF, BMP and most other formats your browser can display.']],
    local: true,
  },
  'pdf-to-jpg': {
    title: 'PDF to JPG Free — Save PDF Pages as Images',
    h1: 'Convert PDF to JPG',
    desc: 'Save every page of a PDF as a high-quality JPG image. Converted on your device. Free.',
    intro: 'Export each page as a sharp JPG image, ready for slides, chats or social posts.',
    steps: ['Choose a PDF.', 'Convert it.', 'Download single images or a ZIP.'],
    faq: [['What resolution are the images?', 'About 192 DPI, sharp enough for screens and most printing.']],
    local: true,
  },
  'word-to-pdf': {
    title: 'Word to PDF Free — Convert DOCX to PDF',
    h1: 'Convert Word to PDF',
    desc: 'Convert DOCX, DOC, ODT and RTF to PDF with fonts, tables and layout preserved. Files are deleted within 60 seconds. Free.',
    intro: 'Turn a Word document into a PDF that looks the same on every device.',
    steps: ['Choose a Word file.', 'Convert it.', 'Download the PDF.'],
    faq: [['Why does this tool use a server?', 'Word conversion needs a full office suite that can\'t run in a browser yet. Your file is deleted within 60 seconds.']],
    local: false,
  },
  'excel-to-pdf': {
    title: 'Excel to PDF Free — Convert XLSX to PDF',
    h1: 'Convert Excel to PDF',
    desc: 'Convert Excel spreadsheets to PDF, including multi-sheet workbooks. Files are deleted within 60 seconds. Free.',
    intro: 'Share spreadsheets as clean PDFs that anyone can open.',
    steps: ['Choose an Excel file.', 'Convert it.', 'Download the PDF.'],
    faq: [['Are all sheets included?', 'Yes, every sheet becomes pages in the PDF.']],
    local: false,
  },
  'ppt-to-pdf': {
    title: 'PowerPoint to PDF Free — Convert PPTX to PDF',
    h1: 'Convert PowerPoint to PDF',
    desc: 'Convert PPTX and PPT presentations to PDF, one slide per page. Files are deleted within 60 seconds. Free.',
    intro: 'Send presentations as PDFs that open anywhere and can\'t be accidentally edited.',
    steps: ['Choose a presentation.', 'Convert it.', 'Download the PDF.'],
    faq: [['Are animations kept?', 'PDFs are static, so each slide is saved in its final state.']],
    local: false,
  },
  'pdf-to-word': {
    title: 'PDF to Word Free — Convert PDF to Editable DOCX',
    h1: 'Convert PDF to Word',
    desc: 'Turn a PDF into an editable Word document with paragraphs and tables rebuilt. Files are deleted within 60 seconds. Free.',
    intro: 'Edit the text of a PDF in Word. We rebuild real paragraphs and tables instead of floating text boxes.',
    steps: ['Choose a PDF.', 'Convert it.', 'Download the DOCX.'],
    faq: [['Does it work on scanned PDFs?', 'Run OCR PDF first so the text can be recognised.']],
    local: false,
  },
  'pdf-to-excel': {
    title: 'PDF to Excel Free — Extract Tables to XLSX',
    h1: 'Convert PDF to Excel',
    desc: 'Extract tables from a PDF into an editable Excel spreadsheet. Files are deleted within 60 seconds. Free.',
    intro: 'Pull tables out of statements, invoices and reports into rows and columns you can work with.',
    steps: ['Choose a PDF.', 'Convert it.', 'Download the XLSX.'],
    faq: [['What if my PDF has no tables?', 'The text of each page is placed in its own sheet instead.']],
    local: false,
  },
  'pdf-to-ppt': {
    title: 'PDF to PPT Free — Convert PDF to PowerPoint (PPTX)',
    h1: 'Convert PDF to PowerPoint (PPT)',
    desc: 'Convert PDF to PPT online: each page becomes an editable PowerPoint slide. Free, no watermark, files deleted within 60 seconds.',
    intro: 'Reuse PDF pages in a presentation, one page per slide.',
    steps: ['Choose a PDF.', 'Convert it.', 'Download the PPTX.'],
    faq: [['Can I edit the slides?', 'Yes, text and images are placed on editable slides.'], ['Is the file PPT or PPTX?', 'You get a .pptx file, which opens in PowerPoint, Google Slides and Keynote. PowerPoint can save it as an older .ppt if you need one.']],
    local: false,
  },
  'watermark-pdf': {
    title: 'Watermark PDF Free — Add Text Watermarks Privately',
    h1: 'Add a watermark to a PDF',
    desc: 'Stamp CONFIDENTIAL, DRAFT or any text across every PDF page. Runs in your browser, never uploaded. Free.',
    intro: 'Mark documents as confidential or draft with a diagonal text watermark in the size, colour and opacity you choose.',
    steps: ['Choose a PDF.', 'Type the watermark text and style it.', 'Download the watermarked PDF.'],
    faq: [['Why watermark privately?', 'Documents you watermark are usually sensitive. Here they never leave your device.']],
    local: true,
  },
  'sign-pdf': {
    title: 'Sign PDF Free — Add Your Signature Anywhere, Privately',
    h1: 'Sign a PDF',
    desc: 'Draw, type or upload your signature and drag it anywhere on any page. Add the date. Your document is never uploaded. Free.',
    intro: 'Sign contracts and forms without printing. Draw your signature, type it in a handwriting font, or upload a photo of it, then drag it exactly where it belongs.',
    steps: ['Choose a PDF.', 'Create your signature and drag it into place.', 'Download the signed PDF.'],
    faq: [
      ['Is my signature stored?', 'Only if you tick "Remember my signature", and then only in your own browser.'],
      ['Is this a legally binding e-signature?', 'It is a visual signature, accepted for many everyday documents. Some contracts require a certified digital signature.'],
    ],
    local: true,
  },
  'protect-pdf': {
    title: 'Protect PDF Free — Password Protect a PDF (AES-256)',
    h1: 'Password-protect a PDF',
    desc: 'Encrypt a PDF with AES-256 so it needs a password to open. Encrypted on your device; we never see the file or password. Free.',
    intro: 'Lock a PDF before you share it. Encryption happens in your browser, so neither your document nor your password ever reaches us.',
    steps: ['Choose a PDF.', 'Enter a strong password twice.', 'Download the encrypted PDF.'],
    faq: [['What if I forget the password?', 'There is no way to recover it, because we never see it. Keep it somewhere safe.']],
    local: true,
  },
  'unlock-pdf': {
    title: 'Unlock PDF Free — Remove a PDF Password',
    h1: 'Remove a PDF password',
    desc: 'Remove the password from a PDF you own. Decrypted in your browser, never uploaded. Free.',
    intro: 'Remove the open password or editing restrictions from your own PDFs so you don\'t have to type it every time.',
    steps: ['Choose a protected PDF.', 'Enter its password.', 'Download the unlocked PDF.'],
    faq: [['Can you crack a password I don\'t know?', 'No. You need the password; only unlock files you are allowed to.']],
    local: true,
  },
  'repair-pdf': {
    title: 'Repair PDF Free — Fix Damaged or Corrupt PDFs',
    h1: 'Repair a damaged PDF',
    desc: 'Recover corrupt PDFs that won\'t open. Repaired in your browser, never uploaded. Free.',
    intro: 'Rebuild broken PDF structure so the file opens again. If a file is badly damaged, we recreate every page that can still be read.',
    steps: ['Choose a damaged PDF.', 'Repair it.', 'Preview and download the result.'],
    faq: [['Will every file be recovered?', 'Most files with broken structure are. Files with missing data can only be partly recovered.']],
    local: true,
  },
  'edit-pdf': {
    title: 'Edit PDF Free — Add Text, White-out and Images Privately',
    h1: 'Edit a PDF',
    desc: 'Add text, white-out, highlights, boxes and images anywhere on any page. Edited in your browser, never uploaded. Free.',
    intro: 'Click to add text, cover mistakes with white-out, highlight key lines, draw boxes or place a logo, on any page. Drag and resize everything until it sits right.',
    steps: ['Choose a PDF.', 'Add text, white-out, highlights, boxes or images and drag them into place.', 'Download the edited PDF.'],
    faq: [['Can I change existing text?', 'Cover it with white-out and type the new text on top. True in-place text editing is on our roadmap.']],
    local: true,
  },
  'fill-pdf-form': {
    title: 'Fill PDF Form Free — Autofill Forms Privately',
    h1: 'Fill in PDF forms in one click',
    desc: 'Fill any fillable PDF form and autofill your name, email and address from a profile stored only on your device. Free, never uploaded.',
    intro: 'Stop typing the same details into every form. Save your profile once in this browser, and we match it to fields like "First Name", "applicant_email" or "Postcode" automatically.',
    steps: ['Choose a fillable PDF form.', 'Click Autofill, then check and complete the remaining fields.', 'Download the filled form, optionally locked so answers can\'t change.'],
    faq: [
      ['Where is my profile stored?', 'Only in your own browser. It is never sent to us.'],
      ['What if my PDF has no fields?', 'Use Edit PDF to type directly onto the page.'],
    ],
    local: true,
  },
  'redact-pdf': {
    title: 'Redact PDF Free — Permanently Remove Sensitive Data',
    h1: 'Redact a PDF, properly',
    desc: 'Automatically find and permanently black out emails, phone, card, IBAN and ID numbers. Redaction happens on your device. Free.',
    intro: 'Smart Redact scans your document for personal and financial details, lets you choose what to hide, and removes it for good. Many tools only draw a black box over text that can still be copied; we rebuild the affected pages so the text is gone.',
    steps: ['Choose a PDF.', 'Review what was found and add any names or words of your own.', 'Download the redacted PDF.'],
    faq: [
      ['Is the redacted text really gone?', 'Yes. Pages with redactions are rebuilt as images with the areas blacked out. The whole file is then copied into a clean PDF without metadata, attachments or scripts, and read back to check that nothing you redacted can still be found.'],
      ['Can it find names and addresses?', 'Yes, if you turn on the on-device AI option. It suggests names, addresses and organisations, and you review the list before anything is removed.'],
      ['Why does this matter for privacy?', 'You are redacting because the document is sensitive. Here it never leaves your device.'],
    ],
    local: true,
  },
  'translate-pdf': {
    title: 'Translate PDF Free — Keep the Layout, Private and On-Device',
    h1: 'Translate a PDF and keep its layout',
    desc: 'Translate PDFs into 22 languages including Spanish, Arabic, Urdu, Hindi and Chinese. The layout stays put and the file never leaves your device. Free.',
    intro: 'Most PDF translators upload your document to a server. This one translates in your browser, then writes each translated paragraph back into the same place on the page, so tables, images and headings stay where they were. Compare the original and the translation side by side before you download.',
    steps: ['Choose a PDF.', 'Pick the language to translate into.', 'Check the side-by-side view, then download the translated PDF or just the text.'],
    faq: [
      ['Which languages are supported?', 'English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Turkish, Swedish, Indonesian, Vietnamese, Russian, Ukrainian, Arabic, Urdu, Persian, Hindi, Bengali, Chinese, Japanese and Korean.'],
      ['Is my document uploaded?', 'No. Translation uses the translator built into your browser, or our on-device AI, so the text stays on your device.'],
      ['Can I translate a scanned PDF?', 'Yes. We recognise the text with on-device OCR first, then translate it.'],
    ],
    local: true,
  },
  'review-contract': {
    title: 'Review a Contract Free — Find Risky Clauses Before You Sign',
    h1: 'Review a contract before you sign',
    desc: 'Flags auto-renewal, unlimited liability, non-competes, penalties, blanks left to fill and unsigned pages, with page references. Checked on your device. Free.',
    intro: 'Get a quick checklist of what to look at in a contract, lease or NDA: risky clauses, missing basics like governing law or termination, blanks nobody filled in, and signature lines that still look empty. Each finding links to the page it came from. With Smart AI, get a plain-English explanation too.',
    steps: ['Choose the contract PDF.', 'Read the flagged clauses and key terms, each with its page.', 'Download the report to share or keep.'],
    faq: [
      ['Is this legal advice?', 'No. It is a checklist to help you spot things worth asking about. For important agreements, talk to a lawyer.'],
      ['Is my contract uploaded?', 'No. The review runs entirely in your browser.'],
    ],
    local: true,
  },
  'bates-numbering': {
    title: 'Bates Numbering for PDF — Number a Production Set Free',
    h1: 'Bates-number a whole production set',
    desc: 'Add Bates numbers across many PDFs in order, name each file by its Bates range and get an index (CSV). Runs on your device.',
    intro: 'Add the files in production order, set the prefix, start number and digits, and every page gets a number that runs on from file to file. Each output can be named by its range (ACME000001-ACME000012.pdf), and an index lists first and last numbers for your cover letter. Nothing is uploaded.',
    steps: ['Choose the PDFs in production order.', 'Set the prefix, start number and position.', 'Download the numbered files and the index.'],
    faq: [['Does numbering continue across files?', 'Yes. The second file starts where the first one ended.'], ['Can I continue a set later?', 'Yes. The result tells you the next number; enter it as the start number next time.']],
    local: true,
  },
  'digital-signature-pdf': {
    title: 'Digitally Sign a PDF with Your Certificate (PAdES) — On Your Device',
    h1: 'Sign a PDF with your digital certificate',
    desc: 'Add a certificate-based PAdES digital signature to a PDF with your .p12 or .pfx file. The certificate and the document stay on your device.',
    intro: 'A digital signature is different from a drawn signature: it proves who signed and that nothing changed afterwards, and Adobe Acrobat and other readers can check it. Choose your certificate, enter its password, and sign. The private key never leaves your browser. No certificate yet? You can create a self-signed one for internal use.',
    steps: ['Choose a PDF.', 'Choose your .p12 or .pfx certificate and enter its password.', 'Download the signed PDF.'],
    faq: [['Is my certificate uploaded?', 'No. The certificate, its password and the PDF are used only in your browser tab.'], ['Will Adobe show it as trusted?', 'Adobe shows a certificate as trusted when it comes from a certificate authority it knows. A self-signed certificate proves the file is unchanged but shows the identity as not verified.'], ['Does it add a timestamp?', 'Not yet. The signing time comes from your computer.']],
    local: true,
  },
  'verify-pdf-signature': {
    title: 'Verify a PDF Digital Signature — Free, On Your Device',
    h1: 'Check a PDF\'s digital signature',
    desc: 'See who signed a PDF, which certificate they used, and whether the document changed after signing. Checked in your browser.',
    intro: 'Open a signed PDF to see each digital signature: the signer, the certificate issuer and validity dates, the signing time, and whether the signed content still matches. It also tells you when something was added after a signature.',
    steps: ['Choose a signed PDF.', 'Read the result for each signature.'],
    faq: [['Does it check trust lists?', 'No. It confirms the file is unchanged and who holds the certificate. Use Adobe Acrobat to check the certificate against trust lists and revocation.'], ['Can it check a drawn signature?', 'No. Only certificate-based digital signatures can be checked.']],
    local: true,
  },
  'clean-up-scanned-pdf': {
    title: 'Clean Up Scanned PDF — Deskew, Whiten, Remove Dark Edges',
    h1: 'Clean up a scanned PDF',
    desc: 'Straighten tilted scanned pages, lift grey or yellow backgrounds to white and remove dark scanner edges. Runs on your device.',
    intro: 'Phone and office scans often come out tilted, grey and with black edges. This tool detects the tilt of each page and straightens it, whitens the background while keeping the text dark, and clears dark borders. Run OCR PDF afterwards to make the text searchable.',
    steps: ['Choose a scanned PDF.', 'Pick what to fix.', 'Download the cleaned PDF.'],
    faq: [['How much tilt can it fix?', 'Up to about 6 degrees either way, which covers most scans.'], ['Will the text still be searchable?', 'The cleaned pages are images. Run OCR PDF on the result to add a searchable text layer.']],
    local: true,
  },
  'edit-pdf-bookmarks': {
    title: 'Edit PDF Bookmarks Free — Add, Nest or Build from Headings',
    h1: 'Edit the bookmarks in a PDF',
    desc: 'Add, rename, reorder and nest PDF bookmarks, or build them automatically from headings. Runs on your device.',
    intro: 'Bookmarks are the clickable outline in the side panel of a PDF reader. Edit the existing ones, add new ones that jump to any page, nest them in up to four levels, or let the tool build them from the document\'s headings.',
    steps: ['Choose a PDF.', 'Edit, add or build bookmarks from headings.', 'Download the PDF.'],
    faq: [['Will the PDF open with the bookmarks showing?', 'Yes. The file is set to open with the bookmarks panel visible.']],
    local: true,
  },
  'read-pdf-aloud': {
    title: 'Read PDF Aloud — Free Text to Speech on Your Device',
    h1: 'Listen to a PDF',
    desc: 'Have any PDF read aloud with the voices built into your device. Pick a voice and speed, and follow along sentence by sentence.',
    intro: 'Open a PDF and press play. The text is read page by page with the current sentence highlighted. Voices marked "online" send text to their maker; every other voice runs on your device. In Strict Offline Mode only on-device voices are offered.',
    steps: ['Choose a PDF.', 'Pick a voice and speed.', 'Press Read aloud.'],
    faq: [['Is the text sent anywhere?', 'Not with on-device voices. Voices marked "online" are provided by your browser maker and send the text to them.']],
    local: true,
  },
  'bank-statement-to-excel': {
    title: 'Bank Statement to Excel with Reconciliation — On Your Device',
    h1: 'Convert bank statements to Excel and check the balances',
    desc: 'Turn PDF bank statements into Excel rows (date, description, debit, credit, balance) and check that opening plus credits minus debits equals the closing balance. Runs on your device.',
    intro: 'Bank statements are some of the most sensitive files you have. This tool reads them in your browser, rebuilds the transaction table across every page, and reconciles it: each row\'s running balance must follow from the row before, and the totals must reach the closing balance. Rows that do not add up are highlighted so you can check them before the data goes into your books.',
    steps: ['Sign in and choose one or more statement PDFs.', 'Check the reconciliation result and any highlighted rows.', 'Download the Excel file.'],
    faq: [
      ['Is my bank statement uploaded?', 'No. It is read and reconciled in your browser. Your account is only used for credits.'],
      ['Which banks does it support?', 'Any statement with a table that has a date column and debit, credit, amount or balance columns. Scanned statements are read with on-device text recognition first.'],
      ['What does reconciled mean here?', 'Opening balance plus credits minus debits equals the closing balance, and every running balance follows from the row before.'],
    ],
    local: true,
  },
  'cross-check-documents': {
    title: 'Cross-check Invoices, POs and Delivery Notes — Three-Way Match',
    h1: 'Cross-check a PO, invoice and delivery note',
    desc: 'Three-way match on your device: compare totals, tax, quantities and unit prices across purchase orders, invoices and delivery notes, and check each file\'s arithmetic.',
    intro: 'Drop a purchase order, the supplier\'s invoice and the delivery note. The tool reads each one on your device, matches the line items, checks that quantities and prices agree and that every total adds up, then lists what matches and what does not, with links to the page. Download the findings as an Excel report for your approval file.',
    steps: ['Sign in and choose two or more PDFs.', 'Review the mismatches and open the linked pages.', 'Download the Excel report.'],
    faq: [
      ['Are my documents uploaded?', 'No. Reading, matching and the report all happen in your browser. Your account is only used for credits.'],
      ['Why does it need an account?', 'Cross-check is a Pro tool. It still runs on your device, but it uses credits, so it needs a free account.'],
      ['What if a document is a scan?', 'Scans are read with on-device text recognition first. Check the page links, because recognition can misread numbers.'],
    ],
    local: true,
  },
  'pdf-data-to-excel': {
    title: 'Invoices and Receipts to Excel Free — Private PDF Extraction',
    h1: 'Pull invoice and receipt data into Excel',
    desc: 'Extract tables, invoice numbers, dates and totals from many PDFs into one clean Excel file. Works on scans too. Processed on your device. Free.',
    intro: 'Drop a batch of invoices, receipts or statements and get one spreadsheet: a summary row per document (vendor, invoice number, dates, tax and total), every table on its own sheet, and all "Label: value" fields. Your financial documents never leave your device.',
    steps: ['Choose one or more PDFs.', 'Check the preview of what was found.', 'Download the Excel file.'],
    faq: [
      ['Does it work with scanned receipts?', 'Yes. Scans are read with on-device OCR first.'],
      ['How is this different from PDF to Excel?', 'PDF to Excel converts a whole document. This tool picks out the data you need, like totals and line items, across many files at once.'],
    ],
    local: true,
  },
  'compare-pdf': {
    title: 'Compare PDF Free — See Changes Between Two Versions',
    h1: 'Compare two PDFs',
    desc: 'Spot every added and removed word, and see visual changes highlighted page by page. Compared on your device. Free.',
    intro: 'Check what changed between two versions of a contract, policy or design. See text changes word by word, or switch to visual mode to spot moved images and layout changes.',
    steps: ['Choose the old and new versions.', 'Review text changes, or switch to visual changes.', 'Swap the order any time.'],
    faq: [['Does it work with scans?', 'Visual mode works with any PDF. For text changes on scans, run OCR PDF on both first.']],
    local: true,
  },
  'add-page-numbers': {
    title: 'Add Page Numbers to PDF Free — Including Bates Numbering',
    h1: 'Add page numbers or Bates numbers',
    desc: 'Number every page, or stamp Bates numbers with your own prefix across many files. Processed on your device. Free.',
    intro: 'Add "Page 1 of 9" style numbers in any corner, skip the cover page, or apply legal Bates numbering that carries on across a whole batch of files.',
    steps: ['Choose one or more PDFs.', 'Pick the style and position.', 'Download the numbered files.'],
    faq: [['What is Bates numbering?', 'A unique, sequential number with a prefix (like ACME000123) stamped on every page of a document set, common in legal work.']],
    local: true,
  },
  'flatten-pdf': {
    title: 'Flatten PDF Free — Lock Form Fields',
    h1: 'Flatten a PDF',
    desc: 'Turn form fields and answers into regular page content so they print correctly and can\'t be edited. Free, on your device.',
    intro: 'Flattening locks filled-in form answers into the page. Use it before sending a completed form, or when fields don\'t print.',
    steps: ['Choose a PDF.', 'Flatten it.', 'Download the result.'],
    faq: [['Can I undo flattening?', 'No, keep your original if you may need to edit the answers later.']],
    local: true,
  },
  'pdf-to-png': {
    title: 'PDF to PNG Free — Lossless Page Images',
    h1: 'Convert PDF to PNG',
    desc: 'Save every PDF page as a sharp, lossless PNG image. Converted on your device. Free.',
    intro: 'PNG keeps text and lines crisp with no compression artefacts, ideal for slides, documentation and editing.',
    steps: ['Choose a PDF.', 'Convert it.', 'Download single images or a ZIP.'],
    faq: [['PNG or JPG?', 'PNG for text, diagrams and screenshots; JPG for photos and smaller files.']],
    local: true,
  },
  'pdf-to-pdfa': {
    title: 'PDF to PDF/A Free — Convert for Long-Term Archiving',
    h1: 'Convert PDF to PDF/A',
    desc: 'Convert a PDF to PDF/A-2b with embedded fonts and an sRGB colour profile, as required by many courts and archives. Files are deleted within 60 seconds. Free.',
    intro: 'PDF/A is the ISO standard for documents that must open exactly the same way decades from now. Many courts, governments and archives require it.',
    steps: ['Choose a PDF.', 'Convert it.', 'Download the PDF/A file.'],
    faq: [['Why does this use a server?', 'PDF/A conversion needs Ghostscript\'s full rendering engine. Your file is deleted within 60 seconds.']],
    local: false,
  },
  'html-to-pdf': {
    title: 'HTML to PDF Free — Convert Web Pages to PDF',
    h1: 'Convert HTML to PDF',
    desc: 'Turn saved web pages and HTML files into PDFs. Files are deleted within 60 seconds. Free.',
    intro: 'Convert an HTML file, such as a saved web page, email or report export, into a PDF you can share and print.',
    steps: ['Choose an .html file.', 'Convert it.', 'Download the PDF.'],
    faq: [['Can I paste a web address?', 'Not yet. Save the page as HTML in your browser (Ctrl+S) and convert the file.']],
    local: false,
  },
  'pdf-workflows': {
    title: 'PDF Workflows — Automate Compress, Redact and Protect',
    h1: 'Automate your PDF routine',
    desc: 'Chain PDF tools into one-click workflows and run them on many files at once, all on your device. Free.',
    intro: 'Build a workflow such as "redact, watermark, then password-protect", save it, and run it on a whole batch of files in one go. Every step runs in your browser.',
    steps: ['Choose your PDFs.', 'Pick a template or build your own list of steps.', 'Run it and download the results.'],
    faq: [
      ['Which steps can I use?', 'Compress, rotate, watermark, page numbers or Bates, flatten, OCR, scan cleanup, smart redact, remove metadata, sanitize, repair, crop, password-protect and more. A workflow can also end in one Excel workbook.'],
      ['Are there ready-made workflows?', 'Yes. Client Audit Pack, KYC Scan Cleanup, Legal Discovery Pack, Finance Batch and Safe External Share are ready to run, or build your own.'],
      ['Are my saved workflows private?', 'Yes. Your account keeps only the list of steps, never your files or passwords. Running a saved workflow uses credits; templates are free.'],
    ],
    local: true,
  },
  "extract-pdf-pages": {
    title: "Extract PDF Pages Free — Save Selected Pages, No Upload",
    h1: "Extract pages from a PDF",
    desc: "Pick the pages you need and save them as a new PDF. Runs in your browser, so your file is never uploaded. Free to start.",
    intro: "Need only a few pages from a long report, contract or textbook? Type the pages or ranges you want and get a new PDF with just those pages, in the order you choose.",
    steps: ["Choose a PDF.", "Type the pages to keep, for example 1-3, 5, 8-.", "Download your new PDF."],
    faq: [["Can I change the page order?", "Yes. Pages come out in the order you type them, so 5, 1-3 puts page 5 first."], ["Is the quality reduced?", "No. Pages are copied exactly as they are, including text, links and images."]],
    local: true,
  },
  "delete-pdf-pages": {
    title: "Delete PDF Pages Free — Remove Pages Without Uploading",
    h1: "Delete pages from a PDF",
    desc: "Remove unwanted pages from a PDF in seconds. Works in your browser with no upload.",
    intro: "Remove cover sheets, blank pages, ads or anything else you don't need. Everything else stays exactly as it was.",
    steps: ["Choose a PDF.", "Type the pages to delete, for example 2, 4-6.", "Download the shorter PDF."],
    faq: [["Can I undo it?", "Your original file is never changed. You download a new copy without those pages."]],
    local: true,
  },
  "remove-blank-pages": {
    title: "Remove Blank Pages from PDF Free — Automatic, Private",
    h1: "Remove blank pages from a PDF",
    desc: "Automatically find and delete empty pages from scanned PDFs. Runs on your device; nothing is uploaded. Free to start.",
    intro: "Scanners often add empty backs of single-sided pages. This tool looks at every page on your device and removes the ones with no visible content.",
    steps: ["Choose a PDF.", "We check each page for content.", "Download the PDF without blank pages."],
    faq: [["What counts as blank?", "A page where almost nothing is printed. Pages with a faint mark, a page number or a few words are kept."], ["Can I run it on many files?", "Yes. Add several PDFs and each is cleaned the same way."]],
    local: true,
  },
  "add-blank-page-to-pdf": {
    title: "Add Blank Page to PDF Free — Insert Empty Pages",
    h1: "Add blank pages to a PDF",
    desc: "Insert one or more empty pages anywhere in a PDF. Free, private and runs in your browser.",
    intro: "Add space for notes, make page counts even for double-sided printing, or separate sections with an empty page.",
    steps: ["Choose a PDF.", "Choose where to insert and how many pages.", "Download your PDF."],
    faq: [["What size are the blank pages?", "The same size as the page right before them."]],
    local: true,
  },
  "reverse-pdf": {
    title: "Reverse PDF Page Order Free — Online, No Upload",
    h1: "Reverse the page order of a PDF",
    desc: "Flip a PDF so the last page comes first. Ideal for back-to-front scans. Free to start and private.",
    intro: "Scanned a stack upside down or back to front? Reverse it in one click without re-scanning.",
    steps: ["Choose a PDF.", "Click Reverse Pages.", "Download the reversed PDF."],
    local: true,
  },
  "n-up-pdf": {
    title: "N-up PDF Free — Print 2, 4, 6 or 9 Pages per Sheet",
    h1: "Put several pages on one sheet",
    desc: "Combine 2, 4, 6 or 9 PDF pages onto each sheet to save paper when printing handouts and slides. Free and private.",
    intro: "Print lecture slides, handouts and drafts on fewer sheets. Pages are scaled to fit and arranged in reading order.",
    steps: ["Choose a PDF.", "Pick how many pages per sheet.", "Download and print."],
    faq: [["Is the text still sharp?", "Yes. Pages are placed as vectors, not images, so text stays crisp at any zoom."]],
    local: true,
  },
  "pdf-booklet": {
    title: "Make a PDF Booklet Free — Print, Fold and Staple",
    h1: "Make a booklet from a PDF",
    desc: "Rearrange PDF pages into booklet order so you can print double-sided, fold and staple. Free, runs in your browser.",
    intro: "Turn any PDF into a printable booklet for zines, programmes, menus and manuals. We handle the tricky page order for you.",
    steps: ["Choose a PDF.", "Click Make Booklet.", "Print double-sided, flipping on the short edge, then fold."],
    faq: [["What if my page count isn't a multiple of four?", "Blank pages are added at the end so the booklet folds correctly."]],
    local: true,
  },
  "alternate-mix-pdf": {
    title: "Alternate and Mix PDF Pages Free — Combine Duplex Scans",
    h1: "Alternate and mix PDF pages",
    desc: "Interleave pages from two PDFs: front sides and back sides of a scan become one document. Free, private, no upload.",
    intro: "Scanned all the fronts, then all the backs? Mix them back into the right order, with an option to reverse the backs.",
    steps: ["Choose two PDFs.", "Tick \"reverse the second file\" if the backs were scanned last to first.", "Download the combined PDF."],
    faq: [["Can I mix more than two files?", "Yes. Pages are taken one from each file in turn."]],
    local: true,
  },
  "add-header-footer-to-pdf": {
    title: "Add Header and Footer to PDF Free — Page X of Y, Dates",
    h1: "Add a header and footer to a PDF",
    desc: "Add text, dates, file names and \"Page 1 of 10\" to the top or bottom of every PDF page. Free and runs in your browser.",
    intro: "Put a company name, confidentiality notice, date or page count on every page, aligned left, centre or right.",
    steps: ["Choose a PDF.", "Type the header or footer text. Use {page}, {total}, {date} or {file}.", "Download your PDF."],
    local: true,
  },
  "remove-pdf-annotations": {
    title: "Remove PDF Annotations Free — Delete Comments and Highlights",
    h1: "Remove comments and highlights from a PDF",
    desc: "Strip comments, highlights, sticky notes and markups from a PDF while keeping form fields. Free and private.",
    intro: "Send a clean copy without your review notes. Comments, highlights, drawings and stamps are removed; the page content stays.",
    steps: ["Choose a PDF.", "Click Remove Annotations.", "Download the clean PDF."],
    local: true,
  },
  "pdf-to-text": {
    title: "PDF to Text Free — Convert PDF to TXT Without Uploading",
    h1: "Convert PDF to text",
    desc: "Extract all the text from a PDF into a plain .txt file. Runs on your device. Free to start.",
    intro: "Get the words out of any PDF for editing, searching, or pasting somewhere else. Each page is labelled so you can find your place.",
    steps: ["Choose a PDF.", "Click PDF to Text.", "Download the .txt file."],
    faq: [["Does it work on scans?", "Scans are images of text. Run OCR PDF first, then convert to text."]],
    local: true,
  },
  "pdf-to-markdown": {
    title: "PDF to Markdown Free — Convert PDF to MD for Notes and AI",
    h1: "Convert PDF to Markdown",
    desc: "Turn a PDF into clean Markdown with headings, lists and paragraphs. Works in your browser; nothing is uploaded.",
    intro: "Bring PDFs into Obsidian, Notion, GitHub, docs sites or AI tools. We rebuild headings from font sizes and keep bullet and numbered lists.",
    steps: ["Choose a PDF.", "Click PDF to Markdown.", "Download the .md file."],
    faq: [["Are tables kept?", "Table text is kept as paragraphs. Use Invoices to Excel for tables."]],
    local: true,
  },
  "extract-images-from-pdf": {
    title: "Extract Images from PDF Free — Save Every Picture as PNG",
    h1: "Extract images from a PDF",
    desc: "Save every photo and picture embedded in a PDF at its original resolution. Free, private, runs in your browser.",
    intro: "Get the original pictures out of brochures, reports and catalogues without screenshots or quality loss.",
    steps: ["Choose a PDF.", "We find every embedded image.", "Download them one by one or as a ZIP."],
    faq: [["How is this different from PDF to JPG?", "PDF to JPG saves whole pages. This saves only the pictures inside them."]],
    local: true,
  },
  "pdf-to-webp": {
    title: "PDF to WebP Free — Convert PDF Pages to WebP Images",
    h1: "Convert PDF to WebP",
    desc: "Save each PDF page as a WebP image: smaller than JPG and PNG at the same quality. Free and private.",
    intro: "WebP images load fast on websites and in apps. Pick the quality and download every page.",
    steps: ["Choose a PDF.", "Pick a quality.", "Download the images."],
    local: true,
  },
  "png-to-pdf": {
    title: "PNG to PDF Free — Convert PNG Images to PDF, No Upload",
    h1: "Convert PNG to PDF",
    desc: "Combine one or more PNG images into a single PDF. Runs in your browser, so your images are never uploaded. Free to start.",
    intro: "Turn screenshots, scans and graphics into one PDF that is easy to share and print. Reorder the images before converting.",
    steps: ["Choose your PNG images.", "Put them in order.", "Download your PDF."],
    local: true,
  },
  "webp-to-pdf": {
    title: "WebP to PDF Free — Convert WebP Images to PDF",
    h1: "Convert WebP to PDF",
    desc: "Convert WebP images to PDF in your browser. Combine several into one file. Free to start and private.",
    intro: "Saved images from the web as WebP? Turn them into a PDF anyone can open.",
    steps: ["Choose your WebP images.", "Put them in order.", "Download your PDF."],
    local: true,
  },
  "svg-to-pdf": {
    title: "SVG to PDF Free — Convert SVG Logos and Drawings to PDF",
    h1: "Convert SVG to PDF",
    desc: "Convert SVG files to PDF at high resolution, right in your browser. Free and private.",
    intro: "Turn logos, icons, diagrams and drawings into PDFs for printing or sharing. Each SVG becomes one page at its own size.",
    steps: ["Choose one or more SVG files.", "Click SVG to PDF.", "Download your PDF."],
    local: true,
  },
  "text-to-pdf": {
    title: "Text to PDF Free — Convert TXT Files to PDF",
    h1: "Convert text to PDF",
    desc: "Turn .txt, log, CSV and code files into tidy, paginated PDFs. Runs in your browser. Free to start.",
    intro: "Long text files are hard to share and print. Get clean A4 pages with word wrap; code and logs use a fixed-width font.",
    steps: ["Choose a text file.", "Click Text to PDF.", "Download your PDF."],
    faq: [["Which languages work?", "Latin-alphabet text today. Other scripts are shown as \"?\" for now."]],
    local: true,
  },
  "markdown-to-pdf": {
    title: "Markdown to PDF Free — Convert MD to PDF Online",
    h1: "Convert Markdown to PDF",
    desc: "Convert Markdown files to PDF with headings, lists, quotes and code blocks. Free, private, in your browser.",
    intro: "Share README files, notes and docs as PDFs without installing anything.",
    steps: ["Choose a .md file.", "Click Markdown to PDF.", "Download your PDF."],
    local: true,
  },
  "pdf-to-grayscale": {
    title: "PDF to Grayscale Free — Convert PDF to Black and White",
    h1: "Convert a PDF to greyscale",
    desc: "Turn colour PDF pages into black and white for cheaper printing. Runs on your device. Free, no upload.",
    intro: "Save colour ink and meet print-shop or court filing rules by converting every page to shades of grey.",
    steps: ["Choose a PDF.", "Click PDF to Greyscale.", "Download the greyscale PDF."],
    faq: [["Can I still select the text?", "Pages become images. Run OCR PDF afterwards to make them searchable again."]],
    local: true,
  },
  "resize-pdf": {
    title: "Resize PDF Pages Free — Change PDF to A4, Letter or Legal",
    h1: "Resize PDF pages",
    desc: "Fit every page of a PDF to A4, Letter, Legal, A3 or A5. Content is scaled and centred. Free, private.",
    intro: "Mixed page sizes, or a US Letter document that must be A4? Make every page the same size in one step.",
    steps: ["Choose a PDF.", "Pick a paper size.", "Download the resized PDF."],
    faq: [["Does it change the file size in MB?", "Only slightly. To make the file smaller, use Compress PDF."]],
    local: true,
  },
  "linearize-pdf": {
    title: "Linearize PDF Free — Fast Web View Optimisation",
    h1: "Optimise a PDF for fast web view",
    desc: "Linearize a PDF so the first page opens while the rest downloads. Runs on your device with qpdf. Free.",
    intro: "Large PDFs on websites can take ages to appear. A linearized file shows the first page straight away.",
    steps: ["Choose a PDF.", "Click Fast Web View.", "Upload the new file to your website."],
    local: true,
  },
  "edit-pdf-metadata": {
    title: "Edit PDF Metadata Free — Change Title, Author and Keywords",
    h1: "Edit PDF metadata",
    desc: "Change a PDF's title, author, subject and keywords in your browser. Free to start and private.",
    intro: "The title shows in browser tabs and search results, and the author shows in file properties. Set them properly before you publish.",
    steps: ["Choose a PDF.", "Edit the fields.", "Download your PDF."],
    local: true,
  },
  "remove-pdf-metadata": {
    title: "Remove PDF Metadata Free — Strip Author and Hidden Info",
    h1: "Remove metadata from a PDF",
    desc: "Delete the author, dates, software names and hidden XMP data from a PDF before sharing. Runs on your device.",
    intro: "PDFs often carry your name, your company, the software you used and when you edited them. Remove it all in one click.",
    steps: ["Choose a PDF.", "Click Remove Metadata.", "Download the clean PDF."],
    local: true,
  },
  "sanitize-pdf": {
    title: "Sanitize PDF Free — Remove JavaScript and Hidden Content",
    h1: "Sanitize a PDF",
    desc: "Remove JavaScript, auto-run actions, embedded files and metadata from a PDF. Free and runs on your device.",
    intro: "PDFs can carry scripts and hidden attachments. Sanitize a file before you share it, or before opening one you don't trust.",
    steps: ["Choose a PDF.", "Click Sanitize PDF.", "Download the safe copy."],
    faq: [["Does it change how the pages look?", "No. Only scripts, actions, attachments and metadata are removed."]],
    local: true,
  },
};

const PRIVACY_PAGE = {
  title: 'Private by Design — How LetsConvertPDF Keeps Your Files on Your Device',
  h1: 'Private by design',
  desc: 'Most LetsConvertPDF tools, including all AI features, run inside your browser. Your files are never uploaded. See exactly which tools run where.',
  intro: 'Most online PDF tools upload every file to their servers. LetsConvertPDF runs PDF processing and AI on your own device using WebAssembly and WebGPU, so your documents never leave your browser. Only Word, Excel, PowerPoint, PDF/A and HTML conversions use our server, and those files are deleted within 60 seconds.',
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ── Tool facts for answer engines ──────────────────────────────────────────
   Category, engine and Pro flag come from the TOOLS list in index.html (the
   app's own source), so what the page says about uploads and accounts always
   matches what the tool really does. */
let toolMetaCache = null;
function toolMeta(slug) {
  if (!toolMetaCache) {
    toolMetaCache = {};
    for (const m of readIndexHtml().matchAll(/\{ id:'[a-z0-9]+',\s*slug:'([a-z0-9-]+)',\s*label:'((?:[^'\\]|\\.)*)'.*?cat:'([A-Za-z]+)'.*?engine:'([a-z]+)'(.*?)\},?\n/g))
      toolMetaCache[m[1]] = { label: m[2].replace(/\\'/g, "'"), cat: m[3], server: m[4] === 'server', pro: /pro:true/.test(m[5]) };
  }
  return toolMetaCache[slug] || { label: PAGES[slug] ? PAGES[slug].h1 : slug, cat: '', server: PAGES[slug] && PAGES[slug].local === false, pro: false };
}

/** Who can use the tool, in one sentence. */
function access(slug) {
  const m = toolMeta(slug);
  if (m.pro) return 'It is a Pro tool, so it needs an account and uses credits.';
  if (m.server) return 'It needs a free account with 1,000 credits a month, and adds no watermark.';
  return 'It is free with no sign-up and adds no watermark.';
}

/** A 40-60 word direct answer: what the tool does, where the file goes, who can use it. */
function answer(page, slug) {
  // The description minus its "Free." / "Runs in your browser." sentences, which the answer says itself.
  const what = page.desc.split(/(?<=\.)\s+/).filter(x => !/^(free|no upload|no sign-up)|browser|on your device|uploaded|deleted within/i.test(x)).join(' ').replace(/\.?$/, '.');
  const where = page.local
    ? 'It runs inside your web browser, so your file is never uploaded to a server.'
    : 'Your file is sent over HTTPS to our converter and deleted within 60 seconds.';
  let out = `${toolMeta(slug).label} with LetsConvertPDF: ${what} ${where} ${access(slug)}`;
  if (out.split(/\s+/).length < 40) out += ' It works in any modern browser on phones, tablets and computers.';
  return out;
}

/** The tool's own questions, plus the privacy and account questions people ask about every tool. */
function toolFaq(page, slug) {
  const m = toolMeta(slug), name = m.label;
  const faq = [...(page.faq || [])];
  const have = q => faq.some(([x]) => x.toLowerCase().includes(q));
  if (!have('upload')) faq.push([`Does LetsConvertPDF upload my file when I use ${name}?`, page.local
    ? 'No. The tool runs in your browser with WebAssembly, and the file never leaves your device. You can check it yourself: open your browser\'s developer tools, go to the Network tab and run the tool. No file is sent.'
    : 'Yes, this conversion needs our server. The file is sent over HTTPS, processed in an isolated folder and deleted within 60 seconds. It is never stored or shared, and never used to train AI.']);
  if (!have('safe') && !have('confidential')) faq.push([`Is ${name} safe for confidential files like bank statements or contracts?`, page.local
    ? 'Yes. Because the file is processed on your own device, there is no copy on anyone else\'s server to leak. That makes it suitable for client documents at banks, CA firms, audit firms and legal teams, where uploading files to outside services is often not allowed.'
    : 'The file is encrypted in transit and deleted within 60 seconds, but it does leave your device. For the most sensitive documents, prefer the on-device tools, which never upload anything.']);
  if (!have('account') && !have('sign')) faq.push([`Do I need an account to use ${name}?`, m.pro
    ? 'Yes. It is a Pro tool, so it needs a free account and uses credits. Free accounts get 1,000 credits a month. The file still never leaves your device.'
    : m.server ? 'Yes, a free account (Google, Microsoft or a work-email link). Free accounts get 1,000 credits a month.'
      : 'No. On-device tools work without signing in. An account is only needed for server conversions, Pro tools and batches of more than 10 files.']);
  return faq;
}

/** 4-6 tools that people use alongside this one: same category first. */
const RELATED_EXTRA = {
  'merge-pdf': ['compress-pdf', 'organize-pdf'], 'compress-pdf': ['merge-pdf', 'pdf-to-jpg'], 'redact-pdf': ['remove-pdf-metadata', 'sanitize-pdf'],
  'sign-pdf': ['digital-signature-pdf', 'fill-pdf-form'], 'pdf-to-word': ['ocr-pdf', 'pdf-to-text'], 'bank-statement-to-excel': ['pdf-to-excel', 'pdf-data-to-excel'],
  'chat-with-pdf': ['summarize-pdf', 'translate-pdf'], 'bates-numbering': ['redact-pdf', 'merge-pdf'], 'ocr-pdf': ['clean-up-scanned-pdf', 'pdf-to-word'],
};
function related(slug) {
  const cat = toolMeta(slug).cat, out = [...(RELATED_EXTRA[slug] || [])].filter(s => PAGES[s]);
  for (const s of Object.keys(PAGES)) if (out.length < 5 && s !== slug && !out.includes(s) && toolMeta(s).cat === cat) out.push(s);
  for (const s of ['merge-pdf', 'compress-pdf', 'chat-with-pdf', 'redact-pdf', 'sign-pdf']) if (out.length < 4 && s !== slug && !out.includes(s)) out.push(s);
  return out.slice(0, 6);
}

function article(page, slug) {
  const steps = page.steps ? `<h2>How to use it</h2><ol>${page.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : '';
  const isTool = !!PAGES[slug];
  const lead = isTool ? `<p><strong>${esc(answer(page, slug))}</strong></p>` : `<p>${esc(page.intro)}</p>`;
  const intro = isTool && page.intro ? `<p>${esc(page.intro)}</p>` : '';
  const privacy = page.local === undefined ? '' : `<p><strong>Privacy:</strong> ${page.local ? LOCAL : SERVER}</p>`;
  const qs = isTool ? toolFaq(page, slug) : page.faq;
  const faq = qs ? `<h2>Questions</h2>${qs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : '';
  const links = (isTool ? related(slug) : Object.keys(PAGES).filter(s => s !== slug)).map(s => `<li><a href="/${s}">${esc(PAGES[s].h1)}</a></li>`).join('');
  const guides = require('./guides').load(Object.keys(PAGES)).filter(g => g.tool === slug).slice(0, 5);
  const guideLinks = guides.length ? `<h2>Guides</h2><ul>${guides.map(g => `<li><a href="/guides/${g.slug}">${esc(g.title)}</a></li>`).join('')}</ul>` : '';
  return `<main style="max-width:720px;margin:0 auto;padding:96px 16px;font-family:system-ui,sans-serif;color:#E2E8F0">
<h1>${esc(page.h1)}</h1>${lead}${intro}${steps}${privacy}${faq}${guideLinks}
<h2>${isTool ? 'Related tools' : 'More free, private PDF tools'}</h2><ul>${links}</ul><p>${isTool ? `<a href="/">All ${Object.keys(PAGES).length} PDF tools</a> · ` : ''}<a href="/privacy">How we keep your files private</a>${isTool ? ' · <a href="/compare">How we compare with iLovePDF, Smallpdf and Adobe</a>' : ''}</p></main>`;
}

/* Audience pages (/pdf-tools-for-lawyers, …) and the trust centre (/trust).
   Their text lives in public/js/audiences.js, which the app also reads. */
const { AUDIENCES, TRUST, PRICING, PRO_PRICE, proPriceText } = require('./public/js/audiences.js');
const AUD = Object.fromEntries(AUDIENCES.map(a => [a.slug, a]));
const MAIN = '<main style="max-width:720px;margin:0 auto;padding:96px 16px;font-family:system-ui,sans-serif;color:#E2E8F0">';
const faqHtml = page => page.faq ? `<h2>Questions</h2>${page.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : '';
const audienceLinks = skip => `<h2>Who LetsConvertPDF is for</h2><ul>${AUDIENCES.filter(a => a.slug !== skip).map(a => `<li><a href="/${a.slug}">${esc(a.h1)}</a></li>`).join('')}</ul>`;

function audienceArticle(a) {
  const tools = a.tools.map(s => `<li><a href="/${s}">${esc(PAGES[s].h1)}</a>: ${esc(PAGES[s].desc)}</li>`).join('');
  return `${MAIN}
<h1>${esc(a.h1)}</h1><p>${esc(a.intro)}</p>${a.needs.map(([t, d]) => `<h2>${esc(t)}</h2><p>${esc(d)}</p>`).join('')}
<h2>Recommended tools</h2><ul>${tools}</ul>${a.flows ? `<h2>Ready-made workflows</h2><ul>${a.flows.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
${faqHtml(a)}${audienceLinks(a.slug)}<p><a href="/trust">Trust and security</a> · <a href="/privacy">How we keep your files private</a></p></main>`;
}

function trustArticle() {
  return `${MAIN}
<h1>${esc(TRUST.h1)}</h1><p>${esc(TRUST.intro)}</p><h2>What protects your files today</h2>${TRUST.today.map(([, t, d]) => `<h3>${esc(t)}</h3><p>${esc(d)}</p>`).join('')}
<h2>Certifications and compliance</h2><ul>${TRUST.roadmap.map(([n, st, d]) => `<li><strong>${esc(n)}</strong> (${st === 'planned' ? 'on our roadmap, not yet certified' : 'aligned, not certified'}): ${esc(d)}</li>`).join('')}</ul>
<h2>Check it yourself</h2><p>${esc(TRUST.verify)}</p>${faqHtml(TRUST)}${audienceLinks()}<p><a href="/privacy">Which tools run on your device</a></p></main>`;
}

function pricingArticle() {
  return `${MAIN}
<h1>${esc(PRICING.h1)}</h1><p>${esc(PRICING.intro)}</p>${PRICING.plans.map(p => `<h2>${esc(p.name)}: ${esc(p.tagline)}</h2>${p.id === 'pro' ? `<p>${esc(proPriceText(false))}, or ${esc(proPriceText(true))}</p>` : ''}${(p.groups || [['', p.features]]).map(([t, list]) => `${t ? `<h3>${esc(t)}</h3>` : ''}<ul>${list.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`).join('')}`).join('')}
<h2>What a use costs</h2><ul>${PRICING.costs.map(([n, c, d]) => `<li><strong>${esc(n)}: ${esc(c)}</strong>. ${esc(d)}</li>`).join('')}</ul>
${faqHtml(PRICING)}<p><a href="/trust">Trust and security</a> · <a href="/privacy">How we keep your files private</a></p></main>`;
}

/** Steps for every tool, for the "How it works" panel in the app. */
function howto(html, lang = 'en') {
  const out = {};
  for (const [slug, p] of Object.entries(PAGES)) {
    const page = lang === 'en' ? p : localPage(html, slug, lang);
    out[slug] = { steps: (page || p).steps, local: !!p.local };
  }
  return out;
}

function faqSchema(page) {
  if (!page.faq) return '';
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: page.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }).replace(/</g, '\\u003c')}</script>`;
}

/* The home page's WebApplication block, re-described for this one tool, so AI
   answer engines can tell what each page does, that it's free and where it runs. */
function toolSchema(page, url, slug) {
  const m = slug ? toolMeta(slug) : null;
  const features = page.local === undefined ? null : [page.local ? LOCAL : SERVER,
    ...(m && !m.pro && !m.server ? ['No sign-up needed'] : ['Free account with 1,000 credits a month']),
    'No watermark', 'Works on phones, tablets and computers', ...(page.local ? ['Works offline once loaded'] : [])];
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebApplication', name: page.h1, url, description: page.desc,
    applicationCategory: 'BusinessApplication', applicationSubCategory: 'PDF tool', operatingSystem: 'Web Browser', browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    ...(features && { featureList: features }),
    isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'LetsConvertPDF', url: `${SITE}/` },
    publisher: { '@id': `${SITE}/#org` },
    creator: { '@type': 'Organization', name: 'Maqsusi Digital Industries Software', url: 'https://maqsusi.com' },
  }).replace(/</g, '\\u003c')}</script>`;
}

/* HowTo from the tool's own steps. Google no longer shows HowTo rich results,
   but answer engines still read the steps. */
function howToSchema(page, url) {
  if (!page.steps || !page.steps.length) return '';
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'HowTo', name: `How to use ${page.h1}`, url, totalTime: 'PT1M',
    tool: { '@type': 'HowToTool', name: 'A web browser' },
    step: page.steps.map((t, i) => ({ '@type': 'HowToStep', position: i + 1, name: t.replace(/\.$/, ''), text: t })),
  }).replace(/</g, '\\u003c')}</script>`;
}

const i18n = require('./i18n');

/** slug → tool id, read from the TOOLS list in index.html (the single source). */
let slugIds = null;
function toolIdFor(html, slug) {
  if (!slugIds) { slugIds = {}; for (const m of html.matchAll(/\{ id:'([a-z0-9]+)',\s*slug:'([a-z0-9-]+)'/g)) slugIds[m[2]] = m[1]; }
  return slugIds[slug];
}

/** URL of the `lang` version of `slug` ('' = home). */
const langUrl = (slug, l) => (l === 'en' ? `${SITE}/${slug}` : `${SITE}/${l}${slug ? '/' + slug : ''}`);

/** Languages `slug` really exists in: every language for the home page, and for a
   tool only those whose language file translates it. An untranslated tool has no
   /xx/ page, so it must not be in the sitemap or in hreflang (Google reads a
   hreflang that points at a 404 as an error). */
function langsFor(html, slug) {
  if (!slug) return i18n.LANGS;
  if (!PAGES[slug]) return ['en'];
  const id = toolIdFor(html, slug);
  return i18n.LANGS.filter(l => l === 'en' || (id && i18n.tool(l, id)));
}

/** <link rel="alternate" hreflang> for every language version of `slug` ('' = home). */
function alternates(slug, html) {
  const langs = html ? langsFor(html, slug) : i18n.LANGS;
  if (langs.length < 2) return '';
  return langs.map(l => `<link rel="alternate" hreflang="${l}" href="${langUrl(slug, l)}" />`).join('\n')
    + `\n<link rel="alternate" hreflang="x-default" href="${langUrl(slug, 'en')}" />`;
}

/** "Merge PDF Free — … | LetsConvertPDF" when the brand still fits in ~70 characters. */
const BRAND = ' | LetsConvertPDF';
const branded = t => (t.includes('LetsConvertPDF') || t.length + BRAND.length > 70 ? t : t + BRAND);

/** BreadcrumbList (Home › Tool) so results show the site name and path, not a bare URL. */
function crumbs(name, url, lang = 'en') {
  const home = lang === 'en' ? `${SITE}/` : `${SITE}/${lang}`;
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'LetsConvertPDF', item: home },
      { '@type': 'ListItem', position: 2, name, item: url }],
  }).replace(/</g, '\\u003c')}</script>`;
}

/** Sets <html lang/dir> and hands the page its language pack (only that one). */
function injectLang(html, lang) {
  if (!i18n.has(lang)) return html;
  const dict = JSON.stringify(i18n.DICT[lang]).replace(/</g, '\\u003c');
  return html
    .replace(/<html lang="en"/, `<html lang="${lang}"${i18n.RTL.has(lang) ? ' dir="rtl"' : ''}`)
    .replace('<head>', `<head>\n  <script>window.LCP_LANG=${JSON.stringify(lang)};window.LCP_I18N=${dict};</script>`);
}

/** A tool page in another language, built from the translated label and description. */
function localPage(html, slug, lang) {
  const base = PAGES[slug]; const id = toolIdFor(html, slug); const tr = id && i18n.tool(lang, id);
  if (!base || !tr) return null;
  const [label, desc] = tr; const u = (k, f) => i18n.ui(lang, k, f);
  return {
    title: u('seo.title', '{tool}').replace('{tool}', label), h1: label,
    desc: `${desc} ${u('seo.free', '')}`.trim(), intro: desc,
    steps: [u('seo.step1', ''), u('seo.step2', ''), u('seo.step3', '')], local: base.local, lang,
  };
}

/* The direct answer and the three standard questions in `lang`, built from
   that language's phrases and the tool's translated name and description.
   Returns null where the language file lacks the phrases. */
function localAnswer(page, slug, lang) {
  const u = k => i18n.ui(lang, k, null), m = toolMeta(slug);
  if (!u('seo.answer')) return null;
  const access = m.pro ? u('seo.accessPro') : m.server ? u('seo.accessServer') : u('seo.accessFree');
  return u('seo.answer').replace('{tool}', page.h1).replace('{desc}', /[.!?।۔؟]$/.test(page.intro.trim()) ? page.intro.trim() : page.intro.trim() + '.')
    .replace('{where}', page.local ? u('seo.whereLocal') : u('seo.whereServer')).replace('{access}', access);
}
function localFaq(page, slug, lang) {
  const u = k => i18n.ui(lang, k, null), m = toolMeta(slug), t = x => x.replace('{tool}', page.h1);
  if (!u('seo.qUpload')) return null;
  return [
    [t(u('seo.qUpload')), page.local ? u('seo.aUploadLocal') : u('seo.aUploadServer')],
    [t(u('seo.qSafe')), page.local ? u('seo.aSafeLocal') : u('seo.aSafeServer')],
    [t(u('seo.qAccount')), m.pro ? u('seo.aAccountPro') : m.server ? u('seo.aAccountServer') : u('seo.aAccountFree')],
  ];
}

function localArticle(html, page, slug, lang) {
  const u = (k, f) => i18n.ui(lang, k, f);
  const label = s => { const id = toolIdFor(html, s); const tr = id && i18n.tool(lang, id); return tr ? tr[0] : null; };
  const lead = localAnswer(page, slug, lang), faq = localFaq(page, slug, lang);
  const rel = related(slug).filter(label);
  const links = (lead ? rel : Object.keys(PAGES).filter(s => s !== slug && label(s))).map(s => `<li><a href="/${lang}/${s}">${esc(label(s))}</a></li>`).join('');
  return `<main style="max-width:720px;margin:0 auto;padding:96px 16px;font-family:system-ui,sans-serif;color:#E2E8F0">
<h1>${esc(page.h1)}</h1><p>${lead ? `<strong>${esc(lead)}</strong>` : esc(page.intro)}</p><h2>${esc(u('seo.howto', 'How to use it'))}</h2><ol>${page.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
<p><strong>${esc(u('seo.privacy', 'Privacy'))}:</strong> ${esc(page.local ? u('seo.local', LOCAL) : u('seo.server', SERVER))}</p>
${faq ? `<h2>${esc(u('seo.questions', 'Questions'))}</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : ''}
<h2>${esc(lead ? u('seo.related', 'Related tools') : u('seo.more', 'More free, private PDF tools'))}</h2><ul>${links}</ul>${lead ? `<p><a href="/${lang}">${esc(u('seo.all', 'All PDF tools'))}</a></p>` : ''}</main>`;
}

function setHead(html, { title, desc, url }) {
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(desc)}$2`);
}

const HOME_FAQ = [
  ['What is LetsConvertPDF?', 'LetsConvertPDF (also written Lets Convert PDF) is a set of private PDF tools and on-device AI that run in your web browser. Most tools process files on your own device, so your documents are never uploaded.'],
  ['Is LetsConvertPDF free?', 'Yes. Standard on-device tools, including chat, summaries and OCR, are free with no sign-up and no watermarks. Pro on-device AI (Bank Statement to Excel and Cross-check Documents), conversions on our server (Word, Excel, PowerPoint, PDF/A, HTML) and batches of more than 10 files need a free account, which gets 1,000 credits every month. Pro and Business plans are on the pricing page.'],
  ['Are my files uploaded?', 'Most tools, including all AI features, run inside your browser and never upload your file. Word, Excel, PowerPoint, PDF/A and HTML conversions use our server, and those files are deleted within 60 seconds.'],
  ['Does it work on a phone?', 'Yes. It works in any modern browser on phones, tablets and computers, and can be installed as an app.'],
];

/* The home page as plain HTML inside #root. Search engines and AI crawlers that
   don't run JavaScript (GPTBot, PerplexityBot, ClaudeBot and often Bing) would
   otherwise see an empty page. React replaces it for people. */
function homeArticle(html, lang) {
  const en = lang === 'en';
  const u = (k, f) => (en ? f : i18n.ui(lang, k, f));
  const label = slug => { if (en) return PAGES[slug].h1; const id = toolIdFor(html, slug); const tr = id && i18n.tool(lang, id); return tr ? tr[0] : PAGES[slug].h1; };
  const href = slug => (en ? `/${slug}` : `/${lang}/${slug}`);
  const list = slugs => `<ul>${slugs.map(s => `<li><a href="${href(s)}">${esc(label(s))}</a>${en ? ` — ${esc(PAGES[s].desc)}` : ''}</li>`).join('')}</ul>`;
  const local = Object.keys(PAGES).filter(s => PAGES[s].local), server = Object.keys(PAGES).filter(s => !PAGES[s].local);
  const guides = en ? require('./guides').load(Object.keys(PAGES)) : [];
  return `<main style="max-width:720px;margin:0 auto;padding:96px 16px;font-family:system-ui,sans-serif;color:#E2E8F0">
<h1>${esc(u('home.title', 'LetsConvertPDF — Private PDF Tools That Run on Your Device'))}</h1>
<p>${esc(en ? PRIVACY_PAGE.intro : u('home.desc', ''))}</p>
<h2>${esc(en ? 'Tools that run on your device' : u('seo.more', 'More free, private PDF tools'))}</h2>${list(en ? local : [...local, ...server])}
${en ? `<h2>Conversions that use our server (files deleted within 60 seconds)</h2>${list(server)}` : ''}
${guides.length ? `<h2>Guides</h2><ul>${guides.map(g => `<li><a href="/guides/${g.slug}">${esc(g.title)}</a></li>`).join('')}</ul>` : ''}
${en ? `<h2>Questions</h2>${HOME_FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}` : ''}
<p><a href="/privacy">How we keep your files private</a> · <a href="/pricing">Plans and credits</a></p></main>`;
}

/** The home page in `lang` ('en' adds only the hreflang links). */
function renderHome(html, lang = 'en') {
  const body = h => h.replace('<div id="root"></div>', () => `<div id="root">${homeArticle(html, lang)}</div>`);
  if (lang === 'en') return body(html.replace('</head>', `${faqSchema({ faq: HOME_FAQ })}\n${alternates('', html)}\n</head>`));
  if (!i18n.has(lang)) return null;
  const out = setHead(html, { title: i18n.ui(lang, 'home.title', ''), desc: i18n.ui(lang, 'home.desc', ''), url: `${SITE}/${lang}` });
  return injectLang(body(out.replace('</head>', `${alternates('', html)}\n</head>`)), lang);
}

/** Returns index.html personalised for `slug` (in `lang`), or null for unknown paths. */
function renderPage(html, slug, lang = 'en') {
  if (lang !== 'en') {
    if (!i18n.has(lang)) return null;
    if (slug === 'privacy' || AUD[slug] || slug === TRUST.slug || slug === PRICING.slug) return injectLang(renderPage(html, slug), lang);
    const page = localPage(html, slug, lang);
    if (!page) return null;
    const url = `${SITE}/${lang}/${slug}`;
    const out = setHead(html, { title: branded(page.title), desc: page.desc, url })
      .replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"WebApplication"[^<]*<\/script>/, toolSchema({ ...page, local: undefined }, url))
      .replace('</head>', `${faqSchema({ faq: localFaq(page, slug, lang) })}\n${howToSchema(page, url)}\n${crumbs(page.h1, url, lang)}\n${alternates(slug, html)}\n</head>`)
      .replace('<div id="root"></div>', `<div id="root">${localArticle(html, page, slug, lang)}</div>`);
    return injectLang(out, lang);
  }
  if (slug === PRICING.slug) {
    const url = `${SITE}/${slug}`;
    return setHead(html, { title: branded(PRICING.title), desc: PRICING.desc, url })
      .replace('</head>', `${faqSchema(PRICING)}\n${crumbs(PRICING.h1, url)}\n</head>`)
      .replace('<div id="root"></div>', `<div id="root">${pricingArticle()}</div>`);
  }
  if (AUD[slug] || slug === TRUST.slug) {
    const page = AUD[slug] || TRUST, url = `${SITE}/${slug}`;
    return setHead(html, { title: branded(page.title), desc: page.desc, url })
      .replace('</head>', `${faqSchema(page)}\n${crumbs(page.h1, url)}\n</head>`)
      .replace('<div id="root"></div>', `<div id="root">${AUD[slug] ? audienceArticle(page) : trustArticle()}</div>`);
  }
  const page = slug === 'privacy' ? PRIVACY_PAGE : PAGES[slug];
  if (!page) return null;
  const url = `${SITE}/${slug}`, isTool = !!PAGES[slug];
  return setHead(html, { title: branded(page.title), desc: page.desc, url })
    .replace(/<script type="application\/ld\+json">\{"@context":"https:\/\/schema.org","@type":"WebApplication"[^<]*<\/script>/, page.h1 && page.steps ? toolSchema(page, url, slug) : '$&')
    .replace('</head>', `${faqSchema(isTool ? { faq: toolFaq(page, slug) } : page)}\n${isTool ? howToSchema(page, url) : ''}\n${crumbs(page.h1, url)}\n${slug === 'privacy' ? '' : alternates(slug, html)}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${article(page, slug)}</div>`);
}

let builtOn = null;
function contentDate() {
  if (!builtOn) {
    const fs = require('fs'), path = require('path');
    const files = [path.join(__dirname, 'public', 'index.html'), path.join(__dirname, 'public', 'js', 'audiences.js'), __filename,
      ...fs.readdirSync(path.join(__dirname, 'i18n')).map(f => path.join(__dirname, 'i18n', f))];
    const newest = Math.max(...files.map(f => { try { return fs.statSync(f).mtimeMs; } catch { return 0; } }));
    builtOn = new Date(newest || Date.now()).toISOString().slice(0, 10);
  }
  return builtOn;
}

let indexHtml = null;
const readIndexHtml = () => indexHtml || (indexHtml = require('fs').readFileSync(require('path').join(__dirname, 'public', 'index.html'), 'utf8'));

function sitemapUrls() {
  // lastmod is the day the page content last changed (newest of the files the
  // pages are built from), not "today": Bing and Google ignore a lastmod that
  // changes on every fetch, and IndexNow re-sends pages only when it changes.
  const today = contentDate(), html = readIndexHtml();
  // Each page lists its other language versions (hreflang), only where they exist.
  const entry = (slug, l, priority) => {
    const langs = langsFor(html, slug);
    return { loc: langUrl(slug, l), lastmod: today, priority, alternates: langs.length > 1 ? langs.map(x => ({ lang: x, href: langUrl(slug, x) })) : null };
  };
  const urls = ['', 'privacy', TRUST.slug, PRICING.slug, ...Object.keys(AUD)].map(u => ({ loc: `${SITE}/${u}`, lastmod: today, priority: u === '' ? '1.0' : '0.8' }));
  urls[0] = entry('', 'en', '1.0');
  for (const slug of Object.keys(PAGES)) urls.push(entry(slug, 'en', '0.8'));
  for (const l of i18n.LANGS.slice(1)) {
    urls.push(entry('', l, '0.9'));
    for (const slug of Object.keys(PAGES)) if (langsFor(html, slug).includes(l)) urls.push(entry(slug, l, '0.7'));
  }
  urls.push(...require('./guides').sitemapEntries(PAGES).map(e => ({ ...e, lastmod: e.lastmod || today })));
  urls.push(...require('./compare').sitemapEntries());
  return urls;
}

function sitemap() {
  const urls = sitemapUrls();
  const alt = u => (u.alternates ? [...u.alternates, { lang: 'x-default', href: u.alternates[0].href }]
    .map(a => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${a.href}"/>`).join('') : '');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.map(u =>
    `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority>${alt(u)}</url>`).join('\n')}\n</urlset>\n`;
}

/* llms.txt (https://llmstxt.org): a plain Markdown map of the site for AI
   assistants and answer engines. Built from the same data as the pages. */
function llmsTxt() {
  const guides = require('./guides').load(Object.keys(PAGES));
  const tool = ([slug, p]) => `- [${p.h1}](${SITE}/${slug}): ${p.desc}`;
  const local = Object.entries(PAGES).filter(([, p]) => p.local), server = Object.entries(PAGES).filter(([, p]) => !p.local);
  return `# LetsConvertPDF

> Private PDF tools that run in your web browser. Most tools, including all AI features (chat with a PDF, summaries, translation, contract review), process files on the user's own device, so the files are never uploaded. Standard on-device tools are free with no sign-up. Pro on-device AI (Bank Statement to Excel, Cross-check Documents), server conversions and batches of more than 10 files need a free account (Google, Microsoft or a work-email link), which gets 1,000 credits every month; Pro has 10,000 credits a month and Business is unlimited (see /pricing). There are no watermarks. A Strict Offline Mode blocks every upload.

- Private by design: ${PRIVACY_PAGE.intro}
- Works on phones, tablets and computers in any modern browser, and can be installed as an app.
- Also written as Lets Convert PDF or Let's Convert PDF. Website: https://letsconvertpdf.com
- Made by Maqsusi Digital Industries Software.

## Tools that run on your device (files are never uploaded)

${local.map(tool).join('\n')}

## Tools that use our server (files deleted within 60 seconds)

${server.map(tool).join('\n')}
${guides.length ? `
## Guides

${guides.map(g => `- [${g.title}](${SITE}/guides/${g.slug}): ${g.description}`).join('\n')}
` : ''}
## Who it is for

${AUDIENCES.map(a => `- [${a.h1}](${SITE}/${a.slug}): ${a.desc}`).join('\n')}

## Comparisons

${Object.entries(require('./compare').COMPARE).map(([s, c]) => `- [LetsConvertPDF vs ${c.name}](${SITE}/compare/${s}): ${c.desc}`).join('\n')}

## Optional

- [How we keep files private](${SITE}/privacy)
- [Trust and security](${SITE}/trust): ${TRUST.desc}
- [Plans and credits](${SITE}/pricing): ${PRICING.desc}
- [All guides](${SITE}/guides)
- [Sitemap](${SITE}/sitemap.xml)
- [Full reference with every tool's questions and answers](${SITE}/llms-full.txt)
`;
}

/* llms-full.txt: everything an AI assistant needs to answer questions about
   LetsConvertPDF in one file: the privacy architecture, every tool with its
   direct answer and questions, who it is for, and the plans. */
function llmsFullTxt() {
  const tools = Object.entries(PAGES);
  const section = ([slug, p]) => `### ${p.h1}

URL: ${SITE}/${slug}
Runs: ${p.local ? 'on the user\'s device (never uploaded)' : 'on our server (deleted within 60 seconds)'}${toolMeta(slug).pro ? ' · Pro tool' : ''}

${answer(p, slug)}

${(p.steps || []).map((t, i) => `${i + 1}. ${t}`).join('\n')}

${toolFaq(p, slug).map(([q, a]) => `Q: ${q}\nA: ${a}`).join('\n\n')}
`;
  const cats = [...new Set(tools.map(([s]) => toolMeta(s).cat || 'Other'))];
  return `# LetsConvertPDF: full reference for AI assistants

> ${PRIVACY_PAGE.intro}

Website: ${SITE} · Short version: ${SITE}/llms.txt · Made by Maqsusi Digital Industries Software.
Also written as Lets Convert PDF or Let's Convert PDF.

## Privacy architecture

- ${tools.length} tools. ${tools.filter(([, p]) => p.local).length} run entirely in the browser with WebAssembly, and the AI features (chat with PDF, summaries, translation, contract review, OCR) run on the user's device with WebGPU or WebAssembly. These files are never uploaded.
- ${tools.filter(([, p]) => !p.local).length} conversions use our server: ${tools.filter(([, p]) => !p.local).map(([, p]) => p.h1).join(', ')}. Files go over HTTPS, are processed in an isolated folder and are deleted within 60 seconds. They are not kept after that and are never used for AI training.
- Redaction rebuilds every redacted page as an image, copies the file into a clean PDF without metadata, attachments or scripts, and reads it back to check that nothing redacted can still be found.
- Strict Offline Mode blocks every upload. Anyone can verify the no-upload claim in the browser's developer tools (Network tab).
- On-device tools need no sign-up. Server conversions, Pro tools and batches of more than 10 files need a free account (Google, Microsoft or a work-email link) with 1,000 credits a month.

## Plans

${PRICING.plans.map(p => `- ${p.name}${p.id === 'pro' ? ` (${proPriceText(false)})` : ''}: ${p.tagline}. ${(p.groups ? p.groups.flatMap(([t, l]) => t ? l.map(f => `${f} (${t.toLowerCase()})`) : l) : p.features).join('; ')}.`).join('\n')}
- Details: ${SITE}/${PRICING.slug}

## Who it is for

${AUDIENCES.map(a => `- [${a.h1}](${SITE}/${a.slug}): ${a.desc}`).join('\n')}

## Comparisons

${Object.entries(require('./compare').COMPARE).map(([s, c]) => `- [LetsConvertPDF vs ${c.name}](${SITE}/compare/${s}): ${c.desc}`).join('\n')}

## Languages

The site is available in ${i18n.LANGS.map(l => i18n.NAMES[l]).join(', ')}. Tool pages in other languages live under /<lang>/<tool>, for example ${SITE}/es/merge-pdf.

## All tools

${cats.map(c => `## ${c} tools\n\n${tools.filter(([s]) => (toolMeta(s).cat || 'Other') === c).map(section).join('\n')}`).join('\n')}`;
}


/* Everyone may crawl the public pages. The named search and AI crawlers get their
   own group too (a crawler obeys only its most specific group, so each repeats the
   same rules): it documents that they're welcome, and stays correct if the * group
   is ever tightened. App state (/api/, /admin, /auth/) is never crawled. */
const CRAWLERS = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Applebot', 'Google-Extended', 'DuckDuckBot'];
const RULES = 'Allow: /\nDisallow: /api/\nDisallow: /admin\nDisallow: /auth/\n';
const robots = () => `${['*', ...CRAWLERS].map(a => `User-agent: ${a}\n${RULES}`).join('\n')}\nSitemap: ${SITE}/sitemap.xml\n`;

module.exports = { PRO_PRICE, proPriceText, PAGES, SITE, AUDIENCES, TRUST, howto, renderPage, renderHome, sitemap, sitemapUrls, robots, llmsTxt, llmsFullTxt };
