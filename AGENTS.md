# Agent Instructions

| When working on | Read |
| --- | --- |
| Implementing or changing feature behavior | [Product requirements](docs/requirements.md) |

## Verification

Run these commands from the repository root to verify changes. Verification succeeds only when everything passes with no errors, warnings, failed or skipped tests, or unused code.

```bash
pnpm knip
pnpm -r typecheck
pnpm lint --deny-warnings
pnpm --filter @mbs/client test:run
TEST_DATABASE_URL=<test-database-url> pnpm --filter @mbs/server test:run
pnpm fmt:check
```

## Latest Information

- When current information matters, use Context7 or web search—whichever fits best—and prefer official sources.
- Before consulting library documentation, check the relevant workspace package's installed version; use its package manifest and lockfile to confirm the intended version. Client and server dependencies can differ, so use documentation for the version relevant to the code being changed.
