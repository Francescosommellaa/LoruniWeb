# Loruni — optional example, not a substitute for repository evidence

Loruni is an internal operational ecosystem with different users and devices. The following reflects the owner's previously described requirements as of 2026-12-01; verify current route names, assignment, roles, real hardware, business policy and source of truth in repository/docs before acting. Do not apply these examples to other products.

| View | Actor / reported target | Design hypothesis to validate |
|---|---|---|
| Tavolo | Customer / tablet | Discovery, appetizing imagery, clear offers and ordering, allergy information, understandable total, no accidental commitment; avoid staff complexity |
| Banco Bar | Barman / 21:9 display | Rapid scanning, priorities, elapsed time, stable layout, prep status and clear handoff; avoid hiding important orders in tabs |
| Cameriere | Waiter / handheld | Mobile interrupted workflow, clear table/order association, safe one-handed actions where relevant, recover pending work |
| Cassa | Operator / Windows touch PC | Simultaneous operational awareness, accurate payments and receipts, explicit states, prevention of duplicate or unauthorized effects |
| Magazzino | Inventory operator / Android and Windows | Barcode flow, precise quantity/units, quick corrections, stock freshness and discrepancy recovery |
| Admin | Founder / Windows | System visibility and analysis; separate authorization from cashdesk and avoid conflating operator and administrator privileges |

Verify whether each device is touch, physical input or read-only, real viewing distance, peak service volumes, permission boundaries, network failure policy and actual workflow. Devices need realtime communication; never promise synchronized completion before server confirmation. Preserve role assignment; no privilege expansion for convenience. Intelligence belongs to warehouse per prior requirements; verify before changing access. Existing UI/design system conventions and current business rules take precedence over this example.

Example question for Banco Bar: if two orders arrive simultaneously and a drink is blocked, does the barman prioritize by arrival, table, prep dependency or service policy? This materially changes sorting, visibility and actions. Inspect existing logic before asking.

Example decision for Cassa: a compact list of open tables plus selected transaction details may outperform an ultra-minimal screen if simultaneous control is required. Compare against alternative workflows; retain safety and permission boundaries. Test payment pending, unknown outcome, retry without double charge and correction with authorized actor in safe fixtures only.

Example Tavolo: distinguish Experiences by real inclusions and price, not superficial visual badge. Preserve verified product catalog and allergen data; do not infer safety from missing ingredients. Test discovery, choice, changes, review and order confirmation without exposing staff controls. No unapproved price/menu changes.
