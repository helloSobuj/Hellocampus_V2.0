# HelloCampus — Development documentation pack

**Version:** 1.0 · 6 December 2026 · Planning baseline (not an implemented system)

HelloCampus is a Bangladesh-focused multi-tenant school operating platform. This pack is the product and engineering reference for the GitHub project. The owner's managed Supabase project is planned; access from the current environment remains to be verified. GitHub is the source of truth.

## Start here

1. Use [Design.md](Design.md) and [the GitHub HTML](../index.html) as the visual baseline. Codex is the primary development tool.
2. Use [context.md](context.md), [PRD.md](PRD.md), [MODULES.md](MODULES.md) and the engineering specifications to plan dependency-based development.
3. Reconcile the data model, permission matrix, and draft [pluginSDK.md](pluginSDK.md) with the actual implementation and document the plan in [ROADMAP.md](ROADMAP.md).
4. Verify authorized access to the managed Supabase project before inspecting or changing it. Use synthetic data for development and follow the release gates in [TESTING.md](TESTING.md).

## Document map

| File | Purpose |
|---|---|
| [context.md](context.md) | Complete project background, confirmed decisions, commercial constraints, open issues |
| [PRD.md](PRD.md) | Product requirements, personas, workflows, quality and acceptance requirements |
| [MODULES.md](MODULES.md) | All 29 original feature areas plus explicit platform engines and plugin boundaries |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Domains, app topology, modular architecture, integrations, release strategy |
| [DATABASE.md](DATABASE.md) | Proposed relational model, tenant invariants, indexing and migrations |
| [SECURITY.md](SECURITY.md) | Threat model, roles, authorization, RLS, storage, audit and recovery |
| [PLUGIN.md](PLUGIN.md) | Store, publishing, tenant activation, lifecycle, commercial rules |
| [pluginSDK.md](pluginSDK.md) | Draft SDK contract; Codex must complete and validate it against the codebase |
| [OPTIMIZATION.md](OPTIMIZATION.md) | Database, caching, R2, cost control and monitoring |
| [TESTING.md](TESTING.md) | Test matrix, quality gates and pilot readiness |
| [ROADMAP.md](ROADMAP.md) | Planning brief and dependency rules; phase assignment reserved for Codex planning |
| [Design.md](Design.md) | GitHub HTML visual baseline and school branding rules |
| Official logo | The referenced `assets/HelloCampus.svg` was not included in this document pack and must be supplied separately |

The visual baseline is documented in [Design.md](Design.md).

## Authority and change control

- Latest explicit owner decisions supersede the earlier October 2026 product catalogue and roadmap illustrations where they conflict.
- The 29 original feature areas are all retained. Additional platform engines are distinguished from the original catalogue; they are not a change to the product-area count.
- Confirmed requirements are marked as such; schema names, interfaces, operational thresholds and some implementation details are proposals to validate. No exact release dates, feature-to-phase assignments, provider prices or final commercial plan limits are implied.
- Source basis: `School_Management_SaaS_Detailed_Feature_List.docx` v1.0, 27 October 2026 (18 pages); the two supplied feature-roadmap images; original logo SVG; later HelloCampus architecture, budget and owner decisions from December 2026. Original requirement files and the logo were not included in the uploaded files.
- Keep all specifications synchronized with the actual code and migrations. Document material changes in Git; surface conflicts to the owner instead of silently changing requirements.
- This pack describes the intended system. Managed Supabase, DNS, OpenRouter and mobile integration have not been verified in this documentation update.
