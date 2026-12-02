# Launch checklist — updated 18 November 2026

**Release target: an allowlisted, creator-led pilot. Not yet verified for public launch.**

[BACKLOG.md](./BACKLOG.md) is the current source for implementation and release work. [The audit](./AUDIT-2026-10-09.md) records the pre-fix findings and scope. Local completion does not establish production deployment or real email delivery.

The website is live at **https://usandabout.com/** on Cloudflare Workers. The `www` hostname redirects to the primary domain. Deployment `e8b73354-0799-48c1-9bd0-2dffd07ca160` includes the Us & About branding, variable typography, wider venue map, activity illustrations and updated search metadata. HTTPS, the friendship illustration, public API health, Dublin discovery and the event editor were checked live on 18 November. No database migrations were pending. The discovery feed had no reviewed upcoming listings.

For deployment, build the website and run `npx wrangler deploy --config worker/wrangler.jsonc --keep-vars`. A temporary build directory can be supplied with `--assets`. Keep `PUBLIC_ORIGIN` set to `https://usandabout.com` so newsletter and confirmation links use the launch domain. `RESEND_API_KEY` and `EMAIL_FROM` are configured as Worker secrets. The creator confirmed receipt of the fresh code and successful sign-in on the new domain on 18 November. This verifies sign-in delivery for her account; newsletter and RSVP delivery remain separate checks.

Beta sign-in follow-up on 18 November: deployment `64fbfbc8-2990-47e3-bd39-b8d3e2fbc5de` removes the silent code-length button lock, reads autofilled values on submission, accepts formatted/mobile digits and separates resending from changing email. The website wordmark now identifies the beta; sign-in explains passwordless access and invited-host publishing. Sign-in emails have branded HTML and plain-text alternatives, copyable digits, expiry and newest-code guidance. A local browser journey reached the organiser dashboard with a spaced code; incomplete codes displayed an inline error. All 76 unit checks and four isolated integration journeys pass. A live code request for the creator was accepted by the email provider, and she subsequently confirmed successful sign-in in the open Chrome tab. This is user-confirmed production verification for her account. No migration or host-access expansion was needed.

## Implementation

- [x] Local personal planning without login; explicit account-scoped sync and a confirmation step.
- [x] Dashboard friends/notes/ideas, correct planner handoffs, consistent draft defaults and URL navigation.
- [x] Host sign-in, single events, recurring series, private invitations, capacity/plus-ones, waitlist promotion, editing and cancellation.
- [x] Discovery review queue, manual event additions, separately confirmed newsletter consent, weekly drafts and organiser approval before sending.
- [x] Support/data-request pages, signed email callbacks and delivery suppression implementation.
- [x] Local regression checks, isolated backend integration journeys and temporary production build.

## Configuration evidence

- [x] RESEND_API_KEY and EMAIL_FROM exist; a real sign-in code was received earlier.
- [x] Production health endpoint responded at audit time.
- [x] Enable a permitted live source and populate reviewed listings. Dublin.ie enabled; real queue collected three candidates, all three manually reviewed and published after a classifier correction. Ticketmaster remains optional.
- [ ] Register the production Resend webhook and configure its signing secret. RESEND_WEBHOOK_SECRET was absent at audit time.
- [x] Apply migrations through 0013 and deploy frontend/Worker to both custom domains. Live health, matching assets and anonymous host protection checked. [Activation evidence](./LAUNCH-2026-10-25.md).

## Required live verification

- [ ] Real host → single event/series → private invite → guest RSVP/plus-one/waitlist → edit/cancel email → calendar export, including the phone guest UI.
- [ ] Approved test newsletter → subscribe/confirm → delivery callback → add to plan → unsubscribe/deletion.
- [ ] Two-browser sync, account changes on a shared browser, conflict resolution and backup recovery.
- [ ] Operator/contact, retention/deletion procedure, support owner, failure alerts and restore drill confirmed.
- [ ] Host allowlisting remains the advertised pilot scope. Public organiser signup is not implemented.

The scheduled collector queues candidates; approval remains mandatory before public listing or newsletter sending. Ticketmaster does not cover every independent class, retreat or community event. No listing guarantees safety, accessibility, availability or a booking.

Partial live checks completed on 25 October: creator inbox received sign-in and newsletter confirmation messages, newsletter preferences/unsubscribe/deletion worked with no subscriber remaining, public discovery filters and event-to-plan handoff worked, and a local-first friend plan retained its date/venue/guest after reload at phone widths. A private backup restored into a separate local database with integrity OK and no foreign-key violations. These checks do not close the remaining authenticated event, edition, callback, sync, physical-device and operational-owner requirements above.

After implementation checks, re-run a focused browser audit and complete these live checks before declaring the pilot ready.

2 December: public sample planners are now read-only; invitation covers support matching, manual selection and text-only output; publication prerequisites have working next actions and sign-in resumes the draft. Migration 0014 applied remotely. A complete isolated local host publish journey passed with 80 unit checks and four backend integration journeys; this does not close the required real guest-mail or newsletter delivery checks above. See [change verification](./INVITATION-COVERS-2026-12-02.md).
