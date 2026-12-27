# Where the AI was wrong (running notes)

Write each one as it happens: what it produced, how I caught it, what I changed.

## npm dropped Vitest's native binary (Dec 27, ~12:40 PM PT)

- **What happened:** after `npm install -D tsx`, Vitest crashed ("Cannot find native binding"), a known npm bug with optional dependencies.
- **First fix the AI made:** pinned `@rolldown/binding-darwin-arm64` as a *devDependency*. That works on a Mac but would make `npm install` fail on Vercel's Linux build (the package only installs on macOS).
- **Caught by:** reviewing the fix before deploying it.
- **Changed to:** `optionalDependencies`, which npm skips on other platforms.
