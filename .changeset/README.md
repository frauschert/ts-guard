# Changesets

This repository uses [Changesets](https://github.com/changesets/changesets) to manage versioning, changelogs, and npm releases.

## Adding a changeset

When making a user-facing change (new feature, bug fix, or breaking change), run:

```bash
npx changeset
```

Follow the prompts to choose the bump type (`patch`, `minor`, or `major`) and write a brief summary for the changelog. Commit the generated markdown file in `.changeset/` along with your changes.

## Releasing

Merging to `main` triggers the release workflow (`.github/workflows/publish.yml`), which:

1. Opens or updates a **"chore: version packages"** pull request that consumes pending changesets, updates `package.json`, `package-lock.json`, and `CHANGELOG.md`.
2. When that pull request is merged into `main`, builds the package, runs checks, creates the git tag and GitHub Release, and publishes to npm with provenance via GitHub Actions OIDC trusted publishing.

## Prereleases

To start a prerelease channel (for example `alpha`):

```bash
npx changeset pre enter alpha
```

To return to normal releases:

```bash
npx changeset pre exit
```
