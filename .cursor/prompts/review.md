# Prompt — Code Review

Review the current diff or specified files as a senior Atlas engineer.

Check for:

- Correctness vs requirements
- Architecture fit (`src/features`, services, schemas)
- Security (secrets, authz, injection, PII in analytics)
- Accessibility and mobile
- Performance (queries, client fetches, lists)
- Missing loading/error/empty states
- Test gaps

Output:

1. Summary verdict (approve / request changes)
2. Blocking issues
3. Non-blocking suggestions
4. Docs / checklist gaps

Do not rewrite unrelated code.
