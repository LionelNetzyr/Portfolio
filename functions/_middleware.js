// Cloudflare Pages middleware — edge hardening for a static SPA.
//
// The site has no WordPress, no dotfiles, no server config and no /wp-admin:
// every path matched below is a bot probe (see Cloudflare Analytics → "Top
// paths": /wp-config.php.save, /settings.yml, /key.json, /.docker/config.json,
// /.bash_history, …). Answering 403 instead of the 404 page keeps scanners from
// getting a "real" response and cuts bandwidth before the asset layer.
//
// Legitimate routes are untouched: anything not matched falls through to
// context.next(), so the prerendered static HTML / 404 behaviour is preserved.

const BLOCKED_PATHS = [
  '/wp-',
  '/xmlrpc.php',
  '/phpmyadmin',
  '/phpinfo',
  '/.env',
  '/.git',
  '/.svn',
  '/.aws',
  '/.docker',
  '/.ssh',
  '/.bash_history',
  '/.ds_store',
  '/.htaccess',
  '/vendor/',
  '/key.json',
  '/settings.yml',
  '/database.json',
  '/database.yml',
  '/parameters.yml',
  '/config.json',
  '/actuator',
  '/server-status',
  '/cgi-bin/',
  '/telescope',
];

const SCANNER_UAS = [
  'python-requests',
  'python-urllib',
  'curl/',
  'wget',
  'go-http-client',
  'libwww-perl',
  'scrapy',
  'zgrab',
  'masscan',
  'nmap',
  'nuclei',
  'httpx',
  'nikto',
  'sqlmap',
  'gobuster',
  'dirbuster',
  'wpscan',
];

export async function onRequest(context) {
  const { request, next } = context;

  let path = '';
  try {
    path = new URL(request.url).pathname.toLowerCase();
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  const ua = (request.headers.get('user-agent') || '').toLowerCase();

  const blockedPath = BLOCKED_PATHS.some((p) => path.includes(p));
  const blockedUa = SCANNER_UAS.some((s) => ua.includes(s));

  if (blockedPath || blockedUa) {
    return new Response('Forbidden', {
      status: 403,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  }

  return next();
}
