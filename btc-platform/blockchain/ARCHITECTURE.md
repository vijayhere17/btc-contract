# Quantara Architecture Refactor Notes

## Dependency graph

```
BTCPlanCore
  → TreasuryManager.processContribution
  → IncomeManager.startPackage
  → ContributionReward.processContribution
  → ContributionBooster.processPackage / processDirectContribution
  → InterdependentReward.activateRoi
  → RankReward.recordPackageVolume
  ← IncomeManager.completePackage (callback)

IncomeManager
  → BTCPlanCore.completePackage

InterdependentReward
  → IncomeManager.recordIncome(ROI)
  → TreasuryManager.paySelfRoi
  → RankReward.processRoiIncome / processSameRankIncome
  ← BTCPlanCore.deactivateRoi

ContributionReward / ContributionBooster / RankReward
  → IncomeManager.recordIncome(type)
  → TreasuryManager.payWorkingIncome

CommunityBuilder
  → IncomeManager.recordIncome(Community)
  → TreasuryManager.payCommunityBuilder
  ← RankReward.updateUserPoints
```

## Per-contract changes

### BTCPlanCore
- **What:** Ownership of registration, package activation/progression, sponsor validation, `completePackage`, events, `ReentrancyGuard`, `SafeERC20`. Removed reward calculation.
- **Why:** Match architecture; enable package unlock after income caps; harden access control.
- **Dependents updated:** IncomeManager, InterdependentReward, deploy/tests.
- **ABI:** Added `completePackage`, `getPackages`, `transferOwnership`, events. Removed obsolete upgrade/repurchase paths from tests.
- **Frontend:** Use `getNextEligiblePackage`, listen for `PackageActivated` / `PackageCompleted`. Registration now requires registered sponsor (unless zero/root).

### TreasuryManager
- **What:** Kept 25/3/2/70 (+ charity 5% of total) split. Added `payWorkingIncome`, `workingPayers`, events, `SafeERC20`, reentrancy guards. Removed non-paying `useWorkingFund`.
- **Why:** Working income (contribution/booster/rank) must actually transfer tokens.
- **Dependents:** ContributionReward, ContributionBooster, RankReward, deploy (setWorkingPayer).
- **ABI:** `payWorkingIncome`, `setWorkingPayer`; removed `useWorkingFund`.
- **Frontend:** Read fund balances unchanged; payouts now hit wallets.

### IncomeManager
- **What:** `startPackage` (resets package income window), typed `recordIncome(IncomeType)`, fixed 3X ROI / 4X total caps, notifies core on completion, typed earned getters. Removed rank-based ROI multipliers and debug setters.
- **Why:** Single source of truth; package-scoped caps; stop all income at 4X.
- **Dependents:** All reward contracts + BTCPlanCore.
- **ABI:** Breaking — `addPrincipal` → `startPackage`; `recordIncome(user,amount,bool)` → `recordIncome(user,amount,IncomeType)`; added typed getters; removed `setRankReward` / `debugSetRoiIncome` / `workingIncome`.
- **Frontend:** Switch to new income getters (`roiEarned`, `contributionEarned`, …, `totalEarned`) and IncomeType enum (0–4).

### InterdependentReward
- **What:** Calculate/claim ROI only. No local income/cap storage. `activateRoi` restarts packages; `deactivateRoi` on completion. Max 1% daily; budget 5% of ROI pool; no artificial min BPS. Constructor no longer needs token.
- **Why:** Caps belong in IncomeManager; support multi-package progression.
- **ABI:** Removed `addRoiPrincipal`, `debugDaysPassed`, token ctor arg; `RoiAccount` no longer has `roiEarned`/`totalEarned`; added `deactivateRoi`.
- **Frontend:** Read earned amounts from IncomeManager; ROI account only exposes principal/lastClaim/isActive.

### ContributionReward / ContributionBooster / RankReward
- **What:** Calculate → `IncomeManager.recordIncome` → `Treasury.payWorkingIncome`. Require treasury wiring. RankReward no longer takes BTCB token or exposes rank-based income-cap multipliers.
- **Why:** No duplicated caps; working income actually paid.
- **ABI:** Added `setTreasury`; RankReward ctor empty; removed `getIncomeCapMultiplier`.
- **Frontend:** Rank income still via `rankIncome` / `sameRankIncome`; booster remains 5% extra.

### CommunityBuilder
- **What:** Uses shared `IIncomeManager` / `ITreasuryManager`; community income type; events.
- **ABI:** Mostly compatible; `recordIncome` type is Community (4).

### Interfaces
- Extracted to `contracts/interfaces/*` and shared across contracts.

### Deployment
- `scripts/deploy.ts` fully wires authorizations and working payers.
- `hardhat.config.ts` makes BNB testnet optional when env vars missing.
- Obsolete Counter ignition module removed.

## Testnet readiness

Contracts compile, deploy script succeeds, and 24 Mocha tests pass covering package progression, treasury split, ROI claim, income caps, and reward payouts.
