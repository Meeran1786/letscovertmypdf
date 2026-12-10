/* ═══════════════════════════════════════════════════════════════
   Phase 4 tools. Everything here runs in the browser.
   - Digital signature (PAdES baseline B-B, CAdES detached) + Verify
   - Clean up scan (deskew, whiten background, crop dark borders)
   - Bookmark editor
   - Read PDF aloud
   runToolR4() falls through to runToolR6() for these ids.
═══════════════════════════════════════════════════════════════ */

let forgeP = null;
const loadForge = () => forgeP || (forgeP = new Promise((res, rej) => {
  if (window.forge) return res(window.forge);
  const s = document.createElement('script'); s.src = '/vendor/forge/forge.min.js';
  s.onload = () => res(window.forge); s.onerror = () => { forgeP = null; rej(new Error('Could not load the signing library.')); };
  document.head.appendChild(s);
}));
const bin = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return s; };
const unbin = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
const latin1 = u8 => new TextDecoder('latin1').decode(u8);

/* ───────────── Certificates ───────────── */
async function readP12(file, password) {
  const forge = await loadForge();
  let p12;
  try { p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(bin(new Uint8Array(await readFileAsArrayBuffer(file)))), false, password || ''); }
  catch (e) { throw new Error(/mac|password|invalid/i.test(e.message || '') ? 'That certificate password is not right.' : 'This file is not a .p12 or .pfx certificate.'); }
  const keyBags = [...(p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] || []), ...(p12.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] || [])];
  const certs = (p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] || []).map(b => b.cert).filter(Boolean);
  const key = keyBags.map(b => b.key).find(Boolean);
  if (!key) throw new Error('No private key was found in this certificate file. Export it again with the private key included.');
  if (!certs.length) throw new Error('No certificate was found in this file.');
  // The signer's certificate is the one whose public key matches the private key.
  const mine = certs.find(c => c.publicKey && c.publicKey.n && key.n && c.publicKey.n.equals(key.n));
  if (!mine) throw new Error('This file has a key that is not RSA, or no certificate matches the key. Only RSA certificates are supported for now.');
  return { key, cert: mine, chain: certs.filter(c => c !== mine) };
}
const cn = (name) => { const a = name.getField('CN') || name.getField('O'); return a ? a.value : name.attributes.map(x => x.value).join(', '); };

/** Self-signed certificate for people who don't have one yet (clearly labelled). */
async function makeSelfSigned({ name, email, org, password }) {
  const forge = await loadForge();
  const kp = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pk8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey));
  const key = forge.pki.privateKeyFromAsn1(forge.asn1.fromDer(bin(pk8)));   // PrivateKeyInfo is unwrapped by forge
  const pub = forge.pki.setRsaPublicKey(key.n, key.e);
  const cert = forge.pki.createCertificate();
  cert.publicKey = pub; cert.serialNumber = '01' + bin(crypto.getRandomValues(new Uint8Array(9))).split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  cert.validity.notBefore = new Date(Date.now() - 60000); cert.validity.notAfter = new Date(Date.now() + 3 * 365 * 864e5);
  const attrs = [{ name: 'commonName', value: name }, ...(org ? [{ name: 'organizationName', value: org }] : []), ...(email ? [{ name: 'emailAddress', value: email }] : [])];
  cert.setSubject(attrs); cert.setIssuer(attrs);
  cert.setExtensions([{ name: 'basicConstraints', cA: false }, { name: 'keyUsage', digitalSignature: true, nonRepudiation: true }, { name: 'extKeyUsage', emailProtection: true }]);
  cert.sign(key, forge.md.sha256.create());
  const p12 = forge.pkcs12.toPkcs12Asn1(key, [cert], password, { algorithm: '3des', friendlyName: name });
  return unbin(forge.asn1.toDer(p12).getBytes());
}

/* ───────────── Signing ───────────── */
const SIG_BYTES = 16384;      // room for the CMS signature, certificates included
const BR_PLACEHOLDER = '**********';

