# enVoi

enVoi is a naming service for the [Voi](https://voi.network) network. This app is the web interface: search a name, register it, manage the profile attached to it, and resolve a wallet address to its primary name.

A name such as `alice.voi` points at an Algorand-style account. The owner can attach a display name, avatar, bio, and links, and can set that name as the address’s primary name so the rest of the app shows `alice.voi` instead of a truncated address.

The production site is [https://envoi.voi](https://envoi.voi).

## What you can do

- Search for a name and see whether it is available, registered, or reserved.
- Register a `.voi` name, or a subname such as `alice.founder.voi`, for one or more years.
- Open a profile at `/#/<name>` and, if you own it, edit records, extend the registration, transfer it, or create a subname.
- Connect a wallet and see the primary name for that address.
- Reserve a name through the older RSVP flow, then release that reservation.

## Docs

- [Getting started](getting-started.md) — install, run, and build
- [Architecture](architecture.md) — how the app is put together
- [Name service](name-service.md) — search, registration, profiles, pricing, and contracts
- [Issues](issues/index.md) — open bugs

## Stack

React 18, TypeScript, Vite, React Router (hash history), MUI, Redux Toolkit with redux-persist, TanStack Query, and [`@txnlab/use-wallet-react`](https://github.com/TxnLab/use-wallet) for wallets. Chain calls go through `algosdk` and [`ulujs`](https://www.npmjs.com/package/ulujs) contract clients.
