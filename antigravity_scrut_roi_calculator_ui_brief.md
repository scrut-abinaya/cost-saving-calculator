# Scrut Compliance Cost Reduction Calculator — Antigravity Implementation Brief

## Goal
Build a sleek, interactive ROI calculator that estimates annual compliance cost reduction from Scrut. The calculator should compare **current compliance cost without automation** vs. **cost after Scrut**, then show gross savings, net savings, and reduction percentages.

The revised model must use a full matrix across:

- Organization size: `0-100`, `100-500`, `500+`
- Framework scope: `1 framework`, `2-3 frameworks`, `4+ frameworks`

The key modeling change is that framework count now scales baseline effort using effort factors. This fixes the earlier issue where framework count only added a small $600-$2,000 savings delta.

---

## Data source
Use the CSV file:

`scrut_compliance_cost_reduction_revised_matrix_v1_1.csv`

Treat each row as a precomputed scenario. The frontend can either:

1. Read the matching row directly based on user selections, or
2. Recalculate dynamically using the assumptions in the selected row.

Recommended for the first implementation: **read from the scenario matrix directly**.

---

## Required user inputs

### 1. Organization size
Dropdown options:

- `0-100`
- `100-500`
- `500+`

Map to `org_size_label` in the CSV.

### 2. Framework scope
Dropdown or segmented control options:

- `1 framework`
- `2-3 frameworks`
- `4+ frameworks`

Map to `framework_scope` in the CSV.

### 3. Scrut annual subscription
Input field with default value pulled from `scrut_subscription_default_usd`.

Allow the user to override this value. If overridden, recalculate:

```ts
netSavings = totalBeforeUsd - (totalAfterExclSubscriptionUsd + userSubscription)
netReductionPct = netSavings / totalBeforeUsd
```

---

## Core CSV fields to use in UI

### Hero KPI cards
Use these fields:

- `total_before_usd`
- `total_after_excl_subscription_usd`
- `gross_savings_usd`
- `gross_reduction_pct`
- `scrut_subscription_default_usd`
- `net_savings_usd`
- `net_reduction_pct`

### Cost breakdown chart
Use these fields:

Before Scrut:

- `engineering_labor_before_usd`
- `grc_labor_before_usd`
- `security_labor_before_usd`
- `consultant_spend_before_usd`

After Scrut:

- `engineering_labor_after_usd`
- `grc_labor_after_usd`
- `security_labor_after_usd`
- `consultant_spend_after_usd`

### Effort explanation section
Use these fields:

- `engineering_effort_factor`
- `grc_effort_factor`
- `security_effort_factor`
- `consultant_effort_factor`
- `engineering_hours_before_scaled`
- `grc_hours_before_scaled`
- `security_hours_before_scaled_excl_audit`
- `audit_remediation_hours_before`

---

## Calculation logic

### Scenario lookup

```ts
const selectedScenario = rows.find(row =>
  row.org_size_label === selectedOrgSize &&
  row.framework_scope === selectedFrameworkScope
);
```

### Subscription override

```ts
const subscription = userSubscription ?? selectedScenario.scrut_subscription_default_usd;

const totalBefore = selectedScenario.total_before_usd;
const totalAfterExclSub = selectedScenario.total_after_excl_subscription_usd;
const grossSavings = selectedScenario.gross_savings_usd;
const grossReductionPct = selectedScenario.gross_reduction_pct;

const totalAfterInclSub = totalAfterExclSub + subscription;
const netSavings = totalBefore - totalAfterInclSub;
const netReductionPct = netSavings / totalBefore;
```

### Formatting helpers

```ts
const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

const formatPercent = (value: number) =>
  `${Math.round(value * 100)}%`;
```

---

## UI direction

### Visual style
Create a modern B2B SaaS calculator experience.

Suggested style:

- Dark navy hero section
- Clean white cards
- Soft blue/teal accent color
- Rounded cards, subtle shadows, high whitespace
- Clear enterprise SaaS feel, not a spreadsheet feel

Suggested theme tokens:

```css
--bg-page: #F6F8FB;
--bg-hero: #102B56;
--bg-card: #FFFFFF;
--accent: #1E88E5;
--accent-soft: #E8F3FF;
--text-primary: #102033;
--text-muted: #607089;
--border: #DDE6F0;
--success: #168A5B;
```

---

## Page layout

### 1. Hero
Title:

**Compliance Cost Reduction Calculator**

Subtitle:

Estimate how much compliance effort and spend Scrut can reduce across teams, frameworks, consultants, and audit remediation.

CTA microcopy:

**Select your profile to see projected annual savings.**

---

### 2. Input panel
Create a sticky or top-level card with:

- Organization size dropdown
- Framework scope segmented control
- Scrut subscription input
- Reset to default button

Add helper text under framework scope:

> Framework count scales baseline effort because audits are often staggered through the year, increasing GRC, security, engineering, and consultant workload.

---

### 3. KPI cards
Show four cards:

1. **Gross savings**
   - Value: `gross_savings_usd`
   - Subtext: `gross_reduction_pct` reduction before subscription

2. **Net savings**
   - Value: recalculated `netSavings`
   - Subtext: `netReductionPct` reduction after subscription

3. **Before Scrut**
   - Value: `total_before_usd`
   - Subtext: Current annual compliance cost

4. **After Scrut**
   - Value: `totalAfterInclSub`
   - Subtext: Includes subscription

Make Net Savings the visually dominant card.

---

### 4. Cost breakdown
Use a grouped bar chart comparing before vs after for:

- Engineering labor
- GRC labor
- Security labor
- Consultant spend

Display values as USD.

Recommended chart library:

- Recharts
- Tremor
- Nivo
- Chart.js

---

### 5. Effort model explainer
Show a compact table:

| Team | Effort factor | Before effort/spend | Reduction rate |
|---|---:|---:|---:|
| Engineering | `engineering_effort_factor` | `engineering_hours_before_scaled` hrs | `engineering_reduction_rate` |
| GRC | `grc_effort_factor` | `grc_hours_before_scaled` hrs | `grc_reduction_rate` |
| Security | `security_effort_factor` | `security_hours_before_scaled_excl_audit` hrs | `security_reduction_rate` |
| Consultant | `consultant_effort_factor` | `consultant_spend_before_scaled_usd` | `consultant_reduction_rate` |

Add an additional note:

> Audit remediation is modeled as additive security work and uses a separate reduction rate.

---

## Important modeling note to include in UI

Add this in a small disclaimer/footer:

> This calculator provides directional estimates based on benchmark assumptions and Scrut survey inputs. Actual savings vary based on audit timing, framework overlap, control maturity, team structure, consultant dependency, and subscription terms.

---

## Acceptance criteria

- User can select any of the 9 combinations.
- The selected row from the CSV updates all cards and charts instantly.
- Subscription can be overridden manually.
- Net savings recalculates live when subscription changes.
- The UI clearly explains why framework complexity changes savings.
- The output feels like a polished SaaS ROI calculator, not a spreadsheet clone.

---

## Optional enhancements

### Add scenario comparison
Allow users to compare `1 framework` vs `4+ frameworks` for the same org size to show how staggered audits increase compliance effort.

### Add share/export
Add a button to export the selected scenario as PDF or copy a summary for sales follow-up.

### Add ROI multiple
Formula:

```ts
roiMultiple = netSavings / subscription;
```

Display as:

> Every $1 spent on Scrut returns `$X` in estimated annual savings.
