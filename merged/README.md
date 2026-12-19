# Anime Merge — experimental

Standalone Nuvio manifest: `merged/manifest.json`. Kuro source synced from kuro-metadata-candidate v0.1.9 (fb9062a).

- Each provider is wrapped in its own request-local factory; no global engine state is shared. Existing title, season, episode and access validation is preserved.
- Concurrent engines share only the public Kitsu anime GET response within a single lookup. The original per-site parsers and other fetches remain independent.
- Results are sorted by numeric resolution, labelled by provider and deduplicated by URL plus normalized playback headers. Different headers intentionally remain distinct. Debug placeholders are removed.
- Hido only: return all 1080p links if present, otherwise all 720p links. Other qualities are hidden; this is output filtering, not a playback health check. Kuro and Same are unaffected.
- Kuro is TV-only with D1 alias lookup and player Worker v3.2. No token setting is needed. Kuro selects 1080p when available, otherwise 720p. Hido and Same handle movies.
- Promise.allSettled isolates rejected engines, but a slow engine can delay the final aggregate. No new timers or hard deadline are introduced; verify runtime timeout behavior on Android.

## Build and offline test

```sh
node merged/build.cjs
node merged/build.cjs --check
node merged/test.cjs
node --test providers/metadata.test.cjs
```

The tests use synthetic responses and no external requests. Live accuracy, performance and QuickJS compatibility need device validation. No changes to main/testing or deployment are required.
