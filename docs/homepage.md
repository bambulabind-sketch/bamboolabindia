# Homepage implementation

## Source ownership

| File                                                         | Responsibility                                                                                          |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| frontend/src/components/layout/site-header.tsx               | Desktop disclosure navigation, mobile accordion, outside-click/Escape dismissal, and focus restoration. |
| frontend/src/components/layout/navigation-panel.tsx         | Reusable product, feature, editorial and text menu layouts using original logo and local image assets. |
| frontend/src/features/homepage/components/hero-slider.tsx    | Hero rendering, responsive images, CTAs, swipe and keyboard controls.                                   |
| frontend/src/features/homepage/hooks/use-hero-slider.ts      | Index, autoplay lifecycle, focus/hover/visibility pause, and reduced motion.                            |
| frontend/src/features/homepage/components/support-widget.tsx | Help panel with working support destinations.                                                           |
| frontend/src/features/homepage/services/homepage.server.ts   | Server-only API fetching with timeout and request-scoped deduplication.                                 |
| frontend/src/styles/globals.css                              | Reference spacing, black/green palette, typography, crossfades, and responsive breakpoints.             |
| backend/src/modules/storefront                               | Homepage model, repository, service, validation, controller, and routes.                                |
| backend/scripts/homepage-content.ts                          | Initial content using the four supplied image paths and approved HTTPS destinations.                    |
| backend/scripts/seed-homepage.ts                             | Explicit seeding that preserves an existing homepage document.                                          |

## Data path

Next.js server components call Express GET /api/v1/storefront/homepage, which reads MongoDB and validates the public DTO before responding. The browser receives no database credentials. The same-origin /api/v1 rewrite is configured for future browser API use and can be verified independently.

MongoDB is authoritative: a missing homepage returns a safe, non-cacheable 503. There is no embedded fixture fallback presented as live database content. There is no public content-writing endpoint in this phase. Edit content through a controlled future admin workflow or an explicit database change; repeated seeding preserves existing edits.

Production API response caching is public for this non-personalized content. Next.js server requests use no-store, with React request-scoped deduplication for the page/layout. Private account/cart content must never reuse this public caching policy.

## Interaction and responsive policy

Desktop navigation uses click/keyboard disclosure buttons, closes on Escape or outside click, and restores focus. ArrowDown enters an opened submenu. Below 1180px it changes to mobile navigation; switching across that breakpoint resets open state and releases the scroll lock.

The hero fills the viewport below the navbar, with a minimum height for short screens. At 767px and below, copy and CTAs move above the product image, imagery uses a mobile crop, and arrows remain visible. Controls have accessible names; inactive slides are inert. The 6500ms autoplay pauses on hover, focus, hidden tabs, explicit pause, and reduced-motion preference. Reduced motion removes transitions and autoplay. Horizontal swipes require a clear horizontal gesture, preserving vertical scrolling.

The reference screenshot did not show slider controls; subtle selectors/pause plus arrows were added to keep the four provided banners navigable. The exact X2D reference image and official logo asset were absent. No additional banner images were downloaded/generated.

Buy/account/product/service links use official external services while local commerce features remain unimplemented. The help control opens useful support links rather than pretending to be a chatbot. Third-party availability, sessions, and checkout are owned by those destinations.

## Verification performed

- Production Next.js and backend builds passed.
- Both workspace TypeScript checks passed.
- Seven virtual-DOM component tests passed: arrows/wrapping, inactive slides, selectors, keyboard/swipe behavior, autoplay/pause, reduced motion, every desktop submenu, mobile accordion, Escape/outside dismissal, scroll restoration, focus, and help links.
- Five integration tests passed against an actual isolated local MongoDB database: content reads, database edits visible through the API, non-overwriting seed, safe missing-content errors, request IDs/cache policy, health/404 responses, and unsafe content rejection.
- Homepage HTTP, all four original image URLs, optimized first-slide image, and API responses returned 200.
- A broken wiki destination found by HTTP inspection was corrected. Store/wiki/forum endpoints were reachable; Bambu/MakerWorld pages returned automated-request 403 responses, so their destination availability remains unverified.

## Verification limit

