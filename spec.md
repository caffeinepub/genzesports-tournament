# Specification

## Summary
**Goal:** Make tournament slot counts dynamically reflect admin approval/disapproval actions, so that approving a player occupies a slot and disapproving a player frees a slot.

**Planned changes:**
- Update the backend Motoko actor so that `updateRegistrationStatus` increments `registeredSlots` when a registration is set to `approved` and decrements it when set to `disapproved`, with idempotency (no double-counting if status is unchanged) and a floor of 0.
- Update the public Tournaments page and TournamentCard component to refetch tournament data after any status change, ensuring displayed available slots (totalSlots minus registeredSlots) stay accurate and never show negative values.
- In the AdminPanel Registrations tab, show a success toast after approving ("Player approved — slot confirmed") or disapproving ("Player disapproved — removed from tournament"), immediately update the status badge on the registration row, and surface backend errors via an error toast.

**User-visible outcome:** When an admin approves or disapproves a player registration, the tournament's available slot count updates immediately on the public page, and the admin sees instant toast feedback and a live status badge update in the registrations panel.
