# Loan-matching assistant

A clickable prototype that shows borrowers in India which lenders are likely to say yes, what each loan really costs, and why the others don't fit.

![Prototype showing five matching lenders for a sample borrower](docs/screenshot.png)

All lenders, rates and borrowers are fictional. Nothing here is a real loan offer.

## What it does

- Fills in the form from a plain description, such as "I need 3 lakh over 3 years, I earn 55,000 a month"
- Sorts eight lenders into fits, would offer less, and doesn't fit, with the reason for each
- Shows APR with the processing fee included, EMI, total repaid and late charges
- Lists single changes that would open up more lenders
- Asks for consent item by item before anything would be shared

Fixed rules make every match. AI only reads the description and explains results.

## Run it

Download the repository and open `index.html` in a browser. There is nothing to install.

The AI features work only when the page is hosted as a Claude artifact. Elsewhere, a basic text reader fills in the form and the question box is hidden. Matching works the same in both.

## Test it

With Node.js 18 or later:

```
node --test engine.test.js
```

The tests cover the loan maths, lender rule limits, sorting and text reading. One checks 20,000 random borrowers to confirm that no match breaks a lender's rules.

## Files

| File | What it holds |
| --- | --- |
| [docs/PRD.md](docs/PRD.md) | Product requirements, RBI rules, success measures and open questions |
| [engine.js](engine.js) | Lenders, matching rules and loan maths |
| [index.html](index.html) | The screens |
| [engine.test.js](engine.test.js) | Automated tests |

## Limits

This is a prototype. No borrowers have been interviewed yet, and the accuracy of the live AI answers has not been measured. The PRD lists what to test next.

Built with Claude Code. The PRD records how AI was used and what was corrected.
