# BillWise AI — Smart Utility Bill Auditor

> **Understand your bill. Verify every charge. Know your next step.**

BillWise AI helps households investigate sudden electricity or water bill increases with **strict honesty**: it separates multimodal OCR extraction from deterministic tariff math and a 4-state verdict engine so it never accuses a utility without evidence.

## Architecture

```
[Bill PDF / Photo + Meter Photo]
               │
               ▼
  Gemini Multimodal Extraction (app/api/v2/audit/route.ts)
  (copies printed numbers only — zero arithmetic)
               │
               ▼
  User Review & Edit Gate (app/page.tsx)
               │
               ▼
  Deterministic Audit Engine (lib/tariffs.ts + lib/verdictEngine.ts)
   ├── calculateBill()     -> pure integer-paise slab/cess/subsidy math
   ├── 5 Checks            -> PASS / FLAG / NEEDS_DATA
   ├── Why It Rose         -> ranked rupee drivers (EN / TE / HI)
   └── 4-State Verdict     -> BILL_CORRECT | LIKELY_ERROR | EXPLAINED_BUT_HIGH | CANNOT_VERIFY
```

## Setup

1. Install dependencies:
   ```bash
   cd bill-audit-app
   npm install
   ```
2. Copy `.env.local.example` to `.env.local` and set:
   ```env
   GEMINI_API_KEY=your_google_ai_studio_key
   GEMINI_MODEL=gemini-2.5-flash-lite
   ```
3. Run tests, typecheck, and dev server:
   ```bash
   npm test
   npm run typecheck
   npm run dev
   ```

## Adding a New Utility Tariff

1. Open `lib/tariffs.ts` and add a new entry to `TARIFFS` (e.g., `BESCOM_DOMESTIC`) with `utility_id`, `utility_type`, `billing_type` (`"telescopic"` or `"all_units"`), `brackets`, `slabs`, `fixed_charge_per_kw`, `customer_charge`, `subsidy_rule`, `source_name`, and `last_verified_date`.
2. Update `resolveTariff(utilityType, boardCode)` in `lib/tariffs.ts` to match the new board code.
3. Add a unit test in `lib/__tests__/audit.test.ts` verifying `calculateBill()` for the new tariff.

## Known Limitations & Items to Verify

- **Tariff verification:** TGSPDCL/TGNPDCL monthly FPPCA and exact customer charges vary by TGERC periodic orders; HMWSSB meter rent / minimum charges should be verified against your latest bill.
- **Escalation channels:** Helpline numbers (`1912` for Telangana electricity, `155313` for HMWSSB) and CGRF/Ombudsman steps are provided as preliminary guidance; confirm local division details on your bill.
- **Disclaimer:** This is a preliminary audit, not an official determination.
