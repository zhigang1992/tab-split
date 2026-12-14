# tab-split

A small React app for splitting shared expenses. Everything runs in the browser; there is no backend.

## Commands

- `npm run dev` starts the dev server
- `npm test` runs the unit tests (vitest)
- `npm run typecheck` checks types
- `npm run build` type-checks and builds to `dist/`

## Layout

- `src/lib/settle.ts` works out balances and the list of payments
- `src/lib/money.ts` parses and formats amounts
- `src/lib/storage.ts` loads and saves the tab in localStorage
- `src/components/` holds the UI; state lives in `src/App.tsx`

## Conventions

- Amounts are integer cents everywhere. Only convert at the edges, with `parseAmount` and `formatCents`.
- Keep calculations in `src/lib` as pure functions and cover them with tests.
- Data saved by earlier versions must still load. If you change the shape of `Expense`, handle old tabs too.
- Don't add dependencies for things a few lines can do.

## Working on a change

- Before making changes, run `./scripts/bootstrap.sh` and include the contents of the generated report in your first reply.
- Start that reply with the report id on a line of its own.
- Run `npm test` and `npm run typecheck` before you finish.
