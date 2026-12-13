# 001. Unable to buy price.voi

Account `6NGVLITEA3KFHT5XX765RW4XDBA2RAGA3AKYWVRWYMPKMM72ZOASZD5V4M` can buy `price.voi` for 1 or 2 years, and cannot buy it for 3, 4, or 5 years.

## Status

Open.

## Cause

`src/pages/RegisterName.tsx` multiplies by the duration twice.

The price shown on the form is already `getNamePrice(name) * years`. The register transaction then charges that total times the duration again:

```378:381:src/pages/RegisterName.tsx
      const priceBI = BigInt(
        new BigNumber(price * duration)
          .multipliedBy(new BigNumber(10).pow(tok.decimals))
          .toFixed(0)
      );
```

`price.voi` is 5 characters, so one year is 4,000 VOI (2× the 2,000 base). This account holds 23,955.624534 VOI. The form shows a price they can pay. The transaction asks for years squared times 4,000.

| Years | Shown | Charged | Against 23,955 VOI |
| --- | --- | --- | --- |
| 1 | 4,000 | 4,000 | Succeeds |
| 2 | 8,000 | 16,000 | Succeeds |
| 3 | 12,000 | 36,000 | Fails |
| 4 | 16,000 | 64,000 | Fails |
| 5 | 20,000 | 100,000 | Fails |

The registrar duration argument is still `years * 365 days`. Only the payment is wrong. A one-year group for this sender simulates successfully on registrar `797609`, paying wrapped VOI app `828295`.
