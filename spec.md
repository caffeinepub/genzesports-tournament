# Specification

## Summary
**Goal:** Fix the admin tournament creation flow end-to-end by wiring up the backend Motoko `createTournament` function to the frontend mutation and form submission.

**Planned changes:**
- Fix the backend Motoko actor's `createTournament` function to accept all required fields with correct types and return a `Result.Result<Nat, Text>` as a public shared update call
- Fix the `useCreateTournament` mutation in `useQueries.ts` to correctly call the backend actor with all required fields mapped to the proper types, and invalidate the tournaments query on success
- Fix the `TournamentForm` component to correctly invoke the create/update mutations, show a success toast on completion, reset/close the form, and display an error message on failure

**User-visible outcome:** Admins can successfully create tournaments from the admin panel — the form submits without errors, a success toast appears, and the new tournament shows up immediately in the tournament list.
