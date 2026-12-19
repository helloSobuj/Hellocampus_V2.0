# HelloCampus — Design System

**Visual authority:** The GitHub HTML at [index.html](../index.html) is the baseline for the look and feel. This document translates its existing design into guidance for the React and TypeScript implementation. Codex is the primary development tool. Product and architectural scope remain in the PRD and engineering documents.

## School branding and dynamic themes

Each school can configure its own logo, school name, and primary theme color. Resolve branding from the verified school context and scope its theme to that school. Derive accessible button, hover, active, tint and text colors from its selected color, while keeping semantic status colors recognizable and maintaining readable contrast. Offer a preview and reset to the default GitHub green theme. Use the school's logo in school-facing identity areas with sensible sizing and fallback when unavailable. Keep the HelloCampus provider brand separate. Preserve the reference shell, layout, spacing, type, component shapes, icon style and interaction patterns across school themes. Theme configuration and persistence are implementation requirements for future development, not capabilities of the current HTML prototype.

## Role dashboards

Use the same shared shell and components for each role, with navigation and information adapted to the authorized role. The following dashboard scope comes from the product requirements.

## 6. Role-specific dashboards

| Role | Primary information and actions |
|---|---|
| Super Admin | Tenants, subscription status, platform usage, plugin releases, support, operational health |
| School Admin | Reference dashboard above, daily school operations, users, branding and module management |
| Principal / School Owner | Academic and financial summaries, approvals, exceptions and trends |
| Teacher | Today's classes, routine, attendance, homework, marks, notices |
| Class Teacher | Assigned class, attendance and corrections, class progress, guardian contact and notices |
| Finance Officer | Collections, invoices, due balances, receipts, reconciliation and approvals where assigned |
| Admissions Officer | Applications pipeline, pending review, assessments, admission conversion |
| Guardian | Multi-child selector, attendance, homework, fees, results, routine and notices |
| Student (optional account) | Own classes, assignments, results, attendance and notices |
| Operational staff | Shared shell with role/module-specific actions for library, HR, transport, hostel, health and inventory; no unrelated sensitive fields |

Use role-scoped navigation configurations, not duplicated dashboard apps. Provide a labeled demo-only role and synthetic school switcher, including multi-child guardian. Real authorization, tenant isolation and permission enforcement are explicitly deferred to backend stage; frontend controls are not security boundaries.


Pathshala uses a pale sage canvas, white cards, deep green actions, and tinted status chips. Most screens share a simple hierarchy: large numbers for scanning, compact bold titles for orientation, and muted metadata for supporting detail. Phosphor icons and bilingual typography carry that identity from the dashboard into operational screens.

This guide records the existing visual rules and proposes how to reuse them as the school management system grows.

## Color

| Role | CSS variable | Value |
| --- | --- | --- |
| Page canvas | `--bg` | `#F4F6F1` |
| Card and sidebar | `--surface` | `#FFFFFF` |
| Input, hover, and nested surface | `--surface-soft` | `#FAFBF8` |
| Divider and stronger border | `--border`, `--border-strong` | `#E4E9DF`, `#D8E0D2` |
| Primary, secondary, and muted text | `--ink`, `--ink-2`, `--ink-3` | `#1C2A22`, `#4C5B51`, `#7C8A80` |
| Brand accent | `--green` | `#1E7A4F` |
| Primary action and selected text | `--green-deep` | `#14532D` |

Use a tinted background with its dark foreground for chips and icon tiles. Keep the same status label and color across lists, charts, and detail views.

| Tone | Tint | Foreground | Existing examples |
| --- | --- | --- | --- |
| Green | `#E6F2E9` | `#14532D` | Present, collected, active |
| Amber | `#FBF0D8` | `#7A5510` | Late, due, needs attention |
| Rose | `#FBE9E8` | `#8A2F2D` | Absent, overdue |
| Blue | `#E4EEFB` | `#1F4E7A` | Information, bank payments |
| Violet | `#ECE9F9` | `#4C3F85` | Scholarships and categorical accents |

