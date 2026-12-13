# Getting started

## Requirements

Node.js and npm. The app talks to public Voi nodes, so a local Algorand node is not required.

## Run locally

From this repository:

```bash
npm install
npm run dev
```

Vite serves the app at [http://localhost:6006](http://localhost:6006). Routing uses hash history, so pages look like `http://localhost:6006/#/register/alice`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 6006 |
| `npm run build` | Type-check is not a separate step; Vite writes a production bundle to `dist/` |
| `npm run preview` | Serve the production build locally |

`npm test` is a placeholder and does not run a test suite.

## Wallets

The connect button in the header opens a drawer. Supported wallets, configured in `src/App.tsx`:

- Kibisis
- Lute
- Biatec (WalletConnect)
- WalletConnect

The wallet manager is pinned to `NetworkId.VOIMAIN`. The node used for `algod` and the indexer is read from `localStorage` key `node` by `getCurrentNodeEnv()` in `src/wallets.ts`. If that key is unset, the app uses Voi mainnet:

- Algod: `https://mainnet-api.voi.nodely.dev`
- Indexer: `https://mainnet-idx.voi.nodely.dev`

Other stored values are `voi-testnet`, `algorand`, `algorand-testnet`, and `custom:<algod>:<indexer>`.

## Path alias

`@/` maps to `src/`. See `vite.config.ts` and `tsconfig.json`.
