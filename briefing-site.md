# Briefing — Bayside Digital cinematic site

## Objective
Turn a visiting small-business owner into a message (email, WhatsApp or Facebook) about a website. Observable success: the visitor reaches the Contact page or taps a contact channel. No promised results.

## Audience
Owners of local shops, restaurants and food trucks, auto shops, lawn care and trades. Sariaya first, anywhere online. They first see the site on a phone, often from a shared link.

## Confirmed facts (source: bayside-digital/PRODUCT.md, src/data/site-config.ts)
- Name: Bayside Digital. Location: Sariaya. One person, direct. Fast turnaround. Phone-first builds.
- Voice: plain, direct, first person ("I build…"), talks about the owner's customers, not technology.
- Evidence: 4 concept demo sites (not paying clients): Tacos Las Amazonas, Yori Korean BBQ, 10/10 Lawn & Landscape, Speed Auto Repair.
- Process: Talk → Proof → Live.

## Pages and sections
| Page | Sections | Purpose | Action |
|---|---|---|---|
| Home | Cinematic opening (3 moments) · 01 Problem · 02 What I build · 03 Selected work · 04 Process · CTA | Owner recognises the lost-customer problem, sees the fix and the proof | Request a website |
| Work | Page head · 4 demos (desktop + phone screenshots, live link) | Show, don't claim | Open a live demo / contact |
| Services | Page head · 3 business types (first customer question, summary, includes) · Process | Owner sees their own kind of business | Request a website |
| About | Page head · How I work facts · Story placeholder | Trust in one direct person | Contact |
| Contact | Form · WhatsApp · Email · Facebook · What to send | Make contact easy | Send / message |

## Integrations
- Form → email via FormSubmit (or Web3Forms key). Success = activation email received, then submissions arrive. **Pending: destination email.** Until set, the form is shown but disabled with a "coming soon" note.
- WhatsApp floating button → wa.me link. **Pending: number.** Hidden until set.
- Facebook link. **Pending.**

## Constraints
No prices, no packages, no testimonials, no invented numbers, no mechanic photos. Static site, no backend. Not published by the builder.

## Pending items
| Item | Owner | Impact |
|---|---|---|
| WhatsApp number | Owner | Floating button hidden until added |
| Form email | Owner | Form disabled until added; first submission triggers FormSubmit activation email |
| Facebook page | Owner | Shows "Coming soon" |
| Logo | Owner | Name set in type until supplied |
| About story | Owner | Placeholder box shown |
| Hosting/domain | Owner | Site runs locally until published |

## Acceptance criteria
- 5 pages share header/footer, one h1 each, no horizontal scroll at 390px.
- Opening video scrubs smoothly both directions; text readable at all moments.
- No image shows a corner or border; all text inside panels.
- Course checker passes except the two expected blank-contact errors.
