---
"@deegital/vue-3-trustup-io-translations": patch
---

Load the live and build translation files in parallel, each with a 5 s timeout and a validated body, so a blocked, hanging or invalid live file falls back to the build file. Messages no longer wait for the available locales, and `init()` is idempotent so callers can await it.