async function signPdf(file, o, ui = {}) {
  const forge = await loadForge();
  const { PDFDocument, PDFName, PDFNumber, PDFString, PDFHexString, PDFArray, StandardFonts, rgb } = PDFLib;
  if (!o.p12) throw new Error('Choose your certificate file (.p12 or .pfx).');
  ui.setStatus && ui.setStatus('Opening your certificate on this device…');
  const { key, cert, chain } = await readP12(o.p12, o.p12Password);
  const now = new Date();
  if (cert.validity.notAfter < now) throw new Error(`This certificate expired on ${cert.validity.notAfter.toLocaleDateString()}.`);
  const signer = o.name || cn(cert.subject);
  const raw = new Uint8Array(await readFileAsArrayBuffer(file));
  // pdf-lib rewrites the whole file, which would break an earlier signature.
  if (/\/ByteRange\s*\[/.test(latin1(raw))) throw new Error('This PDF already has a digital signature. Signing it again here would break that signature, so it was not changed. Adding a second signature is not supported yet.');
  const doc = await PDFDocument.load(raw);
  if (doc.isEncrypted) throw new Error('Unlock this PDF before signing it.');
  const ctx = doc.context;
  const pages = doc.getPages();
  const page = pages[o.page === 'first' ? 0 : pages.length - 1];

  // Signature dictionary with placeholders we fill in after saving.
  const sigDict = ctx.obj({
    Type: 'Sig', Filter: 'Adobe.PPKLite', SubFilter: 'ETSI.CAdES.detached',
    ByteRange: [PDFNumber.of(0), PDFName.of(BR_PLACEHOLDER), PDFName.of(BR_PLACEHOLDER), PDFName.of(BR_PLACEHOLDER)],
    Contents: PDFHexString.of('0'.repeat(SIG_BYTES * 2)),
    M: PDFString.fromDate(now), Name: PDFString.of(signer),
    ...(o.reason ? { Reason: PDFString.of(o.reason) } : {}),
    ...(o.location ? { Location: PDFString.of(o.location) } : {}),
    Prop_Build: { App: { Name: PDFName.of('LetsConvertPDF') } },
  });
  const sigRef = ctx.register(sigDict);

  // Visible stamp (optional): a small box with the signer and date.
  let rect = [0, 0, 0, 0], ap = null;
  if (o.visible !== false) {
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const W = 210, H = 54, m = 36, { width, height } = page.getSize();
    const x = o.position === 'left' ? m : width - W - m, y = m;
    rect = [x, y, x + W, y + H];
    const lines = [`Digitally signed by ${signer}`.slice(0, 48), `Date: ${now.toISOString().replace('T', ' ').slice(0, 16)} UTC`, ...(o.reason ? [`Reason: ${o.reason}`.slice(0, 48)] : [])];
    const ops = ['q', '0.94 0.96 1 rg', `0 0 ${W} ${H} re f`, '0.15 0.39 0.92 RG 1 w', `0.5 0.5 ${W - 1} ${H - 1} re S`, 'BT', '0.07 0.09 0.15 rg', '/F1 8 Tf',
      ...lines.map((l, i) => `1 0 0 1 8 ${H - 15 - i * 12} Tm (${l.replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7e]/g, '?')}) Tj`), 'ET', 'Q'].join('\n');
    const stream = ctx.stream(ops, { Type: 'XObject', Subtype: 'Form', BBox: [0, 0, W, H], Resources: { Font: { F1: font.ref } } });
    ap = ctx.register(stream);
  }
  const widget = ctx.obj({
    Type: 'Annot', Subtype: 'Widget', FT: 'Sig', Rect: rect, V: sigRef,
    T: PDFString.of(`Signature${Date.now() % 100000}`), F: 132, P: page.ref,
    ...(ap ? { AP: { N: ap } } : {}),
  });
  const widgetRef = ctx.register(widget);
  const annots = page.node.lookup(PDFName.of('Annots'));
  if (annots instanceof PDFArray) annots.push(widgetRef); else page.node.set(PDFName.of('Annots'), ctx.obj([widgetRef]));
  let acro = doc.catalog.lookup(PDFName.of('AcroForm'));
  if (!acro) { acro = ctx.obj({ Fields: [] }); doc.catalog.set(PDFName.of('AcroForm'), ctx.register(acro)); }
  let fields = acro.lookup(PDFName.of('Fields'));
  if (!(fields instanceof PDFArray)) { fields = ctx.obj([]); acro.set(PDFName.of('Fields'), fields); }
  fields.push(widgetRef);
  acro.set(PDFName.of('SigFlags'), PDFNumber.of(3));

  ui.setStatus && ui.setStatus('Signing…');
  // No object streams: the signature dictionary has to sit in plain bytes.
  let pdf = await doc.save({ useObjectStreams: false });
  let s = latin1(pdf);

  // Fill in the byte range around the /Contents hex string.
  const hexStart = s.indexOf('<' + '0'.repeat(SIG_BYTES * 2) + '>');
  if (hexStart < 0) throw new Error('Could not prepare the signature.');
  const hexEnd = hexStart + SIG_BYTES * 2 + 2;
  const br = [0, hexStart, hexEnd, pdf.length - hexEnd];
  const brIdx = s.indexOf(`/ByteRange [ 0 /${BR_PLACEHOLDER} /${BR_PLACEHOLDER} /${BR_PLACEHOLDER} ]`);
  if (brIdx < 0) throw new Error('Could not prepare the signature byte range.');
  const placeholder = `/ByteRange [ 0 /${BR_PLACEHOLDER} /${BR_PLACEHOLDER} /${BR_PLACEHOLDER} ]`;
  const filled = `/ByteRange [ ${br.join(' ')} ]`.padEnd(placeholder.length, ' ');
  if (filled.length > placeholder.length) throw new Error('This PDF is too large to sign here.');
  pdf.set(new TextEncoder().encode(filled), brIdx);

  // CMS SignedData over the two byte ranges (detached), SHA-256, with the
  // ESS signing-certificate-v2 attribute that PAdES requires.
  const signed = new Uint8Array(br[1] + br[3]);
  signed.set(pdf.subarray(0, br[1]), 0); signed.set(pdf.subarray(br[2]), br[1]);
  const p7 = forge.pkcs7.createSignedData();
  p7.content = forge.util.createBuffer(bin(signed));
  p7.addCertificate(cert); chain.forEach(c => p7.addCertificate(c));
  p7.addSigner({ key, certificate: cert, digestAlgorithm: forge.pki.oids.sha256,
    authenticatedAttributes: [{ type: forge.pki.oids.contentType, value: forge.pki.oids.data }, { type: forge.pki.oids.messageDigest }] });
  p7.sign({ detached: true });
  const A = forge.asn1;
  const certHash = forge.md.sha256.create().update(A.toDer(forge.pki.certificateToAsn1(cert)).getBytes()).digest().getBytes();
  const sigCertV2 = A.create(A.Class.UNIVERSAL, A.Type.SEQUENCE, true, [
    A.create(A.Class.UNIVERSAL, A.Type.OID, false, A.oidToDer('1.2.840.113549.1.9.16.2.47').getBytes()),
    A.create(A.Class.UNIVERSAL, A.Type.SET, true, [
      A.create(A.Class.UNIVERSAL, A.Type.SEQUENCE, true, [            // SigningCertificateV2
        A.create(A.Class.UNIVERSAL, A.Type.SEQUENCE, true, [          // certs
          A.create(A.Class.UNIVERSAL, A.Type.SEQUENCE, true, [        // ESSCertIDv2 (sha256 is the default algorithm)
            A.create(A.Class.UNIVERSAL, A.Type.OCTETSTRING, false, certHash)])])])])]);
  const sg = p7.signers[0];
  sg.authenticatedAttributesAsn1.value.push(sigCertV2);
  const setDer = A.toDer(A.create(A.Class.UNIVERSAL, A.Type.SET, true, sg.authenticatedAttributesAsn1.value)).getBytes();
  sg.signature = key.sign(forge.md.sha256.create().update(setDer));
  // forge serialised the SignerInfo during sign(); the [0] attributes node is
  // shared (so it already has the new attribute) but the signature octets are not.
  const si = p7.signerInfos[0];
  const sigNode = si.value.find(v => v.tagClass === A.Class.UNIVERSAL && v.type === A.Type.OCTETSTRING);
  sigNode.value = sg.signature;
  const der = A.toDer(p7.toAsn1()).getBytes();
  if (der.length > SIG_BYTES) throw new Error('The certificate chain is too large to fit in the signature.');
  const hex = Array.from(der, c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  pdf.set(new TextEncoder().encode(hex), hexStart + 1);
  return { bytes: pdf, signer, issuer: cn(cert.issuer), selfSigned: cert.isIssuer(cert) };
}

/* ───────────── Verifying ───────────── */
async function verifyPdf(bytes) {
  const forge = await loadForge(); const A = forge.asn1;
  const s = latin1(bytes);
  const out = [];
  const re = /\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/g; let m;
  const seen = new Set();
  while ((m = re.exec(s))) {
    const br = m.slice(1, 5).map(Number);
    const key = br.join(','); if (seen.has(key)) continue; seen.add(key);
    const r = { byteRange: br, ok: false, problems: [] };
    try {
      if (br[0] !== 0 || br[1] <= 0 || br[2] <= br[1] || br[2] + br[3] > bytes.length) throw new Error('The signature byte range is broken.');
      const hex = s.slice(br[1], br[2]).replace(/[<>\s]/g, '');
      // Keep the zero padding: the DER says its own length, and its last real
      // byte can itself be 00 (stripping it broke about 1 in 256 signatures).
      const der = unbin((hex.length % 2 ? hex + '0' : hex).match(/../g).map(h => String.fromCharCode(parseInt(h, 16))).join(''));
      const asn = A.fromDer(bin(der), { strict: false, parseAllBytes: false });
      const msg = forge.pkcs7.messageFromAsn1(asn);
      const rc = msg.rawCapture;
      const certs = msg.certificates || [];
      const sigInfo = rc.signerInfos && rc.signerInfos[0];
      const serial = sigInfo ? forge.util.createBuffer(sigInfo.value[1].value[1].value).toHex() : null;
      const cert = certs.find(c => c.serialNumber && serial && c.serialNumber.replace(/^0+/, '') === serial.replace(/^0+/, '')) || certs[0];
      if (!cert) throw new Error('The signature has no certificate.');
      r.signer = cn(cert.subject); r.issuer = cn(cert.issuer);
      r.selfSigned = cert.isIssuer(cert);
      r.validFrom = cert.validity.notBefore; r.validTo = cert.validity.notAfter;
      const dict = s.slice(Math.max(0, m.index - 4000), Math.min(s.length, br[2] + 2000));
      const mm = dict.match(/\/M\s*\(D:(\d{4})(\d{2})(\d{2})(\d{2})?(\d{2})?(\d{2})?/);
      if (mm) r.time = new Date(Date.UTC(+mm[1], +mm[2] - 1, +mm[3], +(mm[4] || 0), +(mm[5] || 0), +(mm[6] || 0)));
      const sf = dict.match(/\/SubFilter\s*\/([A-Za-z0-9.]+)/); r.subFilter = sf ? sf[1] : '';
      const rn = dict.match(/\/Reason\s*\(([^)]{0,200})\)/); if (rn) r.reason = rn[1];
      // Digest of the signed ranges.
      if (!sigInfo) throw new Error('The signature has no signer information.');
      const parts = sigInfo.value;
      const digestOid = A.derToOid(parts[2].value[0].value);
      const attrNode = parts.find(v => v.tagClass === A.Class.CONTEXT_SPECIFIC && v.type === 0);
      const sigOct = parts.filter(v => v.tagClass === A.Class.UNIVERSAL && v.type === A.Type.OCTETSTRING).pop();
      const mdName = { [forge.pki.oids.sha256]: 'sha256', [forge.pki.oids.sha384]: 'sha384', [forge.pki.oids.sha512]: 'sha512', [forge.pki.oids.sha1]: 'sha1' }[digestOid];
      if (!mdName) throw new Error('This signature uses a digest this tool cannot check.');
      r.digest = mdName.toUpperCase().replace('SHA', 'SHA-');
      const md = forge.md[mdName].create();
      md.update(bin(bytes.subarray(br[0], br[1]))); md.update(bin(bytes.subarray(br[2], br[2] + br[3])));
      const docHash = md.digest().getBytes();
      const attrs = attrNode ? attrNode.value : null;
      let signedOver = docHash, intact;
      if (attrs) {
        const mdAttr = attrs.find(a => A.derToOid(a.value[0].value) === forge.pki.oids.messageDigest);
        intact = !!mdAttr && mdAttr.value[1].value[0].value === docHash;
        const setDer = A.toDer(A.create(A.Class.UNIVERSAL, A.Type.SET, true, attrs)).getBytes();
        signedOver = forge.md[mdName].create().update(setDer).digest().getBytes();
        const st = attrs.find(a => A.derToOid(a.value[0].value) === forge.pki.oids.signingTime);
        if (st && !r.time) r.time = A.utcTimeToDate(st.value[1].value[0].value);
      } else intact = true;
      r.intact = intact;
      const sigBytes = sigOct ? sigOct.value : rc.signature;
      let sigOk = false;
      try {
        if (cert.publicKey.n) {
          // RSA PKCS#1 v1.5: forge decodes the DigestInfo and compares it with our digest.
          sigOk = cert.publicKey.verify(signedOver, sigBytes);
        } else r.problems.push('The signer uses an ECDSA key, which this tool cannot check yet.');
      } catch { sigOk = false; }
      r.signatureValid = sigOk;
      r.coversWholeFile = br[2] + br[3] === bytes.length;
      if (!intact) r.problems.push('The document was changed after it was signed: its contents no longer match the signature.');
      if (!sigOk && cert.publicKey.n) r.problems.push('The signature does not match the signer\'s certificate.');
      if (r.time && (r.time < r.validFrom || r.time > r.validTo)) r.problems.push('The certificate was not valid at the signing time.');
      r.ok = intact && sigOk;
    } catch (e) { r.problems.push(e.message || 'This signature could not be read.'); }
    out.push(r);
  }
  // Later signatures cover more of the file; a signature that doesn't reach the
  // end means something was added afterwards (another signature, or an edit).
  const last = Math.max(0, ...out.map(r => r.byteRange[2] + r.byteRange[3]));
  out.forEach(r => { r.laterChanges = !r.coversWholeFile && r.byteRange[2] + r.byteRange[3] < bytes.length; r.lastCovers = last === bytes.length; });
  return out;
}

function DigiSignPanel({ config, set }) {
  const [mk, setMk] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', org: '', password: '' });
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const pick = useRef(null);
  const ch = k => e => set(c => ({ ...c, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const create = async () => {
    if (!form.name.trim() || form.password.length < 6) { setMsg('Enter your name and a password of 6 or more characters.'); return; }
    setBusy(true); setMsg('Creating your certificate on this device…');
    try {
      const bytes = await makeSelfSigned(form);
      const file = new File([bytes], `${form.name.replace(/[^\w-]+/g, '_')}_self-signed.p12`, { type: 'application/x-pkcs12' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
      set(c => ({ ...c, p12: file, p12Password: form.password }));
      setMsg('Saved the certificate to your downloads and selected it. Keep it and its password safe; you need both to sign again.'); setMk(false);
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  };
  return (
    <div className="space-y-4">
      <div className="rounded-xl p-3 space-y-2" style={{background:'var(--bg-input)'}}>
        <p className="text-xs font-medium" style={{color:'var(--muted)'}}>Your certificate (.p12 or .pfx)</p>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => pick.current.click()} className="px-3 py-2 rounded-lg text-xs font-semibold text-white" style={{background:'#2563EB'}}>{config.p12 ? 'Change certificate' : 'Choose certificate'}</button>
          {config.p12 && <span className="text-xs" style={{color:'var(--text)'}}>{config.p12.name}</span>}
          <input ref={pick} type="file" accept=".p12,.pfx,application/x-pkcs12" className="hidden" data-testid="p12" onChange={e => { const f = e.target.files[0]; if (f) set(c => ({ ...c, p12: f })); e.target.value = ''; }}/>
        </div>
        <input className="inp" type="password" autoComplete="off" value={config.p12Password || ''} onChange={ch('p12Password')} placeholder="Certificate password" aria-label="Certificate password"/>
        <p className="text-[11px]" style={{color:'var(--subtle)'}}>The certificate and password are used only in this browser tab and are never uploaded or saved.</p>
        <button onClick={() => setMk(!mk)} className="text-[11px] underline" style={{color:'var(--muted)'}}>No certificate? Create a self-signed one</button>
        {mk && (
          <div className="space-y-2 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input className="inp" placeholder="Your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} aria-label="Name on certificate"/>
              <input className="inp" placeholder="Email (optional)" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} aria-label="Email on certificate"/>
              <input className="inp" placeholder="Organisation (optional)" value={form.org} onChange={e => setForm({ ...form, org: e.target.value })} aria-label="Organisation on certificate"/>
              <input className="inp" type="password" autoComplete="new-password" placeholder="New certificate password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} aria-label="New certificate password"/>
            </div>
            <button disabled={busy} onClick={create} className="px-3 py-2 rounded-lg text-xs font-semibold disabled:opacity-50" style={{background:'var(--bg-card, var(--bg))',border:'1px solid var(--border-s)',color:'var(--text)'}}>Create and download certificate</button>
            <p className="text-[11px]" style={{color:'var(--subtle)'}}>A self-signed certificate proves the file was not changed after you signed it, but readers will show it as "identity not verified". For a trusted identity, use a certificate from your organisation or a certificate authority.</p>
          </div>)}
        {msg && <p className="text-xs" style={{color:'var(--muted)'}} aria-live="polite">{msg}</p>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div><label className="block text-xs font-medium mb-1" style={{color:'var(--muted)'}}>Reason (optional)</label><input className="inp" value={config.reason || ''} onChange={ch('reason')} placeholder="I approve this document"/></div>
        <div><label className="block text-xs font-medium mb-1" style={{color:'var(--muted)'}}>Location (optional)</label><input className="inp" value={config.location || ''} onChange={ch('location')} placeholder="Hyderabad"/></div>
      </div>
      <label className="flex items-center gap-2 text-xs" style={{color:'var(--text)'}}><input type="checkbox" checked={config.visible !== false} onChange={ch('visible')}/> Show a signature box on the
        <select className="inp w-auto py-1 text-xs" value={config.page || 'last'} onChange={ch('page')}><option value="last">last page</option><option value="first">first page</option></select>
        <select className="inp w-auto py-1 text-xs" value={config.position || 'right'} onChange={ch('position')}><option value="right">bottom right</option><option value="left">bottom left</option></select></label>
      <p className="text-[11px]" style={{color:'var(--subtle)'}}>Creates a PAdES (CAdES-detached, SHA-256) digital signature that Adobe Acrobat and other readers can check. It does not add a trusted timestamp.</p>
    </div>
  );
}

function VerifyWorkspace({ file, onError }) {
  const [res, setRes] = useState(null);
  useEffect(() => {
    let live = true;
    (async () => { try { const r = await verifyPdf(new Uint8Array(await readFileAsArrayBuffer(file))); if (live) setRes(r); } catch (e) { if (live) { setRes([]); onError(e); } } })();
    return () => { live = false; };
  }, [file]);
  if (!res) return <div className="card p-10 text-center"><div className="w-8 h-8 mx-auto border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"/><p style={{color:'var(--text)'}}>Checking signatures on this device…</p></div>;
  if (!res.length) return <div className="card p-5 text-sm" style={{color:'var(--text)'}} data-testid="verify">This PDF has no digital signatures. A drawn or typed signature (an image of a signature) cannot be checked; only certificate-based signatures can.</div>;
  return (
    <div className="space-y-3" data-testid="verify">
      {res.map((r, i) => {
        const tone = r.ok && !r.laterChanges ? ['Valid signature', 'var(--c-green)'] : r.ok ? ['Valid, with later changes', 'var(--c-amber)'] : ['Not valid', 'var(--c-red)'];
        return (
          <div key={i} className="card p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold flex-1" style={{color:'var(--text)'}}>Signature {i + 1}{r.signer ? `: ${r.signer}` : ''}</h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded" style={{color:tone[1], background:'var(--bg-input)'}}>{tone[0]}</span></div>
            <ul className="text-xs space-y-1" style={{color:'var(--text)'}}>
              {r.signatureValid != null && <li>{r.intact ? '✓ The signed content has not been changed.' : '✗ The signed content was changed after signing.'}</li>}
              {r.signatureValid != null && <li>{r.signatureValid ? `✓ The signature matches the signer's certificate (${r.digest}).` : '✗ The signature does not match the certificate.'}</li>}
              {r.laterChanges && <li style={{color:'var(--c-amber)'}}>! Something was added to the file after this signature (another signature, a form fill or an edit). Open it in a PDF reader to see what changed.</li>}
              {r.issuer && <li>Certificate issued by <strong>{r.issuer}</strong>{r.selfSigned ? ' (self-signed: the signer\'s identity is not vouched for by anyone else)' : ''}. Valid {r.validFrom?.toLocaleDateString()} to {r.validTo?.toLocaleDateString()}.</li>}
              {r.time && <li>Signed {r.time.toLocaleString()} (time claimed by the signer's computer; no trusted timestamp checked).</li>}
              {r.reason && <li>Reason: {r.reason}</li>}
              {r.subFilter && <li style={{color:'var(--muted)'}}>Format: {r.subFilter}</li>}
              {r.problems.filter(p => !/changed after it was signed|does not match the signer/.test(p)).map((p, k) => <li key={k} style={{color:'var(--c-red)'}}>✗ {p}</li>)}
            </ul>
          </div>);
      })}
      <p className="text-[11px]" style={{color:'var(--subtle)'}}>Checked on your device. This tool confirms the file is unchanged and who holds the certificate. It does not check the certificate against a government or company trust list or revocation status; Adobe Acrobat can do that.</p>
    </div>
  );
}

/* ───────────── Clean up scan: deskew, whiten, crop borders ───────────── */
function skewAngle(gray, w, h) {
  // Projection profile: the angle at which text rows line up gives the
  // sharpest row histogram (highest variance).
  // Ink is anything clearly darker than the page; skip the outer margins so
  // dark scanner edges (straight lines at 0°) don't outvote the text.
  const hist = new Uint32Array(256); for (const v of gray) hist[v]++;
  let acc = 0, med = 255; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= gray.length / 2) { med = v; break; } }
  const cut = med * 0.62, mx = Math.round(w * 0.07), my = Math.round(h * 0.05);
  const pts = [];
  for (let y = my; y < h - my; y += 2) for (let x = mx; x < w - mx; x += 2) if (gray[y * w + x] < cut) pts.push(x, y);
  if (pts.length < 200) return 0;
  const score = a => {
    const t = Math.tan(a * Math.PI / 180), bins = new Float32Array(h * 2 + 2);
    for (let i = 0; i < pts.length; i += 2) { const r = Math.round(pts[i + 1] - pts[i] * t) + h; if (r >= 0 && r < bins.length) bins[r]++; }
    let s = 0, s2 = 0; for (const v of bins) { s += v; s2 += v * v; } return s2 - s * s / bins.length;
  };
  let best = 0, bs = -1;
  for (let a = -6; a <= 6.001; a += 0.5) { const v = score(a); if (v > bs) { bs = v; best = a; } }
  for (let a = best - 0.5; a <= best + 0.5; a += 0.1) { const v = score(a); if (v > bs) { bs = v; best = a; } }
  return Math.round(best * 10) / 10;
}

async function cleanScan(file, o = {}, ui = {}) {
  const { PDFDocument } = PDFLib;
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await readFileAsArrayBuffer(file)) }).promise;
  const out = await PDFDocument.create(); const angles = [];
  const dpi = o.quality === 'high' ? 300 : 200;
  for (let p = 1; p <= pdf.numPages; p++) {
    ui.setStatus && ui.setStatus(`Cleaning page ${p} of ${pdf.numPages}…`); ui.tick && ui.tick(10 + Math.round(85 * (p - 1) / pdf.numPages));
    const page = await pdf.getPage(p); const vp = page.getViewport({ scale: dpi / 72 }); const base = page.getViewport({ scale: 1 });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: x, viewport: vp }).promise;
    // Dark scanner edges first, so they neither skew the angle nor end up as tilted wedges.
    { const img = x.getImageData(0, 0, c.width, c.height), px = img.data;
      if (o.borders !== false) {
      // Dark scanner edges: blank out rows/columns along the edges that are mostly dark.
      const W = c.width, H = c.height, dark = (i) => px[i] + px[i + 1] + px[i + 2] < 240;
      const edge = (len, get) => { let k = 0; for (; k < len * 0.08; k++) { let n = 0; for (let t = 0; t < get.len; t += 4) if (dark(get(k, t))) n++; if (n < get.len / 4 * 0.5) break; } return k; };
      const rowGet = (k, t) => (k * W + t / 4 * 1 | 0) * 4; rowGet.len = W * 4;
      const top = edge(H, rowGet), bot = edge(H, Object.assign((k, t) => ((H - 1 - k) * W + (t / 4 | 0)) * 4, { len: W * 4 }));
      const left = edge(W, Object.assign((k, t) => ((t / 4 | 0) * W + k) * 4, { len: H * 4 })), right = edge(W, Object.assign((k, t) => ((t / 4 | 0) * W + W - 1 - k) * 4, { len: H * 4 }));
      for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) if (y < top || y >= H - bot || xx < left || xx >= W - right) { const i = (y * W + xx) * 4; px[i] = px[i + 1] = px[i + 2] = 255; }
    }
      x.putImageData(img, 0, 0); }
    // Small grayscale copy for analysis.
    const sw = 800, sh = Math.round(c.height * sw / c.width); const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
    const sx = sc.getContext('2d', { willReadFrequently: true }); sx.drawImage(c, 0, 0, sw, sh);
    const sd = sx.getImageData(0, 0, sw, sh).data; const gray = new Uint8Array(sw * sh);
    for (let i = 0; i < gray.length; i++) gray[i] = (sd[i * 4] * 299 + sd[i * 4 + 1] * 587 + sd[i * 4 + 2] * 114) / 1000;
    const angle = o.deskew === false ? 0 : skewAngle(gray, sw, sh); angles.push(angle);
    const d = document.createElement('canvas'); d.width = c.width; d.height = c.height;
    const dx = d.getContext('2d', { willReadFrequently: true }); dx.fillStyle = '#fff'; dx.fillRect(0, 0, d.width, d.height);
    dx.translate(d.width / 2, d.height / 2); dx.rotate(-angle * Math.PI / 180); dx.drawImage(c, -c.width / 2, -c.height / 2); dx.setTransform(1, 0, 0, 1, 0, 0);
    const img = dx.getImageData(0, 0, d.width, d.height), px = img.data;
    if (o.whiten !== false) {
      // Lift a grey or yellowed background to white, keep ink dark.
      const hist = new Uint32Array(256); for (let i = 0; i < px.length; i += 4) hist[(px[i] + px[i + 1] + px[i + 2]) / 3 | 0]++;
      let bg = 255, peak = 0; for (let v = 128; v < 256; v++) if (hist[v] > peak) { peak = hist[v]; bg = v; }
      const lo = 40, hi = Math.max(lo + 40, bg - 18);
      for (let i = 0; i < px.length; i += 4) for (let k = 0; k < 3; k++) { const v = px[i + k]; px[i + k] = v >= hi ? 255 : v <= lo ? 0 : Math.round((v - lo) * 255 / (hi - lo)); }
      if (o.mono) for (let i = 0; i < px.length; i += 4) { const v = (px[i] + px[i + 1] + px[i + 2]) / 3 < 160 ? 0 : 255; px[i] = px[i + 1] = px[i + 2] = v; }
    }
    dx.putImageData(img, 0, 0);
    const jpg = await new Promise(r => d.toBlob(b => b.arrayBuffer().then(a => r(new Uint8Array(a))), 'image/jpeg', o.mono ? 0.7 : 0.82));
    const im = await out.embedJpg(jpg); const pg = out.addPage([base.width, base.height]); pg.drawImage(im, { x: 0, y: 0, width: base.width, height: base.height });
  }
  out.setProducer('LetsConvertPDF');
  const turned = angles.filter(a => Math.abs(a) >= 0.2);
  return { bytes: await out.save(), angles, note: `Cleaned ${angles.length} page${angles.length === 1 ? '' : 's'}${turned.length ? `; straightened ${turned.length} (up to ${Math.max(...turned.map(Math.abs))}°)` : '; none needed straightening'}. Run OCR PDF next to make the text searchable.` };
}

