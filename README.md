# Kọ́lé Architects website

## Build
    npm install
    python3 render.py      # only after changing the 3D models (needs Playwright)
    node build.mjs         # writes dist/ (deploy this) and preview/ (single-file copy)

## Before launch: replace the sample details in src/firm.mjs
All contacts, the principal architect and the address are samples for a fictional studio.
- Replace email, phone, WhatsApp, address, hours, principal architect and ARCON registration number
- Set sample to false (this turns on email and WhatsApp links and removes the footer notice)
- siteUrl (your domain), for canonical links, social image and sitemap
- formEndpoint (and accessKey if used). Until set, the brief form says it has NOT been sent. Send a real test brief afterwards.

## Confirm or replace
- All copy, services, stages and FAQ answers (src/data.mjs, src/pages.mjs)
- Room sizes and default setbacks in the plot checker (assumptions, not planning rules)
- The three project studies are labelled unbuilt. Replace with real projects and photographs when available.
- Privacy notice: name the form service, confirm the 12-month retention period and have it reviewed
- Check the firm name is available to register and use.

No server is needed to host `dist/`.
