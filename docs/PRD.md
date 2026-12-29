# Loan-matching assistant PRD

Dec 29, 2026 · Nitesh

Borrowers describe the loan they need and see which lenders are likely to say yes, what each loan really costs, and why the others don’t fit. Fixed rules decide every match. AI only reads the borrower’s description and explains results. A [working prototype](../index.html) covers the full path with eight fictional lenders.

## Problem

Borrowers often learn whether they qualify only after applying. A rejection rarely tells them what to change, and a low interest rate can hide a high fee. This is a hypothesis: no borrower has been interviewed yet.

| Borrower | Situation | What they need |
| --- | --- | --- |
| Priya, 29, salaried | Score of 762, wants ₹3 lakh for home repairs | Compare real costs quickly |
| Imran, 41, shop owner | Score of 704, wants ₹4 lakh for stock | Learn what would widen the choice |
| Asha, 23, first job | No credit history, wants ₹80,000 for a course | Find lenders open to new borrowers |

These three are made-up borrowers, and each is a one-tap sample in the prototype.

## Borrower flow

![Borrower flow in eight steps: AI helps at two of them, and fixed rules make every match](borrower-flow.png)

Trying a change sends the borrower back to the form, and the rules run again.

## Requirements

All seven stories work in the prototype.

| As a borrower, I want to | Done when |
| --- | --- |
| Describe my loan in my own words | Stated details fill the form, missing ones stay blank, and I’m told which are missing |
| See which lenders fit | Every lender appears once: fits, offers less, or doesn’t fit |
| Know why | Each result names the rule and compares it with my number |
| Compare true cost | Each offer shows APR with the fee included, EMI, total repaid and late charge |
| Improve my chances | Single changes that open more lenders are listed, with how many each adds |
| Avoid over-borrowing | A warning appears when every match would push EMIs above 40% of income |
| Control my data | Nothing is shared before I agree to each item, for one lender at a time |

## Matching rules

A lender fits only if the borrower passes every rule: loan purpose, type of work, income, credit score, time in work, age when the loan ends, loan size, loan length and EMI share. EMI share is all monthly EMIs divided by take-home income, which lenders call FOIR.

The fictional lenders cap EMI share at 40% to 60% and set minimum scores from 600 to 750. Real examples sit in or near those ranges: Bajaj Finserv describes [about 50% to 60%](https://www.bajajfinserv.in/telugu/what-is-foir-how-it-affect-personal-loan-approval) of income, and IDFC FIRST lists a [score of 710](https://www.idfcfirst.bank.in/finfirst-blogs/personal-loan/how-much-personal-loan-can-i-get-on-my-salary) for one loan.

If a borrower doesn’t know their score, the prototype assumes 700 and says so.

## What AI may and may not do

| AI may | AI may not |
| --- | --- |
| Turn a description into form fields the borrower checks | Decide, rank or change a match |
| Explain results in English or Hindi, using only calculated facts | Promise approval, or invent a lender or rate |
| Say when it can’t answer | Suggest hiding or changing true information |

If AI is unavailable, a basic text reader fills the form and matching still works.

## RBI rules that shaped the design

These come from the digital lending chapter of RBI’s [NBFC Credit Facilities Directions, 2025](https://rbi.org.in/scripts/BS_ViewMasDirections.aspx?id=12957), as updated on 15 July 2026. A compliance expert must review the design before any real launch.

| Rule | Paragraph | In the prototype |
| --- | --- | --- |
| Show all matching offers and name unmatched lenders | 7(1) | All eight lenders always appear |
| Show amount, length, APR, repayment, penal charges and a key facts link | 7(3) | On every offer |
| Rank only by a metric disclosed in advance | 7(4) | Lowest APR first, stated on the page |
| Give a cooling-off period of at least one day | 11(1) | Shown in the key facts |
| Collect data only as needed, with explicit consent | 13(1) | Separate consent boxes, none pre-ticked |

## Success measures

The main measure is the share of applications that the matched lender approves. It shows whether matches are honest, which clicks alone would not. Targets need a baseline from real use.

| Measure | What it tells us |
| --- | --- |
| Approved ÷ submitted applications | Whether matches are accurate |
| Borrowers who reach results ÷ those who start | Whether the form is easy enough |
| Form fields AI filled correctly ÷ fields stated | Whether AI reading can be trusted |
| Missed first EMIs | Guardrail: whether we match people to loans they can’t afford |

## Scope

- **In the prototype:** personal and small business loans, eight fictional lenders, matching, explanations, key facts and consent.
- **Next:** real lender rules, a credit score check with consent, Hindi screens, and follow-up messages for unfinished applications.
- **Not planned:** approving loans, handling money, or home and vehicle loans.

## Risks

| Risk | Response |
| --- | --- |
| Lender rules change and matches go stale | Date every rule set, and hide a lender whose rules are out of date |
| Borrowers read a match as an approval | “Likely matches, not approvals” sits above the offers |
| AI misreads an amount, such as lakh for thousand | The borrower checks the form, and impossible values are dropped |
| Borrowers enter flattering numbers | Verify income and score after consent, then match again |

## Open questions

- [ ] Do borrowers trust a match more when they see the reasons? Test with five people.
- [ ] Would they rather type a description or fill in the form?
- [ ] Does naming lenders that don’t fit help, or discourage?
- [ ] How often would real lenders update their rules?

## How AI was used

Claude researched the rules, wrote the matching code and screens, and drafted this PRD.

| Step | What AI did | What was checked or corrected |
| --- | --- | --- |
| Research | Found RBI’s May 2025 digital lending directions | They had since moved into the November 2025 directions, so the rules were re-read there |
| Matching code | Wrote the rules and APR calculation | Ten automated tests pass, including 20,000 random borrowers with no rule broken |
| Text reader | Wrote the basic reader | It read “shop for 4 years” as a 4-year loan. This was fixed and a test added |
| Screens | Built the clickable prototype | Clicked through in a browser, with layout checked at phone and desktop widths |

The live AI answers have not been measured yet. Before relying on them, write 30 sample descriptions in English and Hinglish and count the fields read correctly.
