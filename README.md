# afterhours-target

<!-- rehearsal: throwaway green PR, comment-only change, 19 Dec 2026 -->

Disclosed seeded target for [AfterHours](https://github.com/MohammadArsalan2049/afterhours)
(WeMakeDevs Night Shift, 17–23 Dec 2026, Team **404 Sleep Not Found**).
MIT licence.

## Seeded disclosure (plain)

**This legacy code was written to contain realistic Sonar-detectable
flaws.** It is a small sample app (`src/auth.js`, `src/billing.js`,
`src/orders.js`, `src/reports.js`, `src/users.js`) deliberately seeded
with the kind of security debt a neglected codebase accumulates:

- weak hash algorithms in sensitive contexts (`javascript:S4790`)
- `eval`-style dynamic code execution (`javascript:S1523`)
- regexes vulnerable to exponential backtracking / ReDoS (`javascript:S5852`)
- publicly writable directories used unsafely (`javascript:S5443`)
- `PATH` handling that may include writable directories (`javascript:S4036`)
- pseudorandom number generators in security contexts (`javascript:S2245`)

**The Sonar issues themselves are real.** SonarQube Cloud genuinely
detects them on this pushed code — at the 19 Dec 2026 baseline: **32 open
issues, all vulnerabilities (22 CRITICAL, 4 MAJOR, 6 MINOR), quality gate
red (ERROR, new security rating 4), 684 NCLOC**, project
`MohammadArsalan2049_afterhours-target` in org `mohammadarsalan2049`
(automatic analysis). Baseline proof and the exact API URLs to re-pull
after the run live in the AfterHours repo: `docs/sonar-proof.md` and
`reports/sonar-baseline-19dec.json`.

What is seeded is the flawed legacy code. What is **not** faked: the
detection, the gate, or the fixes. The AfterHours janitor (Omega agents
triaging, Tirion writing every fix) has to produce real code changes that
keep the behaviour tests below green and pass the Sonar PR quality gate
before anything merges. The gate will not be weakened to make this repo
look clean, and `NOSONAR`-style suppression is rejected by the janitor's
diff guard. Expected outcome is **15–20 of the 32 issues fixed** in the
official overnight run, the rest honestly parked as needs-human with
reasons in the morning report — a forecast, not a promise.

Authorship, honestly: the seed was prepared under Muse orchestration and
expanded by Tirion; this README is Muse's. Full audit in the AfterHours
repo, `docs/authorship-audit.md`. Any demo credentials/keys in the seeded
code are fake sample values, not real secrets.

## Status (19 Dec 2026)

- SonarQube Cloud: https://sonarcloud.io/summary/overall?id=MohammadArsalan2049_afterhours-target&branch=main
- Gate red (ERROR) with 32 open issues — that is the intended starting
  state for the overnight run, not an accident.
- No janitor fix has merged yet; live shakedown is conditional on a
  supervised PR first (see AfterHours README status section).

## How the tests run

Behaviour tests (`test/app.test.js`, Node's built-in test runner, no
dependencies to install) pin down what the sample app must keep doing
while its flaws are fixed — invoice totals, discounts, order status,
session handling, CSV/report helpers, and so on. A fix that breaks
behaviour fails verification and does not merge.

From this repo's root, with Node ≥ 18:

```bash
node --test test/app.test.js
```

All tests must pass before and after every fix. There is no build step
and no `npm install` needed (`package.json` declares no dependencies).