function CleanScanPanel({ config, set }) {
  const ch = k => e => set(c => ({ ...c, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  return (
    <div className="space-y-2">
      {[['deskew', 'Straighten tilted pages (deskew)'], ['whiten', 'Whiten a grey or yellowed background'], ['borders', 'Remove dark scanner edges']].map(([k, l]) => (
        <label key={k} className="flex items-center gap-2 text-sm" style={{color:'var(--text)'}}><input type="checkbox" checked={config[k] !== false} onChange={ch(k)}/>{l}</label>))}
      <label className="flex items-center gap-2 text-sm" style={{color:'var(--text)'}}><input type="checkbox" checked={!!config.mono} onChange={ch('mono')}/>Black and white only (smallest file)</label>
      <label className="flex items-center gap-2 text-sm" style={{color:'var(--text)'}}>Quality
        <select className="inp w-auto py-1" value={config.quality || 'normal'} onChange={ch('quality')}><option value="normal">Normal (200 dpi)</option><option value="high">High (300 dpi)</option></select></label>
    </div>
  );
}

/* ───────────── Bookmark editor ───────────── */
async function readBookmarks(file) {
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await readFileAsArrayBuffer(file)) }).promise;
  const outline = await pdf.getOutline().catch(() => null) || [];
  const list = [];
  const walk = async (items, level) => {
    for (const it of items) {
      let page = 1;
      try { const dest = typeof it.dest === 'string' ? await pdf.getDestination(it.dest) : it.dest; if (dest && dest[0]) page = (typeof dest[0] === 'object' ? await pdf.getPageIndex(dest[0]) : dest[0]) + 1; } catch {}
      list.push({ title: it.title || '', page, level: Math.min(level, 3) });
      if (it.items && it.items.length) await walk(it.items, level + 1);
    }
  };
  await walk(outline, 0);
  return { list, pages: pdf.numPages };
}

