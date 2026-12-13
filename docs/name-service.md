# Name service

Names are Voi Name Service (VNS) records. A name is a sequence of labels ending in `voi`, for example `alice.voi` or `alice.founder.voi`. Ownership and expiry live in the registry. Text records (avatar, bio, links) live in the public resolver. The registrar sells names for a duration. The reverse registrar maps an address to the name that should be shown for it.

## Search

`src/pages/SearchName` is the home page. Typing runs `SearchService.search` after a 500ms pause.

`SearchService` (`src/services/SearchService.ts`) asks `RegistryService.ownerOf` whether each candidate is taken. Results are cached in memory for five minutes. For a single label it checks, in order:

1. `<label>.voi`
2. `<label>.founder.voi`
3. `<label><current year>.voi`, only when that name is free

A name is treated as registered when the registry owner is not the Algorand zero address (`AAAA…Y5HFKQ`). Names listed in `src/constants/rsvps.ts` are shown as **Reserved** even if the registry says otherwise, and only the reserved address can register them.

Clicking a result:

| Status | What happens |
| --- | --- |
| Registered | Opens `/#/<full name>` (the profile). |
| Available, base `.voi` | Opens `/#/register/<label>`. |
| Available, subname | Opens `/#/register/<parent>/<label>`, for example `/#/register/founder.voi/alice`. |
| Reserved | Toast only. The dropdown stays open. |

Labels may contain lowercase letters, digits, and hyphens. The register form enforces `^[a-z0-9-]*$`.

## Registration

`src/pages/RegisterName.tsx` is the register screen. It needs a connected wallet.

Defaults when the route has no parent:

- Parent name: `voi`
- Registrar app: `797609`
- Payment token: wrapped VOI, ARC-200 app `828295`, 6 decimals, displayed as `VOI`

For a subname route (`/register/:name/:subname`), the page looks up that parent’s subname registrar and uses its app id, payment token, and base cost. A base cost of `0` means the name is not for sale.

Availability is `RegistryService.ownerOf("<label>.<parent>")`. The name is free when the owner is null or the zero address, and the subname base cost is not zero.

The user picks a duration in years, reviews the cost, accepts terms, and confirms. `handleConfirmRegisterVOI` builds an atomic group with `ulujs` builders and tries a few setup shapes so a first-time payer and a returning payer both succeed:

1. Optional ARC-200 `createBalanceBox` for the payer.
2. Optional `deposit` of the price into the wrapped token.
3. Optional `createBalanceBox` for the registrar owner.
4. `arc200_approve` so the registrar app can spend the price.
5. `arc200_transfer` of zero to the registrar owner (box setup).
6. `registrar.register(name, owner, durationSeconds)` where duration is `years * 365 * 24 * 60 * 60`.

The wallet signs the group and the app submits it. On success the user is sent to the new profile.

`TRANSACTION_FEES` in `src/constants/fees.ts` is the extra payment (in microVOI) attached to those app calls: `336700` on register, `28500` / `28501` on balance-box creation.

## Pricing

`getNamePrice` in `src/utils/price.ts` scales a base price by label length. The label is the part before the first dot. The register page multiplies that by the number of years.

Base price for a `.voi` name is **2000** (whole VOI, before decimals). A subname registrar can replace that base with its own `base_cost`. Payment-symbol lookup in the register page: VOI 2000, aUSDC 5, UNIT 50, used when a subname base cost is not set.

| Label length | Multiplier | Example at base 2000, 1 year |
| --- | --- | --- |
| 1 | ×32 | 64,000 |
| 2 | ×16 | 32,000 |
| 3 | ×8 | 16,000 |
| 4 | ×4 | 8,000 |
| 5 | ×2 | 4,000 |
| 6 or more | ×1 | 2,000 |

The screen shows that yearly figure times the selected duration. The register transaction then takes that displayed total, multiplies by the duration again, and scales by `10 ** decimals` (6 for wrapped VOI) before `deposit` and `arc200_approve`. A 2-year registration therefore approves four times the one-year display price.

## Profile

`src/pages/ProfilePage.tsx` loads `/#/<name>`.

Anyone can read the owner, expiry, and resolver text records. The owner, when the connected address matches, can:

- Edit profile text. Keys in use: `com.twitter`, `com.github`, `url`, `location`, `bio`, `description`, `display`, `background`, `banner`, plus `avatar`.
- Change the avatar, including picking an NFT the account holds.
- Extend (renew) the registration through `useNameRegistration`.
- Transfer the name.
- Create a subname under it.
- Set the name as the address’s primary name (`<address>.addr.reverse` via the resolver).
- Manage registration payment settings on a subname registrar they control.

Public profile fields are read with `ResolverService.text`. Writes go through the resolver ABI (`setText` / `setName`) in the same sign-and-send pattern as registration.

## Primary name

`useName(address)` hashes `<address>.addr.reverse`, reads the registry node, then reads the resolver name. `EnvoiLayout` shows that string on the connect button. **My Names** in the drawer lists name tokens the account owns and can set this reverse record.

## Reservations (RSVP)

An earlier reservation contract, app **740413**, is still wired up:

- `/#/rsvp/<label>` prices the label with `getNamePrice` and calls `reserve("voi", label)`.
- `/#/my-names` reads the account’s reservation node and can `release` it.

This is separate from buying a name on registrar `797609`. The header **Reservations** item is the static allowlist in `src/constants/rsvps.ts`, not a live read of app 740413.

## Contracts

Ids shown in the contract-info modal (`src/components/ContractInfoModal.tsx`). The register and profile pages hardcode the mainnet ids below.

| Contract | Mainnet app id | Testnet app id |
| --- | --- | --- |
| VNS Registry | 797607 | 30000 |
| VNS Public Resolver | 797608 | 30001 |
| VNS Registrar (`.voi`) | 797609 | 30002 |
| VNS Reverse Registrar | 797610 | 30003 |
| Collection registrar | 846601 | — |
| Staking registrar | 876578 | — |
| Wrapped VOI (ARC-200) | 828295 | — |
| RSVP | 740413 | — |

Explorer links from the modal use `https://block.voi.network/explorer/application/<id>/global-state`.

ABI specs for the VNS apps live next to their clients:

- `src/clients/VNSRegistryClient.ts`
- `src/clients/VNSPublicResolverClient.ts`
- `src/clients/VNSRegistrarClient.ts`
- `src/clients/ReverseRegistrarClient.ts`
- `src/clients/CollectionRegistrarClient.ts`
- `src/clients/StakingRegistrarClient.ts`

`src/config/network.ts` still has placeholder mainnet ids of `0`. The modal and the service constructors are the ids the app actually calls. Do not treat `network.ts` as the deployment record.

## Namehash

Registry and resolver keys are `namehash` values from `src/utils/namehash.ts` (also duplicated inside `src/services/registry.ts`). Labels passed to `register` are UTF-8 bytes padded to 32 bytes via `stringToUint8Array`.
