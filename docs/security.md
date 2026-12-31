# Security and deployment

ProfileForge AI is a demonstration application, not a multi-tenant production service.

## Threat boundaries

- The analysis endpoint accepts untrusted profile and job text. The AI prompt treats both as data; generated claims still require human verification.
- Gemini credentials and LinkedIn client secrets belong exclusively in the backend environment.
- The API restricts cross-origin browser access, but CORS is **not** an authentication mechanism and does not stop direct API requests.
- Analysis is subject to a per-peer, in-memory fixed-window limiter (10 requests per minute by default, with a bounded peer map) to reduce accidental or opportunistic abuse. This is not a distributed quota or a substitute for authentication.
- The server deliberately does not enable Express `trust proxy`: user-supplied `X-Forwarded-For` cannot change the limiter identity. Behind a reverse proxy, multiple users may share one bucket. Before production deployment, configure a trusted ingress, centralized per-identity limits, and abuse monitoring.
- Requests exceeding the size limit return HTTP 413. Analysis has a 60-second API deadline; disconnected clients trigger an abort signal. Google documents SDK cancellation as client-side only, so provider processing and billing may continue. API responses are non-cacheable. Failed provider requests do not expose provider exception messages.
- No application database stores profiles. Live input is sent to the external Gemini provider only when users submit the analysis form. Review the provider's applicable data policies.

## Before public deployment

Add authenticated users, distributed request quotas, CSRF/session protections where applicable, explicit cost budgets, ingress timeouts, structured logging without personal data, secret rotation, and automated dependency vulnerability review. Configure HTTPS, a strict deployment-specific CORS origin, and server-side host/ingress protections. Run the test and build checks from CI for every PR.
