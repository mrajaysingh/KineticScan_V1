# Security & Threat Model

## 1. Core Threat: Server-Side Request Forgery (SSRF)
The application accepts user-controlled URLs and fetches them. This creates a severe SSRF risk.

### Required SSRF Protections
- **Protocol Restriction**: Only allow `http://` and `https://`.
- **Target Normalization**: Normalize URLs and extract the domain before processing.
- **DNS Resolution Check**: Manually resolve the domain to its IP address before making an HTTP request.
- **IP Denylist**: Block the following:
  - `127.0.0.0/8` (Localhost)
  - `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (Private IPv4)
  - `169.254.169.254` (AWS metadata)
  - `::1` (IPv6 Loopback)
  - `fc00::/7` (Unique Local IPv6)
  - `fe80::/10` (Link-local IPv6)
- **Redirect Validation**: Intercept redirects. The destination of every redirect must be passed through the same IP denylist and DNS resolution checks.
- **DNS Rebinding Protection**: Pin the validated IP address for the HTTP connection rather than letting the underlying HTTP client re-resolve the hostname.

## 2. Resource Exhaustion & Denial of Service
- **Timeouts**: Enforce strict connection and read timeouts (e.g., 5-10 seconds per request, 120 seconds total scan).
- **Response Size Limits**: Stream responses and abort if the content exceeds a reasonable size (e.g., 2MB).
- **Concurrency Limits**: BullMQ workers must strictly limit concurrency to prevent the server from running out of memory, sockets, or CPU.
- **Rate Limiting**: Apply per-IP (user) and per-Target (domain) rate limits to prevent abuse of the scanner to DDoS third parties.

## 3. Public Scanner Abuse Protection
- **CAPTCHA**: Use Cloudflare Turnstile on the submission form.
- **Scan Caching**: If a domain was scanned recently (e.g., within 1 hour), return the cached result instead of initiating a new scan.
- **Target Blocking**: Maintain a blocklist of known dangerous or internal targets (e.g., `.gov` domains if restricted, or known honeypots).

## 4. Exposure Scanner Constraints
The TCP port scanner must only scan a highly constrained list of common ports (e.g., 21, 22, 23, 80, 443, 3306, 5432, 27017) to avoid acting as an unrestricted port scanner. Explicit user authorization terminology must be included in the Terms of Service.
