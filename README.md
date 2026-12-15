# tab-split

Split shared expenses with friends. Add people, add what everyone paid for, and see who owes whom.

## Getting started

Needs Node 22.12 or newer.

```sh
npm install
npm run dev
```

Other commands:

```sh
npm test           # unit tests
npm run typecheck
npm run build
```

## How it works

- Amounts are stored as integer cents.
- Each expense is paid by one person and split equally, by shares, or by exact amounts.
- "Settle up" nets everything out, so a group needs at most one payment fewer than it has people.
- The tab is saved in your browser's localStorage. There is no server.

See [ISSUES.md](ISSUES.md) for what's next.
