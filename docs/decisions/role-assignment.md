# Role Assignment in Employer Roles Drawer — Decided from `/proto/role-assignment`

- **Direction**: Inline Chip Strip (`Team admin` + `Reviewers` two-row key-value chip flow with `Avatar` pills and inline `+ Add` popover).
- **Why**: Most opens of `EmployerJobDetail` are for reviewing job specs and jumping to candidates; reviewer assignment is an occasional edit. Keeping ownership to ~60–70px preserves above-the-fold visibility for **About this role** and **What we're looking for**.
- **Rejected**:
  - *Dropdown + Tags* (baseline): Two stacked sections plus a full-width form dropdown felt heavy when viewing read-only or rarely editing.
  - *People List*: Full roster rows with job titles pushed job details down the drawer.
  - *Checklist Panel*: Inline unassigned reviewer rows added unnecessary vertical height if teams grow.
