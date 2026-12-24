# Next Station: Goregaon

An open-world 3D batch memory: commute to Goregaon, climb a glass tower of finance-themed floors,
and end under the stars at the Hall of Fame. Desktop first.

## Start here

- **Spec (rarely changes):** [`docs/PROJECT_HANDOFF.md`](docs/PROJECT_HANDOFF.md)
- **Live status (tick your tasks here):** [`PROGRESS.md`](PROGRESS.md)
- **Design PDF:** `docs/Design_and_Architecture_Document.pdf`

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint && npm run typecheck && npm run test && npm run build
npm run check:brand   # needs a local scripts/brand-denylist.txt (see the .example file)
npm run progress      # dashboard computed from PROGRESS.md
```

## Rules in one breath

Stay in your workstream's folders. Scenes, floors and activities register themselves (no shared
file edits). All text lives in `src/data/copy/*.json`. No real brand names, no real workplace
photos, simulated market data only. Contracts change only through a CCR in `PROGRESS.md`.