/** Headings guess: lines noticeably larger (or bold) than body text, short, top-ish. */
async function guessHeadings(file) {
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await readFileAsArrayBuffer(file)) }).promise;
  const lines = [];
  for (let p = 1; p <= Math.min(pdf.numPages, 300); p++) {
    const tc = await (await pdf.getPage(p)).getTextContent();
    const rows = new Map();
    for (const it of tc.items) { if (!it.str.trim()) continue; const y = Math.round(it.transform[5]); const size = Math.hypot(it.transform[2], it.transform[3]); const r = rows.get(y) || { t: '', size: 0, bold: true, page: p, y }; r.t += it.str; r.size = Math.max(r.size, size); r.bold = r.bold && /bold|black|heavy/i.test(it.fontName || ''); rows.set(y, r); }
    lines.push(...rows.values());
  }
  const sizes = lines.map(l => Math.round(l.size)).sort((a, b) => a - b); const body = sizes[Math.floor(sizes.length / 2)] || 10;
  const cand = lines.filter(l => l.t.trim().length >= 3 && l.t.trim().length <= 90 && /\p{L}/u.test(l.t) && (l.size >= body * 1.25 || (l.bold && l.size >= body * 1.05)));
  const levels = [...new Set(cand.map(l => Math.round(l.size)))].sort((a, b) => b - a).slice(0, 3);
  return cand.filter(l => levels.includes(Math.round(l.size))).slice(0, 200).map(l => ({ title: l.t.trim().replace(/\s+/g, ' '), page: l.page, level: levels.indexOf(Math.round(l.size)) }));
}

