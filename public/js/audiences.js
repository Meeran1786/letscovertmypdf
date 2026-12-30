/* Who LetsConvertPDF is for, and the trust centre.
   One file, used twice: the browser reads window.LCP_AUDIENCES / LCP_TRUST to
   draw the pages, and seo.js require()s it to server-render the same text for
   search engines. Tool lists use the tool slugs from TOOLS in index.html.

   Only state what is true today. Certifications the company does not hold go
   in TRUST.roadmap with status 'planned', never as a badge. */
(function (root) {
  const GROUPS = [
    { id: 'everyday',  label: 'Students, individuals & small business', blurb: 'Everyday PDF work without handing your files to a stranger\'s server.' },
    { id: 'regulated', label: 'Legal, accounting & banking', blurb: 'Client files, financial statements and KYC documents that must not leak.' },
    { id: 'enterprise', label: 'Corporates', blurb: 'PDF tools your security team can approve, with verified Google, Microsoft or work-email sign-in for teams.' },
  ];

  const AUDIENCES = [
    {
      slug: 'pdf-tools-for-students', group: 'everyday', label: 'Students', icon: 'user',
      title: 'PDF Tools for Students — Private, On-Device AI for Notes and Papers',
      h1: 'PDF tools for students',
      desc: 'Summarise readings, chat with lecture notes, make scans searchable and merge assignments. Runs in your browser, so your work stays yours. Free, with no sign-up.',
      intro: 'Readings, lecture slides, scanned handouts and assignment submissions: most of student life is PDFs. LetsConvertPDF handles them in your browser, and the AI that summarises and answers questions runs on your own device, so your notes and drafts are never uploaded.',
      needs: [
        ['Study faster', 'Get a summary of a 40-page reading, or ask a PDF a question and jump to the page the answer came from.'],
        ['Fix messy scans', 'Turn photographed or scanned handouts into searchable, selectable text, then compress them for upload limits.'],
        ['Submit in the right format', 'Merge chapters, convert images or Word files to PDF, and shrink files to fit a portal\'s size limit.'],
      ],
      tools: ['summarize-pdf', 'chat-with-pdf', 'read-pdf-aloud', 'ocr-pdf', 'merge-pdf', 'compress-pdf', 'jpg-to-pdf', 'translate-pdf'],
      faq: [
        ['Is there a student plan?', 'Standard on-device tools are free for everyone, with no sign-up. A free account adds 1,000 credits a month for Pro AI tools and for Word, Excel and PowerPoint conversions.'],
        ['Will my essay be uploaded or used to train an AI?', 'No. Summaries and chat run on your own device. Your file never reaches our servers, so it cannot be stored or used for training.'],
      ],
    },
    {
      slug: 'pdf-tools-for-individuals', group: 'everyday', label: 'Individuals', icon: 'file',
      title: 'Private PDF Tools for Personal Documents — IDs, Bills and Forms',
      h1: 'PDF tools for your personal documents',
      desc: 'Sign, fill, compress and protect personal PDFs such as IDs, bank statements and forms, without uploading them. Runs in your browser.',
      intro: 'Passport scans, bank statements, tax forms, rental agreements and medical letters are exactly the files you should not be uploading to a random website. Most LetsConvertPDF tools work on your device, so these files never leave it.',
      needs: [
        ['Fill and sign forms', 'Fill in PDF forms, add your signature and send them back, all in your browser.'],
        ['Share less', 'Black out account numbers properly, remove hidden metadata, and add a password before you email a file.'],
        ['Make files fit', 'Compress a PDF for an upload form, combine several photos into one PDF, or split out the one page you need.'],
      ],
      tools: ['fill-pdf-form', 'sign-pdf', 'redact-pdf', 'protect-pdf', 'compress-pdf', 'jpg-to-pdf', 'split-pdf', 'remove-pdf-metadata'],
      faq: [
        ['Is it safe to use for my ID or bank statement?', 'Tools with a green "On your device" badge never upload your file. Only the Word, Excel, PowerPoint, PDF/A and HTML converters use our server, and they delete files within 60 seconds.'],
        ['Do I need to install anything?', 'No. It works in any modern browser on a phone, tablet or computer, and you can install it as an app. No sign-up is needed for standard on-device tools.'],
      ],
    },
    {
      slug: 'pdf-tools-for-small-business', group: 'everyday', label: 'Small business', icon: 'layers',
      title: 'PDF Tools for Small Business — Invoices, Contracts and Proposals',
      h1: 'PDF tools for small and medium businesses',
      desc: 'Pull invoice data into Excel, review contracts, sign, watermark and compress business PDFs. Files stay on your device. Business licences available.',
      intro: 'Small teams handle invoices, quotes, contracts and HR paperwork every day, usually without an IT department to vet tools. LetsConvertPDF keeps those files on the device that opened them. Everyday tools need no sign-up; Pro tools use a verified Google, Microsoft or work-email account.',
      needs: [
        ['Less data entry', 'Pull dates, totals and line items from invoices and receipts straight into an Excel sheet.'],
        ['Check before you sign', 'Flag risky clauses, missing blanks and unsigned pages in a contract, then sign it in place.'],
        ['Look professional', 'Add your logo as a watermark, headers and page numbers, and send files small enough for email.'],
      ],
      tools: ['pdf-data-to-excel', 'cross-check-documents', 'review-contract', 'sign-pdf', 'watermark-pdf', 'compress-pdf', 'pdf-to-word', 'pdf-workflows'],
      faq: [
        ['Can my whole team use it?', 'Yes. Standard on-device tools need no account. For Pro AI tools and server conversions each person signs in with Google, Microsoft or their work email. For unlimited use and team seats, see the Business plan on our Plans page.'],
        ['Does it work with Google Workspace or Microsoft 365?', 'Yes. You can sign in with Google (including Google Workspace), Microsoft (including Microsoft 365 work accounts) or a link sent to your work email.'],
      ],
    },
    {
      slug: 'pdf-tools-for-lawyers', group: 'regulated', label: 'Legal & law firms', icon: 'review',
      title: 'PDF Tools for Lawyers — Redaction, Bates Numbering and Contract Review',
      h1: 'PDF tools for lawyers and law firms',
      desc: 'Redact properly, add Bates numbers, compare drafts and review contracts in your browser. Client files are never uploaded to our servers.',
      intro: 'Privileged and confidential client documents should not pass through a free website\'s servers. Every legal-focused tool on LetsConvertPDF, including redaction, comparison and AI contract review, runs entirely on your own device.',
      needs: [
        ['Redact for real', 'Redacted pages are rebuilt so the text is really gone, not hidden under a black box, and metadata is cleared.'],
        ['Build bundles', 'Merge exhibits, add Bates numbers or page numbers, and flatten forms before filing.'],
        ['Track every change', 'Compare two drafts to see every text or visual change, and review a contract for risky clauses, blanks and missing signatures.'],
      ],
      tools: ['redact-pdf', 'bates-numbering', 'compare-pdf', 'review-contract', 'merge-pdf', 'flatten-pdf', 'sign-pdf', 'pdf-workflows'],
      flows: ['Court bundle: merge, add Bates numbers and compress in one go.', 'Share confidentially: watermark, redact and password-protect.'],
      faq: [
        ['Does the AI contract review send my contract anywhere?', 'No. The review runs in your browser. The contract text never leaves your device.'],
        ['Can I prove a document was not changed?', 'You can compare any two versions to see every change. Tamper-evident receipts are on our roadmap for business accounts.'],
      ],
    },
    {
      slug: 'pdf-tools-for-accountants', group: 'regulated', label: 'Accountants, CAs & auditors', icon: 'table',
      title: 'PDF Tools for Accountants, CAs and Auditors — Private by Design',
      h1: 'PDF tools for accountants, CAs and auditors',
      desc: 'Pull tables and invoice data into Excel, OCR scanned statements and redact client details, all on your device. Built for accounting and audit firms.',
      intro: 'Accountants, chartered accountants and auditors work with balance sheets, ledgers, tax returns and client bank statements: some of the most sensitive files there are. LetsConvertPDF extracts, converts and redacts them on your own device.',
      needs: [
        ['From PDF to spreadsheet', 'Pull invoice and receipt fields into Excel, or convert statement tables for reconciliation.'],
        ['Work with scans', 'Make scanned statements and vouchers searchable so you can find any figure in seconds.'],
        ['Share working papers safely', 'Redact client identifiers, remove metadata, watermark drafts and protect files with a password.'],
      ],
      tools: ['bank-statement-to-excel', 'cross-check-documents', 'pdf-data-to-excel', 'pdf-to-excel', 'ocr-pdf', 'redact-pdf', 'protect-pdf', 'compare-pdf'],
      faq: [
        ['Which tools upload files?', 'Only PDF to Excel (the full converter), Word, PowerPoint, PDF/A and HTML conversions use our server, over HTTPS, and files are deleted within 60 seconds. Invoice and table extraction to Excel runs on your device.'],
        ['Can our firm get a licence?', 'Yes. Ask us about a business licence using the chat button, and we will set up seats for your team.'],
      ],
    },
    {
      slug: 'pdf-tools-for-banks', group: 'regulated', label: 'Banks & financial services', icon: 'lock',
      title: 'PDF Tools for Banks and Financial Services — On-Device Processing',
      h1: 'PDF tools for banks and financial services',
      desc: 'Handle KYC documents, loan files and statements without uploading them. On-device PDF processing, Microsoft 365 or Google sign-in, and no file retention.',
      intro: 'Banks, NBFCs, insurers and fintechs handle KYC documents, loan files and customer statements under strict data rules. Most LetsConvertPDF tools never send the file to any server, which removes the biggest risk of online PDF tools: a copy of customer data on someone else\'s machine.',
      needs: [
        ['Keep customer data on the device', 'Merge, split, compress, sign, redact and OCR without the file leaving the employee\'s computer.'],
        ['Mask before you share', 'Redact account and ID numbers properly and remove hidden metadata before files go outside the bank.'],
        ['Archive correctly', 'Convert records to PDF/A for long-term archiving, and flatten forms so they cannot be changed.'],
      ],
      tools: ['bank-statement-to-excel', 'redact-pdf', 'cross-check-documents', 'ocr-pdf', 'merge-pdf', 'compress-pdf', 'sanitize-pdf', 'pdf-to-pdfa'],
      faq: [
        ['Can we block tools that use a server?', 'A strict on-device-only policy for business licences is on our roadmap. Today, each tool is clearly badged "On your device" or "Secure server", and only office-format and PDF/A conversions use the server.'],
        ['Are you SOC 2 or ISO 27001 certified?', 'Not yet. Both are on our roadmap. Our trust page lists exactly what protects your files today.'],
      ],
    },
    {
      slug: 'pdf-tools-for-enterprise', group: 'enterprise', label: 'Corporates & enterprise', icon: 'protect',
      title: 'Enterprise PDF Tools — Private by Design, Verified Sign-In',
      h1: 'PDF tools for corporates and enterprises',
      desc: 'Give every employee PDF tools and private on-device AI without sending company files to a third party. Microsoft 365 or Google Workspace sign-in and business licences.',
      intro: 'Employees will use free PDF websites whether IT approves or not, and each one may keep a copy of a confidential file. LetsConvertPDF gives them the same tools, with processing on their own device, and verified Google, Microsoft or work-email sign-in for Pro tools and team features.',
      needs: [
        ['Stop shadow uploads', 'Merging, compressing, signing and AI summaries happen on the employee\'s computer, so files do not leave the company.'],
        ['One sign-in', 'Users sign in with their Microsoft 365 or Google Workspace account, or a work-email link. No new passwords to manage or leak.'],
        ['Automate routines', 'Save multi-step workflows, such as watermark, redact and protect, and run them on many files at once.'],
      ],
      tools: ['pdf-workflows', 'chat-with-pdf', 'summarize-pdf', 'redact-pdf', 'compare-pdf', 'sign-pdf', 'protect-pdf', 'translate-pdf'],
      faq: [
        ['How is it licensed?', 'Business licences cover a number of seats for your team. Ask us using the chat button and we will send a quote and invoice.'],
        ['Can we self-host it?', 'A self-hosted licence is on our roadmap. Tell us through the chat button if you need it.'],
      ],
    },
  ];

  const TRUST = {
    slug: 'trust',
    title: 'Trust & Security — How LetsConvertPDF Protects Your Files',
    h1: 'Trust and security',
    desc: 'What protects your files on LetsConvertPDF today, which certifications we hold and which are on our roadmap. On-device processing, no file retention, verified sign-in, Strict Offline Mode.',
    intro: 'We would rather tell you exactly what we do than show you badges we have not earned. Here is what protects your files today, and where we are on formal certifications.',
    today: [
      ['lock', 'Most files never leave your device', 'Most of our tools, including every AI feature, run inside your browser. There is no upload, so there is no copy of your file on our servers.'],
      ['clock', 'No file retention', 'Office-format, PDF/A and HTML conversions run on our server over HTTPS, in a separate folder for each job. The upload is deleted as soon as the job ends and the result within 60 seconds.'],
      ['google', 'Verified sign-in, no passwords', 'Accounts sign in with Google, Microsoft or a one-time email link. We never see or store a password, and every server use is tied to a real, verified account. Standard on-device tools need no account.'],
      ['eye', 'No file contents in our records', 'We record which tool was used, when, how many files and the credits it cost. Never the file, its name or its contents.'],
      ['protect', 'Hardened website', 'HTTPS everywhere, a strict Content Security Policy and other security headers, and rate limits against abuse and brute force.'],
      ['sparkle', 'Private AI', 'The AI model is downloaded once from Hugging Face\'s public library and runs on your device. Your document text is never sent to an AI provider.'],
    ],
    roadmap: [
      ['SOC 2 Type II', 'planned', 'Independent audit of our security controls. Not yet started.'],
      ['ISO/IEC 27001', 'planned', 'Certified information security management system. Not yet started.'],
      ['GDPR', 'aligned', 'On-device tools collect nothing about you. For accounts we keep only the name and email you sign in with, a credit balance and a usage log without file details. A Data Processing Agreement for business customers is planned.'],
      ['India DPDP Act 2023', 'aligned', 'Same data-minimisation approach. A formal compliance review is planned.'],
      ['Independent penetration test', 'planned', 'Third-party security test of the website and server. Summary to be shared with business customers.'],
    ],
    verify: 'Open your browser\'s developer tools, go to the Network tab and use any tool with a green "On your device" badge. You will see no upload and no request carrying your file. Or switch on Strict Offline Mode in the menu bar, which blocks every upload.',
    faq: [
      ['Are you SOC 2 or ISO 27001 certified?', 'Not yet. We will only show those badges once an independent auditor has certified us. Until then, this page lists the controls we do have.'],
      ['Can you fill in our vendor security questionnaire?', 'Yes. Send it through the chat button and we will answer it.'],
    ],
  };

  /* What Pro costs: the one place to change it. To change it without touching
     code, set PRO_PRICE_MONTHLY, PRO_PRICE_ANNUAL (per month, billed yearly)
     and PRO_PRICE_CURRENCY in .env; the server passes them to the page. */
  const PRO_PRICE = { currency: '$', monthly: 9, annual: 7 };
  if (typeof process !== 'undefined' && process.env) {
    const n = v => (v && Number(v) > 0 ? Number(v) : null);
    PRO_PRICE.monthly = n(process.env.PRO_PRICE_MONTHLY) || PRO_PRICE.monthly;
    PRO_PRICE.annual = n(process.env.PRO_PRICE_ANNUAL) || PRO_PRICE.annual;
    PRO_PRICE.currency = process.env.PRO_PRICE_CURRENCY || PRO_PRICE.currency;
  } else if (root.LCP_PRO_PRICE) Object.assign(PRO_PRICE, root.LCP_PRO_PRICE);
  const cash = n => PRO_PRICE.currency + (Number.isInteger(n) ? n : n.toFixed(2));
  // Rounded down to the nearest 5%, so the badge never promises more than the real saving.
  PRO_PRICE.save = Math.max(0, Math.floor((1 - PRO_PRICE.annual / PRO_PRICE.monthly) * 20 + 1e-9) * 5);
  PRO_PRICE.year = Math.round(PRO_PRICE.annual * 1200) / 100;
  const proPriceText = annual => annual ? `${cash(PRO_PRICE.annual)}/month, billed annually (${cash(PRO_PRICE.year)} a year)` : `${cash(PRO_PRICE.monthly)}/month`;

  /* Plans (/pricing). Numbers match the server defaults; an admin can change
     the live numbers on /admin, so keep this text in step if they do. */
  const PRICING = {
    slug: 'pricing',
    title: 'Plans & Credits — Free, Pro and Business | LetsConvertPDF',
    h1: 'Plans and credits',
    desc: 'Free: standard on-device tools with no sign-up, plus 1,000 credits a month for Pro AI and server conversions. Pro: 10,000 credits a month and bigger files. Business: unlimited use, team seats and an audit log for banks, CAs and auditors.',
    intro: 'Standard on-device tools are free, with no sign-up and no credits. Pro on-device AI, server conversions and big batches need an account and use credits. A free account gets 1,000 credits each month. Upgrade when you need more.',
    plans: [
      { id: 'free', name: 'Free', price: 'Free', tagline: 'For students and occasional use',
        groups: [
          ['Without an account', ['Standard on-device tools: merge, compress, sign, OCR, chat and more', 'Batches of up to 10 files', 'Workflow templates']],
          ['With a free account', ['1,000 credits a month, reset on the 1st, no rollover', 'Pro on-device AI: Bank Statement to Excel, Cross-check Documents', 'Server conversions and saved workflows', 'Files up to 25 MB in credit-based tools']],
        ] },
      { id: 'pro', name: 'Pro', price: PRO_PRICE, tagline: 'For freelancers and power users', highlight: true,
        features: ['Everything in Free', '10,000 credits every month', 'Room for about 400 Pro on-device AI runs or 1,000 server conversions', 'Files up to 200 MB in credit-based tools', 'Big batches and saved workflows'] },
      { id: 'business', name: 'Business', price: 'Custom', tagline: 'For banks, CAs, accountants and auditors',
        features: ['Unlimited use for every seat', 'Files up to 500 MB', 'Team seats for your Google or Microsoft 365 domain', 'Usage audit log without file contents', 'Invoice and a named contact'] },
    ],
    costs: [
      ['Standard on-device tools', 'Free', 'Merge, split, compress, sign, OCR, chat with PDF and every other tool marked "On device" on its own. No sign-up.'],
      ['Pro on-device AI', '25 credits', 'Bank Statement to Excel and Cross-check Documents. Still on your device and never uploaded, but they need an account.'],
      ['Server conversions', '10 credits', 'Word, Excel, PowerPoint, PDF/A and HTML conversions, which run on our server.'],
      ['Big batches', 'Per file', 'Running an on-device tool on more than 10 files at once uses credits for each file.'],
      ['Saved workflows', '10 credits', 'Running a workflow saved to your account. Templates and workflows you build on the spot are free.'],
    ],
    faq: [
      ['Do unused credits roll over?', 'No. Your balance resets to your plan\'s monthly credits on the 1st of each month.'],
      ['When do I need to sign in?', 'For Pro on-device AI (Bank Statement to Excel and Cross-check Documents), conversions on our server, batches of more than 10 files, saved workflows and paid plans. Standard on-device tools are free without an account. You can sign in with Google, Microsoft or a link sent to your email.'],
      ['How do I pay for Pro or Business?', 'Choose Upgrade to Pro on this page and confirm monthly or annual. We email you an invoice and switch your plan on once it is paid. For Business, talk to us and we send a quote. Online card payment is coming later.'],
      ['What happens when I run out?', 'Tools stop until your credits reset on the 1st, or until you upgrade. Nothing you made is lost.'],
    ],
  };

  const out = { GROUPS, AUDIENCES, TRUST, PRICING, PRO_PRICE, proPriceText };
  if (typeof module !== 'undefined' && module.exports) module.exports = out;
  else { root.LCP_AUDIENCES = AUDIENCES; root.LCP_GROUPS = GROUPS; root.LCP_TRUST = TRUST; root.LCP_PRICING = PRICING; root.LCP_PRO_PRICE_TEXT = proPriceText; }
})(typeof window !== 'undefined' ? window : globalThis);
