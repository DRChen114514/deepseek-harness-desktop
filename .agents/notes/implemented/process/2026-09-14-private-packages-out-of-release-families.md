# Agent Note: Private workspace packages stay out of every release family

Status: implemented

English | [中文](2026-09-14-private-packages-out-of-release-families.zh.md)

## Problem

`apps/desktop` is a workspace app — the Electron wrapper that boots the web UI — and its manifest sets `private: true` because it ships through the desktop entry, not through npm. [Release-family discovery](2026-08-10-npm-release-sequences.md) selects members by glob (`packages/*/*/package.json`, `apps/*/package.json`, `vendor/*/package.json`), and the app matches the dsh family's `apps/*` pattern.

Discovery therefore read a manifest npm refuses to publish as one of the family's members, and pack failed on it. The app declares no `files` policy, so `pnpm pack` carried `src/` into its tarball and the family's payload policy rejected packed sources: `@deepseek-ai/dsh-desktop publishes source file package/src/main.ts`. Membership was the defect, not the manifest: a private member that packed a clean tarball would have stayed in the publish order and failed later, in the publish step that runs only behind the release input, where the publish gate reported it as `publishing requires removing "private": true from: apps/desktop`.

## Decision

`ReleaseFamily.members()` skips a manifest marked `private: true` before it validates the package name or version, so a development-only workspace app is a workspace member for `pnpm run` without joining any release sequence. The manifest's own field decides membership: npm never publishes a private package, so no exclusion list names the app or grows with the next one.

The dsh family now packs every `packages/*/*` manifest plus the two public `apps/*` packages. `apps/desktop` keeps its version, its dependencies, and its build; no release step reads it.

`verify.ts` no longer asserts publishability over the member set. With private manifests out of that set the assertion had nothing left to reject, and the failure it guarded against — npm refusing a private package — cannot reach a publish.

## Testing

`scripts/release/families.spec.ts` runs member discovery over a fixture root holding one private app, one public app, and one public package, and asserts the private manifest is absent from the family. The tag, version-baseline, publish-order, and payload cases are unchanged.

## Alternatives considered

**A `files` whitelist on `apps/desktop/package.json`.** It keeps `src/` out of that tarball, so pack would pass while the app stayed in the publish order. npm refuses to publish a private package, so the release set would fail later in the publish step, which runs only behind the release input; a green pack over an unpublishable member is a worse signal than the failure it replaces.

**Removing `private: true` and publishing the desktop app.** Electron is that app's `devDependency`, the manifest declares no `files` policy, and no consumer resolves the wrapper from a registry.

**An exclusion list beside the family's patterns.** Naming `apps/desktop` in `families.ts` repeats what the manifest already declares, and every later development-only app needs the same second edit. The pattern's job is to select each `apps/*` manifest; `private` already separates the publishable ones from the rest.

**Failing loud when a private manifest matches a family pattern.** Every development-only app would then need an allowed-exception entry, which is the exclusion list with more parts.

## Consequences

A family's member set is what it publishes, and pack, the version baseline, the publish order, and the payload policy all read that one definition. The dsh pack step passes on a tree that carries the desktop app, and the next development-only app inherits the treatment with no new exclusion. The vendored family keeps its nine public manifests, and the native sequence publishes through its own workflow.

What this costs:

- **`private: true` becomes load-bearing for release membership.** A publishable package that gains the field leaves the set without a gate reporting the removal — pack, the payload policy, and publication stop covering it. The publish path cannot report that case either, because a private manifest never reaches it; catching it would need a manifest-level check in a workspace gate, and nothing has established that as necessary.
