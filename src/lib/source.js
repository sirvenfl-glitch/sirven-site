// D'où vient le visiteur (« google.com », « linkedin ») : joint à sa demande. Ni cookie ni stockage.
export function source(search, referrer, host) {
  const q = new URLSearchParams(search);
  let s = q.get('utm_source') || q.get('src');
  if (!s) try { const h = new URL(referrer).hostname; if (h !== host) s = h.replace(/^www\./, '') } catch {}
  return (s || '').replace(/[^\w.-]/g, '').slice(0, 60);
}