async function writeBookmarks(file, list) {
  const { PDFDocument, PDFName, PDFString, PDFNumber, PDFNull } = PDFLib;
  const doc = await PDFDocument.load(await readFileAsArrayBuffer(file));
  const ctx = doc.context; const pages = doc.getPages();
  doc.catalog.delete(PDFName.of('Outlines'));
  if (!list.length) return doc.save();
  const rootRef = ctx.nextRef();
  const refs = list.map(() => ctx.nextRef());
  const parentOf = list.map((b, i) => { for (let j = i - 1; j >= 0; j--) if (list[j].level < b.level) return j; return -1; });
  const kids = i => list.map((_, k) => k).filter(k => parentOf[k] === i);
  const countOf = i => kids(i).reduce((n, k) => n + 1 + countOf(k), 0);
  list.forEach((b, i) => {
    const sib = kids(parentOf[i]); const at = sib.indexOf(i); const ch = kids(i);
    const pg = pages[Math.min(Math.max(1, b.page), pages.length) - 1];
    const d = { Title: PDFString.of(b.title || 'Untitled'), Parent: parentOf[i] < 0 ? rootRef : refs[parentOf[i]], Dest: ctx.obj([pg.ref, PDFName.of('XYZ'), PDFNull, PDFNull, PDFNull]) };
    if (at > 0) d.Prev = refs[sib[at - 1]]; if (at < sib.length - 1) d.Next = refs[sib[at + 1]];
    if (ch.length) { d.First = refs[ch[0]]; d.Last = refs[ch[ch.length - 1]]; d.Count = PDFNumber.of(-countOf(i)); }
    ctx.assign(refs[i], ctx.obj(d));
  });
  const top = kids(-1);
  ctx.assign(rootRef, ctx.obj({ Type: 'Outlines', First: refs[top[0]], Last: refs[top[top.length - 1]], Count: PDFNumber.of(list.length) }));
  doc.catalog.set(PDFName.of('Outlines'), rootRef);
  doc.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
  return doc.save();
}

