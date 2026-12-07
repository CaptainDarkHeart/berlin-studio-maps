// Easter egg (idea: Beto). Turns the studio map into a "best döner in Berlin" map.
// Triggers: Konami code, typing "doner"/"döner" anywhere outside a text field,
// or searching "döner"/"doner"/"kebab" in the studio search box. Esc or the banner button exits.
// Shops: named in Berlin döner round-ups (berlin.de, Top10 Berlin, Tasting Table, The Berliner,
// Falstaff); address and coordinates taken from OpenStreetMap (checked 2026-12-07).

export const DONER_SHOPS = [
  { name: "Mustafa's Gemüse Kebap", addr: 'Mehringdamm 32, Kreuzberg', lat: 52.49345, lng: 13.38852, note: "Berlin's most famous Gemüse Kebap. Expect a queue." },
  { name: 'Rüyam Gemüse Kebab', addr: 'Hauptstraße 36, Schöneberg', lat: 52.48454, lng: 13.35241, note: "The Gemüse Kebab without Mustafa's queue." },
  { name: 'Hasir', addr: 'Adalbertstraße 10, Kreuzberg', lat: 52.50090, lng: 13.41919, note: 'The historic Kreuzberg original of the Hasir group.' },
  { name: 'Doyum Grillhaus', addr: 'Admiralstraße 36, Kreuzberg', lat: 52.49817, lng: 13.41743, note: 'Kotti classic. Damn good döner.' },
  { name: 'Tadim', addr: 'Adalbertstraße, Kreuzberg', lat: 52.49974, lng: 13.41781, note: 'For people who take döner seriously. Cash only.' },
  { name: 'Imren Grill', addr: 'Boppstraße 10, Kreuzberg', lat: 52.49049, lng: 13.42294, note: 'Local favourite with branches across Kreuzberg and Neukölln.' },
  { name: 'Best Gemüse Kebap', addr: 'Boddinstraße, Neukölln', lat: 52.48106, lng: 13.43454, note: 'Neukölln döner culture since 1989.' },
  { name: 'Rosenthaler Grill und Schlemmerbuffet', addr: 'Torstraße 125, Mitte', lat: 52.52984, lng: 13.40081, note: 'Go for the veal döner.' },
  { name: 'Kebap with Attitude', addr: 'Gipsstraße 2, Mitte', lat: 52.52724, lng: 13.39913, note: 'Craft döner. Try the Truffel Delüks.' },
  { name: 'The Steak Döner', addr: 'Spandauer Straße 4, Mitte', lat: 52.52054, lng: 13.40464, note: 'Beef steak on the spit.' },
  { name: 'Meraba', addr: 'Greifswalder Straße 31, Prenzlauer Berg', lat: 52.53269, lng: 13.42946, note: 'Organic döner with certified Neuland meat.' },
  { name: 'Vöner', addr: 'Boxhagener Straße 56, Friedrichshain', lat: 52.50673, lng: 13.46873, note: 'Vegan döner.' },
  { name: 'Deluxe of Berlin', addr: 'Kiefholzstraße 173, Treptow', lat: 52.46731, lng: 13.48437, note: 'Generous portions.' },
];

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const SEARCH_TRIGGERS = ['döner', 'doner', 'döner kebab', 'doner kebab', 'kebab', 'kebap', 'dürüm', 'durum'];

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function isDonerSearch(val: string) {
  return SEARCH_TRIGGERS.includes(val.trim().toLowerCase());
}

export function initDonerEgg(opts: { map: any; L: any; hideStudios: () => void; showStudios: () => void }) {
  const { map, L } = opts;
  let layer: any = null;
  let banner: HTMLElement | null = null;
  const logos = Array.from(document.querySelectorAll('.logo h1')) as HTMLElement[];
  const logoText = logos.map(h => h.textContent);

  const icon = L.divIcon({
    className: '', iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -16],
    html: '<div style="width:34px;height:34px;border-radius:50%;background:#fff7ed;border:2px solid #ea580c;display:flex;align-items:center;justify-content:center;font-size:19px;line-height:1;box-shadow:0 2px 6px rgba(0,0,0,0.25);cursor:pointer">🥙</div>',
  });

  function on() {
    if (layer) return;
    document.getElementById('detail-close')?.dispatchEvent(new MouseEvent('click'));
    opts.hideStudios();
    layer = L.layerGroup(DONER_SHOPS.map(s => {
      const q = encodeURIComponent(`${s.name}, ${s.addr}, Berlin`);
      return L.marker([s.lat, s.lng], { icon }).bindPopup(
        `<div style="font-family:var(--sans,system-ui);min-width:180px"><strong style="font-size:14px">${esc(s.name)}</strong>` +
        `<div style="font-size:12px;opacity:0.7;margin:2px 0 6px">${esc(s.addr)}</div>` +
        `<div style="font-size:13px;margin-bottom:8px">${esc(s.note)}</div>` +
        `<a href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener" style="font-size:12px;color:#ea580c">Directions →</a></div>`
      );
    })).addTo(map);
    map.flyToBounds(L.latLngBounds(DONER_SHOPS.map(s => [s.lat, s.lng])).pad(0.15), { duration: 1.2 });
    logos.forEach(h => (h.textContent = 'BERLIN DÖNER'));
    document.documentElement.classList.add('doner-mode');

    banner = document.createElement('div');
    banner.setAttribute('role', 'status');
    banner.style.cssText = 'position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:1000;background:#ea580c;color:#fff;font-family:var(--mono,monospace);font-size:12px;letter-spacing:0.04em;padding:8px 10px 8px 14px;border-radius:999px;display:flex;gap:12px;align-items:center;box-shadow:0 4px 14px rgba(0,0,0,0.25);white-space:nowrap;max-width:calc(100% - 24px)';
    banner.innerHTML = `<span>🥙 BEST DÖNER IN BERLIN${window.innerWidth > 600 ? ` · ${DONER_SHOPS.length} spots` : ''}</span>` +
      `<button type="button" style="background:#fff;color:#ea580c;border:0;border-radius:999px;padding:4px 10px;font:inherit;cursor:pointer">${window.innerWidth > 600 ? 'Back to studios' : 'Exit'}</button>`;
    banner.querySelector('button')!.addEventListener('click', off);
    map.getContainer().parentElement!.appendChild(banner);
  }

  function off() {
    if (!layer) return;
    map.removeLayer(layer);
    layer = null;
    banner?.remove();
    banner = null;
    logos.forEach((h, i) => (h.textContent = logoText[i]));
    document.documentElement.classList.remove('doner-mode');
    opts.showStudios();
  }

  let konamiPos = 0;
  let typed = '';
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && layer) { off(); return; }
    const t = e.target as HTMLElement;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konamiPos = k === KONAMI[konamiPos] ? konamiPos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (konamiPos === KONAMI.length) { konamiPos = 0; layer ? off() : on(); return; }
    if (e.key.length === 1) {
      typed = (typed + k).slice(-6);
      if (/d[öo]ner$/.test(typed)) { typed = ''; layer ? off() : on(); }
    }
  });

  return { on, off, active: () => !!layer };
}
