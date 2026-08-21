export function getInitialLogoSvg(name = 'A') {
  const cleanName = (name || '').trim().replace(/^https?:\/\//, '').replace(/^www\./, '');
  const char = (cleanName.charAt(0) || 'A').toUpperCase();
  return `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect width='100' height='100' rx='24' fill='url(%23g)'/><text x='50%25' y='54%25' dominant-baseline='central' text-anchor='middle' fill='%23ffffff' font-family='system-ui, -apple-system, sans-serif' font-size='58' font-weight='900'>${char}</text><defs><linearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%2338BDF8'/><stop offset='50%25' stop-color='%23818CF8'/><stop offset='100%25' stop-color='%23C084FC'/></linearGradient></defs></svg>`;
}