Real-browser visual inspection was attempted. The embedded browser host was unavailable; native Chrome inspection was then stopped because Computer Use could not confidently determine the current browser URL. No browser-control fallback was used. Desktop/tablet/mobile visual appearance, actual browser swipe, transition rendering, and pixel comparison remain unverified. Virtual-DOM tests and successful builds do not establish these results.

## Category discovery section

The reusable discovery-grid.tsx component follows the hero immediately, using all four original assets under frontend/public/images/banner-below. Static copy and official destinations live in config/discovery-cards.ts. Its CSS module contains the reference two-column layout, 18px white gutters, centered headings/green links, and a single-column layout below 640px. Images retain their intrinsic proportions; the assets have generous background padding around the centered product groups. No navbar, carousel, or backend content model changes are required by this static section.

Verification for this addition: frontend production build, workspace type checks, existing seven interaction tests, rendered card/link order, and original/optimized image HTTP responses passed. Browser visual inspection was attempted again, but the browser access host was unavailable. Desktop/tablet/mobile screenshot comparison remains unverified.

## 3D printing inspiration section

PrintingInspirationSection follows the category discovery grid. It uses all four original images in public/images/wcwd, with a centered title, an inset two-column grid, dark caption gradients, and fully linked cards with circular arrows. Captions and destinations live in config/printing-inspirations.ts; component-specific styles are isolated in printing-inspiration-section.module.css. Below 768px the cards stack in one column. Earlier homepage sections and backend content were not changed.

The production build, TypeScript checks, seven existing homepage interaction tests, rendered section/card order, and all original/optimized image HTTP checks passed. Visual browser inspection was attempted, but the browser access host remained unavailable. The lower-row captions are descriptive copy because their text is outside the supplied screenshot.

## Getting started section

GettingStartedSection follows the printing inspiration section and recreates the three-card beginner resource reference. The assets are in public/images/New23d (the requested Neww23d path was a typo). All images retain their full 4:5 proportions. A 1200px container, 24px desktop gutters, centered copy and green resource links match the supplied layout. Responsive styles use three desktop columns, two tablet columns with the final card centered, and a single mobile column. Resource data and CSS are isolated in getting-started-resources.ts and getting-started-section.module.css. Existing sections and backend data are unchanged.

TypeScript checks, the existing seven homepage interaction tests, production build, rendered heading/card order, and original/optimized image HTTP checks passed. Real-browser visual comparison remains unverified.

## Professional video reviews

ReviewsCarousel follows GettingStartedSection and uses the eight supplied YouTube IDs in their original order. Public YouTube oEmbed metadata supplies the real titles and channel names; original video thumbnails and public channel profile images are served locally from public/images/reviews. Metadata lives in config/review-videos.ts, interaction in reviews-carousel.tsx, playback in review-video-dialog.tsx, and styles in reviews-carousel.module.css. No API key, runtime YouTube metadata request, or database change is required.

Four videos appear per desktop page, two per tablet page, and one per mobile page. Arrows, page indicators, keyboard navigation, and horizontal swipe change pages. A short fade respects reduced motion. Thumbnail/title buttons open an accessible native dialog with a youtube-nocookie.com player and a direct Watch on YouTube link. The iframe is created only after a deliberate play action, uses strict-origin-when-cross-origin referrer policy, and is removed on closing to stop playback. Close, Escape/cancel, and backdrop dismissal restore scrolling and focus; resizing while open safely returns focus to the carousel if the original trigger was removed.

Verification: all 13 component tests passed, including all eight player/fallback URLs, channel links, responsive page counts, navigation boundaries, keyboard/swipe handling, synthetic click suppression, modal dismissal, playback iframe removal, and focus restoration. Workspace type checks and the frontend production build passed. The rendered section follows the beginner resources, all 16 original image URLs returned 200, and representative optimized thumbnail/avatar URLs returned 200. Browser inspection was attempted but the browser access host was unavailable; real stream playback, native-browser focus trapping, and desktop/tablet/mobile visual comparison remain unverified.

## Awards and footer

