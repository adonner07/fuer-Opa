const $ = id => document.getElementById(id);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Umschlag öffnen ---------- */
$('karte').inert = true;
$('oeffnen').addEventListener('click', () => {
  document.documentElement.classList.remove('zu');
  $('karte').inert = false;
  $('huelle').inert = true;
  scrollTo(0, 0);
  setTimeout(() => $('titel').focus({ preventScroll: true }), ruhig.matches ? 0 : 1300);
}, { once: true });

/* ---------- Auswahl: erscheint auf dem Gutschein und bleibt gespeichert ---------- */
const SPEICHER = 'einladung-opa';
const wunsch = $('wunsch');

function gewaehlt() {
  if ($('wahl-ueberraschung').checked) return 'Überrascht mich!';
  return $('wahl-wunsch').checked ? wunsch.value.trim() : '';
}

function aktualisieren() {
  const wahl = gewaehlt();
  $('wohin').textContent = wahl || 'Das entscheidest du';
  $('wohin').classList.toggle('leer', !wahl);
  $('antwort').hidden = !wahl;
  $('meldung').textContent = '';

  const text = encodeURIComponent(antwortText());
  $('whatsapp').href = `https://wa.me/?text=${text}`;
  $('email').href = `mailto:?subject=${encodeURIComponent('Unser gemeinsames Essen')}&body=${text}`;

  try {
    const art = document.querySelector('[name=wahl]:checked')?.value;
    localStorage.setItem(SPEICHER, JSON.stringify({ art, wunsch: wunsch.value }));
  } catch { /* Ohne Speicher funktioniert die Einladung trotzdem. */ }
}

function antwortText() {
  const antwort = $('wahl-ueberraschung').checked
    ? 'Bei der Restaurantwahl sage ich: Überrascht mich!'
    : `Mein Restaurantwunsch: ${gewaehlt()}`;
  return `Vielen Dank für eure Einladung zum Essen!\n${antwort}\nEuer Opa`;
}

try {
  const alt = JSON.parse(localStorage.getItem(SPEICHER)) || {};
  wunsch.value = alt.wunsch || '';
  if (alt.art) $(`wahl-${alt.art}`).checked = true;
} catch { /* Noch nichts gespeichert. */ }

$('wahl-ueberraschung').addEventListener('change', aktualisieren);
$('wahl-wunsch').addEventListener('change', aktualisieren);
$('wahl-wunsch').addEventListener('click', () => wunsch.focus());
wunsch.addEventListener('pointerup', () => { $('wahl-wunsch').checked = true; aktualisieren(); });
wunsch.addEventListener('input', () => { $('wahl-wunsch').checked = true; aktualisieren(); });
$('auswahl').addEventListener('submit', e => e.preventDefault());
$('kopieren').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(antwortText());
    $('meldung').textContent = 'Kopiert! Du kannst den Text jetzt in eine Nachricht einfügen.';
  } catch {
    $('meldung').textContent = 'Das Kopieren hat leider nicht geklappt.';
  }
});
aktualisieren();

/* ---------- Leise fallender Schnee ---------- */
function schneien(canvas) {
  const stift = canvas.getContext('2d');
  let breite, hoehe, flocken, zuletzt = 0;

  function einrichten() {
    const dichte = Math.min(devicePixelRatio || 1, 2);
    breite = canvas.clientWidth;
    hoehe = canvas.clientHeight;
    canvas.width = breite * dichte;
    canvas.height = hoehe * dichte;
    stift.scale(dichte, dichte);
    const anzahl = Math.min(80, Math.round(breite * hoehe / 11000));
    flocken = Array.from({ length: anzahl }, () => ({
      x: Math.random() * breite, y: Math.random() * hoehe,
      r: 1 + Math.random() * 2.4, phase: Math.random() * 6.3,
    }));
    malen(0);
  }

  function malen(sekunden) {
    stift.clearRect(0, 0, breite, hoehe);
    stift.fillStyle = '#fff';
    for (const f of flocken) {
      f.y += (8 + f.r * 9) * sekunden;
      f.phase += .6 * sekunden;
      if (f.y > hoehe + 5) { f.y = -5; f.x = Math.random() * breite; }
      stift.globalAlpha = .25 + f.r * .18;
      stift.beginPath();
      stift.arc(f.x + Math.sin(f.phase) * 12, f.y, f.r, 0, 6.3);
      stift.fill();
    }
  }

  function takt(zeit) {
    if (!ruhig.matches) malen(Math.min((zeit - zuletzt) / 1000, .05));
    zuletzt = zeit;
    requestAnimationFrame(takt);
  }

  new ResizeObserver(einrichten).observe(canvas);
  einrichten();
  requestAnimationFrame(takt);
}
document.querySelectorAll('.schnee').forEach(schneien);
