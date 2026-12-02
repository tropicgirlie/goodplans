# Example planners, invitation covers and publishing — 2 December 2026

The public Maya/Aoife cohort and “Start with your people” planner are read-only examples. “Make your own plan” opens a fresh dashboard draft without importing fictional people. Activity-card actions open the editor directly with the selected idea.

## Invitation artwork

The editor and organiser’s occurrence editor offer automatic matching, Time together, Lunch & dinner, Make something, Music & dancing, Around the city, A little escape, and No illustration. Automatic selection follows the title; a chosen cover takes precedence. Dinner/lunch/brunch/pizza use the new simple cut-paper dining illustration rather than the old coffee collage. Legacy drafts receive the same title-based correction. Original collage assets remain available in the repository but are no longer the default invitation artwork.

The cover identifier is validated by the Worker, stored in `events.cover_id`, returned to guests, and used by RSVP confirmation emails. Migration 0014 adds the column with `auto` as its default; no existing invitations are deleted. The text-only choice omits the image in both the invitation and receipt.

## Publishing

Drafts may remain undated and local. Publication requires a valid date/time, the host’s display name and an invited-host session. Instead of a disabled button, the draft shows a checklist and the next action: Add date & time, Add your name, or Sign in to publish. The first two focus the correct field; sign-in returns to the same draft. Native date/time values are read on submit so autofill commits are retained even without a React change event. Publishing access remains restricted to approved hosts.

Localhost now identifies itself as a local test preview and links to https://usandabout.com. Local demo invitations and email behavior are not production state.

## Verification

- 80 JavaScript unit checks and four isolated Worker/D1 integration journeys pass. Coverage includes legacy dining defaults, cover validation, persistence on anonymous reads and occurrence edits, text-only output, and RSVP email cover selection.
- Browser: read-only sample contains zero inputs/selects/buttons; fresh draft has no fictional guests; date/name correction focuses the requested field; exact date/time values persist; sign-in resumes the draft; the complete local open-invitation publish journey succeeds; text-only removes the cover.
- Production build uses a temporary output directory to preserve the creator’s existing `dist/index.html` edit. The `.claude/` and separate promotional-video work remain outside this change.

This verification does not replace the outstanding real guest email-delivery, newsletter callback, native-device and TestFlight release checks in the launch checklist.

Production: migration 0014 succeeded on 2 December. Worker version `0e4749ba-9258-45a2-a944-f59d8c3deea6` serves the final frontend and API at https://usandabout.com. Health reports production, the new WebP returns 200, and live browser inspection confirms the read-only example, fresh-draft handoff and full illustration library. No real account event was created or published during the live UI check. Screenshots: [example planner](./verification/2026-12-02/example-planner.jpg), [illustration choices](./verification/2026-12-02/illustration-choices.jpg).