AwardsSection follows the professional video carousel. A linked TIME 2025 cover occupies the left column while four publication review cards form the right grid. Source copy follows the user-supplied screenshot. Original TIME cover artwork was retrieved from Bambu Lab's public TIME recognition blog article; The Verge, TechRadar, and Tom's Hardware logos and the Tom's Hardware Editor's Choice badge were retrieved from the publisher pages/assets. The user confirmed there are no badge files. The two All3DP marks and the IndyBest wordmark are reference-based SVG reconstructions, not original publisher artwork. Local assets live under public/images/awards; review destinations/data live in config/award-reviews.ts.

SiteFooter follows the page content in the storefront layout. It contains the reference newsletter row, six link columns, policy/social destinations, copyright, and an India/English destination link. Social paths were checked against the official store footer, and social SVG icons come from Simple Icons 11.0.0. The newsletter form displays pending, success, and retryable error states and requires explicit consent. Cookie Settings opens a native dialog: its persisted external-media setting actually controls YouTube iframe loading, including cross-tab changes. Videos can still be opened directly on YouTube, or embeds can be explicitly re-enabled.

POST /api/v1/newsletter/subscriptions validates and normalizes email addresses, requires literal true consent, rejects unknown fields, validates the storefront Origin/request marker, caps JSON at 4 KB, and applies shared MongoDB rate limits. Unique normalized-email persistence makes repeat/concurrent requests idempotent. Consent version/time/source are stored with status requested. There is no public subscriber-list endpoint. Responses are non-cacheable and do not reveal whether an address already exists. This collects newsletter requests only: email verification, campaigns, delivery, unsubscribe links and provider integration must be implemented before sending marketing messages. No emails were sent.

Production setup: set PUBLIC_APP_ORIGIN to the actual frontend origin and configure TRUST_PROXY_HOPS for the controlled ingress topology only; the API should remain privately reachable behind trusted proxies. Run npm run db:indexes -w @commerce/backend as an explicit deployment step to provision normalized-email uniqueness and rate-bucket TTL indexes. Do not use automatic index creation as a production migration strategy. Complete the email-provider/double-opt-in/unsubscribe workflow before promoting requests to a deliverable list.

Verification: all 19 frontend component tests and 11 API/MongoDB tests passed. Both workspaces type-check and the production builds pass. Checks covered consent, duplicate/concurrent signups, safe validation/payload/origin failures, rate limits, form retries, persisted cookie preferences and real embed blocking. A synthetic request passed through the Next.js proxy, was found in MongoDB, and only that synthetic request was removed. Award/footer assets and the rendered section order returned HTTP 200. Browser visual comparison remains unverified because the browser access host has been unavailable.
# Reference-style navigation

The header uses a 1200px desktop container and 54px black bar, image-led mega menus, a green active underline, and a dimmed clickable backdrop. Products has ten cards in three columns, Filaments and MakerWorld have compact two-card panels, Software and Business use three columns, and Explore groups four-column image cards under Inspiration, Company, and Explore. Dropdown panels scroll within the viewport. Below 1180px the header uses a scrollable mobile accordion.

Menus open on a short pointer-hover delay or a trigger click. Arrow Down moves keyboard focus into a panel; Escape restores trigger focus. Outside clicks, the backdrop, and navigation link selection close the menu. Mobile navigation locks and restores body scrolling. Links retain real official destinations, including the account, store, comparison, and software pages.

Menu data lives in `backend/scripts/navigation-content.ts` and is persisted through the existing MongoDB storefront model and `/api/v1/storefront/homepage` API. Optional layout, image, group, CTA and action fields are validated; image paths are restricted to the local navigation and inspiration directories. `npm run sync:navigation -w @commerce/backend` updates only navigation on an existing homepage; the initial seed still preserves existing records. API contract details are in `docs/api/openapi.yaml`.

The navigation image source list is in `frontend/public/images/navigation/README.md`. Several original menu illustrations and clean product views were retrieved from Bambu Lab. Four thumbnails use documented real source alternatives, and Farm Manager uses a diagram composed from the official printer image. Existing inspiration images and the MakerWorld resource image are reused.

Verification includes desktop click/hover switching, keyboard focus and Escape, backdrop dismissal, mobile accordion/link selection/scroll restoration, API round trips of menu metadata, unsafe nested links and image rejection, and HTTP checks for all 34 local menu images. Virtual DOM checks do not establish real-browser visual fidelity.
