# Contributing

`prod` is the branch people use at [envoi.voi](https://envoi.voi). `beta` is the preview branch. `main` is the integration branch.

## Commits

Sign every commit that lands on `prod`, `beta`, or `main`. SSH or GPG signatures both work. GitHub rejects unsigned commits on those branches.

```bash
git config commit.gpgsign true
git config gpg.format ssh
git config user.signingkey ~/.ssh/id_ed25519.pub
```

Add that public key to GitHub under SSH keys, with the key type set to Signing Key.

## Pull requests

Open a pull request for `prod` and `main`. `beta` accepts a signed push.

`prod` pull requests need:

- one approving review
- a review from a code owner when the diff touches registration, pricing, payment, contract clients, or network config (see `.github/CODEOWNERS`)
- a passing `build` check
- a squash merge

Org admins can merge a pull request that is still missing a review. Pushes straight to `prod` or `main` stay blocked, including for admins.

Until GitHub verifies that signing key, an org admin can still push and force-push `beta`. Force-pushes and branch deletion stay blocked for everyone else on `prod`, `beta`, and `main`.

## Checks

The required check on `prod` is the production build (`npm run build`). Run it locally before asking for review.
