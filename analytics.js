// Privacy-first, cookie-free web analytics (Cloudflare Web Analytics).
// Free setup (~1 min): dash.cloudflare.com -> Analytics & Logs -> Web Analytics
// -> Add site (ccesta.thechrisxc.com) -> paste the token below and re-deploy.
const CF_BEACON_TOKEN = '';
if (CF_BEACON_TOKEN && /^https?:$/.test(location.protocol)) {
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_BEACON_TOKEN }));
  document.head.appendChild(s);
}
