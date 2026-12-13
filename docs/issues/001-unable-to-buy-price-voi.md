# 001. Unable to buy price.voi

Account `6NGVLITEA3KFHT5XX765RW4XDBA2RAGA3AKYWVRWYMPKMM72ZOASZD5V4M` could buy `price.voi` for 1 or 2 years, and could not buy it for 3, 4, or 5 years.

## Status

Fixed. `handleConfirmRegisterVOI` deposits and approves `price`, which already includes the duration. The approval note uses that same amount.

## Cause

`src/pages/RegisterName.tsx` multiplied by the duration twice.

The price shown on the form is already `getNamePrice(name) * years`. The register transaction charged that total times the duration again, via `new BigNumber(price * duration)` when building the deposit and approval amount.

`price.voi` is 5 characters, so one year is 4,000 VOI (2× the 2,000 base). This account holds 23,955.624534 VOI. The form showed a price they could pay. The transaction asked for years squared times 4,000.

| Years | Shown | Charged | Against 23,955 VOI |
| --- | --- | --- | --- |
| 1 | 4,000 | 4,000 | Succeeds |
| 2 | 8,000 | 16,000 | Succeeds |
| 3 | 12,000 | 36,000 | Fails |
| 4 | 16,000 | 64,000 | Fails |
| 5 | 20,000 | 100,000 | Fails |

The registrar duration argument was already `years * 365 days`. Only the payment was wrong. A one-year group for this sender simulates successfully on registrar `797609`, paying wrapped VOI app `828295`.
