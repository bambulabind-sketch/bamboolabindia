Browser journeys: registration/login, cart, checkout, order ownership, and admin denial. Use a disposable API/database and payment sandbox.

Homepage responsive regression: with MongoDB and `npm run dev` running, run
`npm run test:responsive`. It uses an isolated headless Chrome session and makes
no account, order, or newsletter submissions. Set `BROWSER_EXECUTABLE` to another
Chromium executable if Chrome is not installed, and optionally set
`STOREFRONT_TEST_ORIGIN` to another local storefront URL.

The test checks all homepage sections at 27 widths from 280px through 2560px,
including breakpoint boundaries, every hero and review-carousel page, all
desktop/mobile menus, help, cookie settings, and the video dialog. It checks
document and body scroll widths, actual horizontal scrolling, visible element
bounds, nested horizontal scrollbars, and browser runtime errors. Body scroll
locks are temporarily removed during measurement so they cannot conceal an
overflow. Deliberate image crops, hidden slides, and screen-reader-only text are
excluded from visible-element bounds checks.

Measurements and mobile/tablet/desktop screenshots are saved under ignored
`test-results/homepage-responsive/`.