function BookmarkPanel({ file, config, set }) {
  const [pages, setPages] = useState(0); const [busy, setBusy] = useState(true); const [msg, setMsg] = useState('');
  const list = config.bookmarks || [];
  const setList = fn => set(c => ({ ...c, bookmarks: fn(c.bookmarks || []) }));
  useEffect(() => { let live = true; setBusy(true); readBookmarks(file).then(r => { if (!live) return; setPages(r.pages); set(c => ({ ...c, bookmarks: r.list })); setMsg(r.list.length ? `Found ${r.list.length} bookmark${r.list.length === 1 ? '' : 's'}.` : 'This PDF has no bookmarks yet.'); }).catch(() => setMsg('Could not read bookmarks.')).finally(() => live && setBusy(false)); return () => { live = false; }; }, [file]);
  const auto = async () => { setBusy(true); try { const g = await guessHeadings(file); setList(() => g); setMsg(g.length ? `Made ${g.length} bookmarks from the headings. Check and edit them.` : 'No headings were found (scanned pages need OCR first).'); } catch { setMsg('Could not read the headings.'); } setBusy(false); };
  const upd = (i, k, v) => setList(l => l.map((b, j) => j === i ? { ...b, [k]: v } : b));
  if (busy) return <p className="text-sm" style={{color:'var(--muted)'}}>Reading bookmarks…</p>;
  return (
    <div className="space-y-3" data-testid="bookmarks">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs flex-1" style={{color:'var(--muted)'}} aria-live="polite">{msg}</p>
        <button onClick={auto} className="px-3 py-1.5 rounded-lg text-xs" style={{background:'var(--bg-input)',border:'1px solid var(--border-s)',color:'var(--text)'}}>Make from headings</button>
        <button onClick={() => setList(l => [...l, { title: 'New bookmark', page: 1, level: 0 }])} className="px-3 py-1.5 rounded-lg text-xs text-white" style={{background:'#2563EB'}}>+ Add</button>
        {list.length > 0 && <button onClick={() => setList(() => [])} className="px-3 py-1.5 rounded-lg text-xs text-red-400">Remove all</button>}
      </div>
      <ol className="space-y-1.5 max-h-96 overflow-y-auto">
        {list.map((b, i) => (
          <li key={i} className="flex items-center gap-1.5" style={{paddingLeft: b.level * 18}}>
            <button onClick={() => upd(i, 'level', Math.max(0, b.level - 1))} disabled={!b.level} className="px-1 disabled:opacity-30" style={{color:'var(--muted)'}} aria-label="Outdent">‹</button>
            <button onClick={() => upd(i, 'level', Math.min(3, b.level + 1, i ? list[i - 1].level + 1 : 0))} className="px-1" style={{color:'var(--muted)'}} aria-label="Indent">›</button>
            <input className="inp py-1 text-sm flex-1" value={b.title} onChange={e => upd(i, 'title', e.target.value)} aria-label={`Bookmark ${i + 1} title`}/>
            <span className="text-xs" style={{color:'var(--muted)'}}>p.</span>
            <input className="inp py-1 text-sm w-16" type="number" min="1" max={pages} value={b.page} onChange={e => upd(i, 'page', parseInt(e.target.value) || 1)} aria-label={`Bookmark ${i + 1} page`}/>
            <button disabled={!i} onClick={() => setList(l => { const n = [...l]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })} className="px-1 disabled:opacity-30" style={{color:'var(--muted)'}} aria-label="Move up">↑</button>
            <button onClick={() => setList(l => l.filter((_, j) => j !== i))} className="px-1 text-red-400" aria-label="Delete bookmark">✕</button>
          </li>))}
      </ol>
    </div>
  );
}