The prototype has a light theme. Chart fills, payment-method colors, and some avatar colors are separate literals. When extracting the tokens, retain their current values and give recurring literals a shared role as they are reused. [Color and typography source](../index.html#L14)

## Type and geometry

| Element | Existing treatment |
| --- | --- |
| Body | Plus Jakarta Sans, 15px, line height 1.5 |
| Bangla | Tiro Bangla first, then Plus Jakarta Sans and serif fallback. The language class removes letter spacing. |
| Navigation and directory text | Navigation 14px/600, row names 13.5px/700 |
| Card title and subtitle | 15px/800 title, 12px subtitle |
| KPI value | 34px/800 with tight tracking, 27px at mobile widths |
| Supporting metadata and chips | Commonly 11–12.5px. Chip labels are 11.5px/700. |
| Corners | 18px cards, 16px nested cards, 11–13px controls and icon tiles, 999px pills |
| Elevation | Card shadow `0 1px 2px rgba(28,42,34,.04), 0 8px 24px rgba(28,42,34,.04)`. Stronger shadows belong to floating surfaces. |
| Spacing | 22px content inset, 18px grid gap, 20px card padding. Nested grids commonly use 12px gaps. Mobile uses 14px content inset and grid gap with 16px card padding. |

Use Phosphor regular icons in navigation and bold Phosphor icons inside tinted tiles and action buttons. A standard card icon tile is 36px square with a 19px icon. Most control feedback transitions run for 120–180ms. Card entry uses a 550ms rise, and the CSS respects reduced-motion preferences. [Card styles](../index.html#L189) · [Responsive and motion rules](../index.html#L486)

## App shell and layout

- **Above 1180px** — Use the sticky 68px topbar and 264px desktop sidebar, collapsible to 80px. Center the content at a maximum of 1440px. Use the 12-column grid for four 3-column KPIs, an 8/4 analytics or directory split, and 12-column working surfaces.
- **At 1180px and below** — KPIs generally become two per row, and primary directories and large charts take the full width. Use the existing grid span rules as the starting point for each module.
- **At 900px and below** — The sidebar becomes a drawer with a scrim, and the floating bottom navigation appears. The topbar drops global search and other secondary content. Reserve space beneath long lists for the bottom bar throughout this range. The current explicit 108px content bottom padding starts at 640px.
- **At 640px and below** — Most content cards stack, and compact KPIs stay two across. Allow filters and tables to scroll locally. The existing table wrapper scrolls a table with a 520px minimum width.

Use the desktop active treatment consistently: pale green fill, deep green text, and a narrow green rail. On mobile, the selected bottom-navigation icon sits in a pale green pill. [Shell source](../index.html#L51) · [Grid and mobile rules](../index.html#L413)

## Components to reuse

| Component | Existing classes | How to compose it |
| --- | --- | --- |
| panel and header | `.card`, `.card-head`, `.card-ic`, `.card-title`, `.card-sub` | White surface, tinted icon tile, title and optional subtitle, with a trailing filter, chip, or action |
| KPI | `.kpi-row`, `.big-num`, `.kpi-label`, `.kpi-foot` | Lead with the metric. Show its unit and time period where needed, then add a short comparison or status. |
| primary and secondary actions | `.btn-primary`, `.icon-btn` | Use solid deep green for the main action and bordered light controls for supporting actions. Extract the inline secondary button treatment when it becomes shared. |
| pills and selectors | `.chip`, `.filter-chip`, `.seg`, `.att-status-btn` | Use chips for read-only status, filter chips to change the visible records, and segments for short mutually exclusive choices. |
| directory row | `.stu-item`, `.avatar`, `.who`, `.stu-att` | Place avatar and identity at the start, secondary details below the name, and metrics or status at the end. Use a table when comparing several columns matters. |
| collection tile | `.class-card`, `.dept-card`, `.mini-track` | Use a pale nested tile for a class, department, or category with a count and one supporting metric. |
| form and table | `.field`, `.field-label`, `.input`, `.data-wrap`, `.data-table` | Keep visible labels, soft 42px inputs, and compact divided rows. Pair forms with one clear submit action and feedback near the relevant field or action. |
| charts | `.chart-box`, `.legend-row`, `.donut-wrap` | Use Chart.js smooth lines and light fills for trends, rings for proportions, and short progress bars for comparisons. Include a text legend or equivalent data summary. |

The dashboard attendance chart hard-codes an 88–100% y-axis while the late series is around 2–3%. Choose a scale or separate plot that makes both series visible when reusing this pattern. [Component styles](../index.html#L189) · [Chart configuration](../index.html#L1908)

## Build the remaining modules

Start by extracting the shared tokens, app shell, card variants, buttons, fields, chips, directory rows, and table wrapper. Use them to rebuild one existing route, such as Students, and compare its desktop and mobile layout in both languages before composing additional screens. Keep the shared components responsible for presentation and interaction states, while each module supplies the labels, records, and permissions.

| Screen type | Pattern to extend |
| --- | --- |
| People and academic directories | Students and Teachers use KPIs, category tiles and a searchable directory. Apply this pattern to Classes & Sections and Library. |
| Daily operations | Attendance uses class, section, and date controls above a roster, row-level status choices and a count summary. Reuse the filter-and-work-area layout for schedules and exam rosters. |
| Finance | Lead with totals, then show a trend and breakdown followed by a transaction or payroll table. Keep payment method labels distinct from payment status. |
| Reports and administration | Compose report tiles, history tables, grouped settings fields, preference rows, and compact support lists from the same components. |

Dashboard, Students, Teachers, and Attendance are the only views selected by the current routing function. Classes, Exams, Routine, Library, Fees, Payroll, Reports, Settings, and Support already have hidden layout markup. Classes, Routine, and Fees currently scroll to dashboard sections, while the other entries fall back to the dashboard. The source uses inline sample data. Attendance edits live in memory, and its save action displays confirmation without persisting the records. Build navigation and actual data states for the full system, including loading, empty, error, disabled, and confirmed-save states. [Module markup](../index.html#L1198) · [Attendance interaction](../index.html#L1814) · [View switching](../index.html#L2092) · [Sidebar handlers](../index.html#L2174)

## Bilingual and accessibility checks

- Keep English and Bangla in the component contract. The prototype uses `data-en` / `data-bn` and updates the document language, placeholders, digits, and chart labels. Check both locales with long names, dates, percentages, and Bangladeshi taka amounts so controls can wrap without clipping.
- Use `--ink-2` for small text that users need to read. The current `--ink-3` gives approximately 3.62:1 on white and 3.33:1 on the canvas, below the 4.5:1 target for normal text.
- Give controls a visible focus state and an accessible name, including collapsed navigation, icon-only actions, and settings switches. Associate visible field labels programmatically and expose selected filter and attendance states. Retain keyboard focus when a row updates.
- Check drawer dismissal and focus return, long lists above the mobile navigation, table overflow, reduced motion, and chart summaries. Use explicit status words alongside color.

[Language implementation](../index.html#L2132) · [Base focus rules](../index.html#L37)
