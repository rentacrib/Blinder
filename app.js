const all = s => document.querySelectorAll(s);

all('nav button').forEach(btn => btn.onclick = () => {
  all('nav button').forEach(b => b.removeAttribute('aria-current'));
  btn.setAttribute('aria-current', 'page');
  all('main section').forEach(s => s.hidden = s.id !== btn.dataset.tab);
});

all('.choice').forEach(btn => btn.onclick = () => all('.choice').forEach(b => {
  b.classList.toggle('on', b === btn);
  b.setAttribute('aria-pressed', b === btn);
}));

document.getElementById('find').onclick = () => {
  document.getElementById('note').textContent = 'Matching is not built yet. It comes after sign-up.';
};

fetch(SUPABASE_URL + '/auth/v1/health', { headers: { apikey: SUPABASE_KEY } })
  .then(r => { if (!r.ok) throw new Error(r.status); return 'Server connected.'; })
  .catch(() => 'Cannot reach the server. Check config.js.')
  .then(t => document.getElementById('status').textContent = t);
