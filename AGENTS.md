# TennisWebAI agent rules

- Use Svelte 5 Runes (`$state`, `$derived`, `$props`) for all new Svelte code.
- Do not use legacy Svelte APIs (`export let`, `$:`, `on:click`, dispatcher, or legacy slots).
- Run `npm run check`, lint, unit tests, and relevant Playwright tests before handoff.
- Pass modified Svelte components through the official Svelte autofixer when it is available.
- This project consumes frozen bundles locally. Do not add a backend, database, authentication, upload, or inference.
