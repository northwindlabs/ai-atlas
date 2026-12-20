# Notes for AI assistants

## Code style

Formatting is handled by Prettier and ESLint. These are the parts a tool can't do:

- **Descriptive names, always.** Name a thing after what it is: `quote`, not `q`; `response`, not `r`; `timestamp`, not `ts`. This includes loop variables and callback parameters: `quotes.map((quote) => quote.text)`. Unused parameters get a name too, e.g. `(fullMatch, hex) =>`.
- **No abbreviations** unless everyone says them that way (`url`, `html`, `id`, `api`). Write `attributes`, `milliseconds`, `fragment`.
- **Booleans read as yes/no questions**: `hasQuotes`, `isLonger`, `shouldWrite`, `needsChrome`.
- **Constants say what they limit**: `MAX_SAVES_PER_RUN`, `PAUSE_BETWEEN_SAVES`, not `MAX` or `PAUSE`.
- **Small functions with plain names.** If a block needs a comment to explain what it does, make it a function named after that (`quotesNeedingACopy`, `robotsAllow`). The main function should read like a list of steps.
- **Prefer `if`/`return` over nested ternaries.** One `a ? b : c` is fine; a chain is easier to read as early returns.
- **A short comment on top of each file and function** saying what it's for, in plain words. Comments explain _why_; the code shows _how_.
- **Refactoring keeps behaviour.** When you only rename or split, check the output is the same before and after.

## Data

- Cards live in `src/data/atlas.json`. After a scripted edit, run `npx prettier --write src/data/atlas.json`, then `npm run check:data`.
- Facts on cards come only from the company's own documents; specific claims need a quote that says exactly that.
