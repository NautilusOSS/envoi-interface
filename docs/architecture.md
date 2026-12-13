# Architecture

The running app is the name service. `src/App.tsx` mounts a hash router inside wallet, theme, snackbar, Redux, and React Query providers. Every route renders inside `EnvoiLayout`.

```
App
  Redux + persist
    ThemeProvider
      SnackbarProvider
        WalletProvider          Voi mainnet, Kibisis / Lute / Biatec / WalletConnect
          QueryClientProvider
            HashRouter
              EnvoiLayout       header, account drawer, global search
                route page
```

## Routes

Defined in `src/routes.ts`. `App.tsx` also adds a catch-all profile route.

| Path | Page | Purpose |
| --- | --- | --- |
| `/` and `/search` | `src/pages/SearchName` | Home. Search and status for a name. |
| `/register` | `src/pages/RegisterName.tsx` | Register a name. Parent defaults to `voi`. |
| `/register/:name` | same | Register `<name>.voi`. |
| `/register/:name/:subname` | same | Register `<subname>.<name>`, for example `/register/founder.voi/alice`. |
| `/my-names` | `src/pages/MyNames` | List and release RSVP reservations for the connected wallet. |
| `/rsvp/:name` | `src/pages/RSVP` | Reserve `<name>.voi` on the RSVP contract. |
| `/sandbox` | `src/pages/SandboxPage` | UI sandbox for buttons, type, and theme. |
| `/:name` | `src/pages/ProfilePage` | Public profile and owner actions. |

`src/pages/RegisterName.tsx` is the page that ships. `src/pages/RegisterName/index.tsx` is an older stub and is not what the router loads, because the `.tsx` file wins module resolution.

The account drawer is not a set of routes. **View Profile** goes to `/#/<primary name>`. **My Names**, **My Collections**, **Staking Contracts**, and **Reservations** open modals.

## Account drawer

`src/layouts/EnvoiLayout.tsx` is the shell:

- Header brand links home. The connect button opens the drawer.
- With a wallet connected, the button label is the primary name from `useName`, or a shortened address while that lookup is in flight.
- **View Profile** links to that display name.
- **My Names** opens `MyNamesModal`, which lists ARC-72 name tokens owned by the account and can set the primary name.
- **My Collections** opens `CollectionsModal`.
- **Staking Contracts** opens `StakingModal` (staking registrar registrations).
- **Reservations** appears only when the connected address is listed in `src/constants/rsvps.ts`.
- The settings menu switches light and dark theme, picks a payment asset, shows deployed contract ids, and disconnects the wallet.
- The account drawer shows the app version from `appVersion` in `src/contants/versions.ts`. The page footer shows the same version, the network, and the git commit.

`Cmd+K` / `Ctrl+K` opens `GlobalSearchModal` (`src/hooks/useKeyboardShortcut.ts`).

## State

| Piece | Where | What it holds |
| --- | --- | --- |
| Redux store | `src/store/store.ts` | Theme (`isDarkTheme`, persisted) and user settings (`paymentMethod`, persisted). Other slices (tokens, listings, cart, dex) come from an earlier marketplace UI and are not used by the routed pages. |
| React Query | `src/App.tsx` | A single `QueryClient`. Most name reads still call contracts directly. |
| Wallet | `@txnlab/use-wallet-react` | Active account and `signTransactions`. |
| Theme | `src/contexts/ThemeContext.tsx` | Light / dark mode for MUI. |

Payment asset choice lives in `state.user.paymentMethod` (`src/store/userSlice.ts`). The default is `VOI`. The same value is mirrored to `localStorage` key `preferredPaymentMethod`.

## How a page talks to the chain

1. `getAlgorandClients()` in `src/wallets.ts` builds an `Algodv2` client and an `Indexer` client from the selected node.
2. A `CONTRACT` from `ulujs` is constructed with an app id and an ABI spec from `src/clients/*Client.ts`.
3. Reads call methods such as `ownerOf` and `text`.
4. Writes use the contract in builder mode, assemble an atomic group, ask the wallet to sign, and submit with `algodClient.sendRawTransaction`.

Service wrappers used for reads:

| Service | File | Mainnet app |
| --- | --- | --- |
| `RegistryService` | `src/services/registry.ts` | 797607 |
| `ResolverService` | `src/services/resolver.ts` | 797608 |
| `RegistrarService` | `src/services/registrar.ts` | 797609 |
| `ReverseRegistrarService` | `src/services/reverseRegistrar.ts` | 797610 |
| `SearchService` | `src/services/SearchService.ts` | uses the registry |
| RSVP | `src/services/rsvp.ts` | 740413 |

`useName` (`src/hooks/useName.ts`) resolves `<address>.addr.reverse` through the registry and resolver and returns the primary name shown in the header.

Registration UI state and the VOI registration transaction live in `src/pages/RegisterName.tsx`. `src/hooks/useNameRegistration.tsx` is the shared hook used by the profile page when extending a name.

## Source map

```
src/
  App.tsx                 providers and router
  routes.ts               path table
  layouts/EnvoiLayout.tsx header and account drawer
  pages/                  screens that the router mounts
  components/             modals (names, collections, staking, contracts, search)
  clients/                generated ABI specs for VNS apps
  services/               read helpers around those apps
  hooks/                  registration, primary name, balance, shortcuts
  store/                  Redux slices
  wallets.ts              node selection and algod/indexer clients
  utils/price.ts          length-based price
  constants/              fees, reserved names
  contants/               versions (folder name is spelled this way in the repo)
```

## Code that is not on a route

`src/pages` also contains marketplace screens (home listings, staking tables, launchpad, community chest, ARC-200 create, collections). `src/router/index.tsx` and `src/components/SideBar` still point at that older Nautilus UI. `App.tsx` does not mount them. Treat `src/routes.ts` as the list of screens a user can open.
