# Cloudflare WAF — Blokir bot scanner / credential harvesting

Situs `nsrl.web.id` adalah static SPA. Ia **tidak punya** `/wp-config.php`,
`/.env`, `/.git`, atau file config apa pun — tapi bot terus memindai path itu
(lihat Cloudflare Analytics: `Top paths` = `/wp-config.php.save`, `/settings.yml`,
`/key.json`, `/.docker/config.json`, `/.bash_history`, …).

Semua sudah mengembalikan 404 (tidak ada yang bocor), tapi tiap request tetap
memakan bandwidth & mengotori analytics. Tujuannya di sini **memangkasnya di edge**
sebelum menyentuh origin, bukan menambal celah (tidak ada celah).

Aturan di bawah dibuat via **Cloudflare Dashboard** (Security → WAF → Custom rules).
Versi gratis mengizinkan 5 custom rules; 3 rule di bawah sudah cukup.

---

## Rule 1 — Block common scanner paths (highest value)

**Expression:**
```
(http.request.uri.path contains "/wp-")
or (http.request.uri.path contains "/.env")
or (http.request.uri.path contains "/.git")
or (http.request.uri.path contains "/.aws")
or (http.request.uri.path contains "/.docker")
or (http.request.uri.path contains "/.ssh")
or (http.request.uri.path contains "/.bash_history")
or (http.request.uri.path contains "/.DS_Store")
or (http.request.uri.path contains "/xmlrpc.php")
or (http.request.uri.path contains "/phpmyadmin")
or (http.request.uri.path contains "/phpinfo")
or (http.request.uri.path contains "/vendor/")
or (http.request.uri.path contains "/config.json")
or (http.request.uri.path contains "/settings.yml")
or (http.request.uri.path contains "/database.json")
or (http.request.uri.path contains "/database.yml")
or (http.request.uri.path contains "/key.json")
or (http.request.uri.path contains "/parameters.yml")
or (http.request.uri.path contains "/actuator")
or (http.request.uri.path contains "/.well-known/security.txt") 
```
**Action:** Block
**Catatan:** hapus baris `.well-known/security.txt` jika nanti kamu memang mau
memasang security.txt.

---

## Rule 2 — Challenge non-browser user agents

**Expression:**
```
(lower(http.user_agent) contains "python-requests")
or (lower(http.user_agent) contains "curl/")
or (lower(http.user_agent) contains "wget")
or (lower(http.user_agent) contains "go-http-client")
or (lower(http.user_agent) contains "libwww-perl")
or (lower(http.user_agent) contains "scrapy")
or (lower(http.user_agent) contains "zgrab")
or (lower(http.user_agent) contains "masscan")
or (lower(http.user_agent) contains "nmap")
or (lower(http.user_agent) contains "httpx")
or (lower(http.user_agent) contains "nuclei")
```
**Action:** Managed Challenge (atau Block kalau traffic organik tetap bersih)

---

## Rule 3 — Rate limit request per IP

Gunakan **Security → WAF → Rate limiting rules** (Free plan: 1 rule).
- **If incoming requests match:** semua request ke `nsrl.web.id`
- **When rate exceeds:** 100 requests / 1 minute, per IP
- **Action:** Block selama 1 menit (atau Managed Challenge)

Ini yang paling efektif melawan IP seperti `103.26.177.135` (559 request)
dan `216.73.216.84` (368 request) dalam 24 jam — jauh di atas wajar untuk
manusia.

---

## Rule 4 (opsional) — Block datacenter ASN dengan reputasi buruk

Jika masih lolos, blokir ASN yang jelas bukan pengunjung manusia, mis.
`ip.geoip.asnum in {14061 16276 24940 51167 9009 212238}` (DigitalOcean,
OVH, Hetzner, Contabo, M247, Datacamp). **Uji dulu dengan "Log"** agar tidak
memblokir crawler sah (Googlebot dll. punya ASN sendiri).

---

## Cara pasang
1. Cloudflare Dashboard → pilih zone `nsrl.web.id`
2. **Security → WAF → Custom rules → Create rule**
3. Tempel expression di atas, pilih Action, **Deploy**
4. Pantau **Security → Events** selama 24 jam: pastikan tidak ada request
   pengunjung asli yang ikut terblokir.

## Verifikasi setelah aktif
```bash
# harus diblokir / challenge (bukan 404 biasa)
curl -sS -o /dev/null -w "%{http_code}\n" https://nsrl.web.id/.env
curl -sS -o /dev/null -w "%{http_code}\n" -A "python-requests/2.31" https://nsrl.web.id/
```