/* ───────────── Read aloud ───────────── */
function ReadAloudWorkspace({ file, onError }) {
  const [pages, setPages] = useState(null);
  const [voices, setVoices] = useState([]); const [voice, setVoice] = useState('');
  const [rate, setRate] = useState(1); const [page, setPage] = useState(1);
  const [playing, setPlaying] = useState(false); const [sent, setSent] = useState(-1);
  const strict = (window.LCP_STRICT && window.LCP_STRICT.on) || false;
  const stopRef = useRef(false);
  useEffect(() => { LCP.extractText(file).then(r => setPages(r.pages)).catch(e => { setPages([]); onError(e); }); return () => { stopRef.current = true; speechSynthesis.cancel(); }; }, [file]);
  useEffect(() => {
    const load = () => { const v = speechSynthesis.getVoices(); const list = v.filter(x => !strict || x.localService); setVoices(list); if (!voice && list.length) { const local = list.find(x => x.localService && x.lang.startsWith((navigator.language || 'en').slice(0, 2))) || list.find(x => x.localService) || list[0]; setVoice(local.name); } };
    load(); speechSynthesis.addEventListener('voiceschanged', load); return () => speechSynthesis.removeEventListener('voiceschanged', load);
  }, [strict]);
  const sentences = useMemo(() => pages && pages[page - 1] ? (pages[page - 1].replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*\s*/g) || []).map(s => s.trim()).filter(Boolean) : [], [pages, page]);
  const v = voices.find(x => x.name === voice);
  const play = async (from = 0) => {
    speechSynthesis.cancel(); stopRef.current = false; setPlaying(true);
    let p = page, list = sentences, i = from;
    while (!stopRef.current) {
      if (i >= list.length) { if (p >= pages.length) break; p++; setPage(p); list = (pages[p - 1].replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*\s*/g) || []).map(s => s.trim()).filter(Boolean); i = 0; continue; }
      setSent(i);
      await new Promise(res => { const u = new SpeechSynthesisUtterance(list[i]); if (v) { u.voice = v; u.lang = v.lang; } u.rate = rate; u.onend = res; u.onerror = res; speechSynthesis.speak(u); });
      i++;
    }
    setPlaying(false); setSent(-1);
  };
  const stop = () => { stopRef.current = true; speechSynthesis.cancel(); setPlaying(false); setSent(-1); };
  if (!('speechSynthesis' in window)) return <div className="card p-5 text-sm" style={{color:'var(--text)'}}>This browser cannot read text aloud.</div>;
  if (!pages) return <div className="card p-10 text-center"><div className="w-8 h-8 mx-auto border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"/><p style={{color:'var(--text)'}}>Reading the text on this device…</p></div>;
  if (!pages.join('').trim()) return <div className="card p-5 text-sm" style={{color:'var(--text)'}}>No text found. If this is a scan, run OCR PDF first.</div>;
  return (
    <div className="space-y-3" data-testid="readaloud">
      <div className="card p-4 flex flex-wrap items-center gap-2">
        <button onClick={() => playing ? stop() : play(Math.max(0, sent))} className="px-4 py-2 rounded-xl text-sm font-bold text-white" style={{background:'#2563EB'}} aria-label={playing ? 'Stop' : 'Play'}>{playing ? '■ Stop' : '▶ Read aloud'}</button>
        <select className="inp w-auto py-1.5 text-xs" value={voice} onChange={e => setVoice(e.target.value)} aria-label="Voice">
          {voices.map(x => <option key={x.name} value={x.name}>{x.name} ({x.lang}){x.localService ? '' : ' · online'}</option>)}
        </select>
        <label className="text-xs flex items-center gap-1" style={{color:'var(--muted)'}}>Speed <input type="range" min="0.6" max="2" step="0.1" value={rate} onChange={e => setRate(parseFloat(e.target.value))} aria-label="Speed"/> {rate.toFixed(1)}×</label>
        <span className="text-xs ml-auto flex items-center gap-1" style={{color:'var(--muted)'}}>
          <button onClick={() => { stop(); setPage(p => Math.max(1, p - 1)); }} disabled={page <= 1} className="px-2 disabled:opacity-30" aria-label="Previous page">‹</button>
          Page {page} of {pages.length}
          <button onClick={() => { stop(); setPage(p => Math.min(pages.length, p + 1)); }} disabled={page >= pages.length} className="px-2 disabled:opacity-30" aria-label="Next page">›</button></span>
      </div>
      {v && !v.localService && <p className="text-xs" style={{color:'var(--c-amber)'}}>This voice is online: your browser sends the text to its maker (for example Google or Microsoft) to speak it. Pick a voice without “online” to keep the text on this device.</p>}
      <div className="card p-4 text-sm leading-relaxed max-h-[50vh] overflow-y-auto" style={{color:'var(--text)'}}>
        {sentences.map((s, i) => <span key={i} onClick={() => play(i)} className="cursor-pointer rounded" style={{background: i === sent ? 'rgba(250,204,21,0.35)' : 'transparent'}}>{s} </span>)}
      </div>
      <p className="text-[11px]" style={{color:'var(--subtle)'}}>Uses the voices built into your device. Click any sentence to start from there.</p>
    </div>
  );
}

async function runToolR6(id, files, config, ui = {}) {
  const f = files[0];
  switch (id) {
    case 'digisign': {
      const r = await signPdf(f, config, ui);
      return { bytes: r.bytes, name: f.name.replace(/\.pdf$/i, '') + '_signed.pdf', note: `Signed by ${r.signer}${r.selfSigned ? ' with a self-signed certificate' : `, certificate issued by ${r.issuer}`}. Open it in Adobe Acrobat to see the signature panel.` };
    }
    case 'cleanscan': { const r = await cleanScan(f, config, ui); return { bytes: r.bytes, name: `clean_${f.name}`, note: r.note }; }
    case 'bookmarks': { const list = (config.bookmarks || []).filter(b => b.title.trim()); return { bytes: await writeBookmarks(f, list), name: `bookmarked_${f.name}`, note: list.length ? `Saved ${list.length} bookmark${list.length === 1 ? '' : 's'}.` : 'Removed all bookmarks.' }; }
    default: return null;
  }
}
