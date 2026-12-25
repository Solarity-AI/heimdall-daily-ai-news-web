# Heimdall

Static site in `docs/`. Engine in `engine/`. No build step and no package install.

Run:

```
node scripts/validate.mjs
node --test engine/
node --test scripts/privacy.test.mjs
node --test scripts/site.test.mjs
```

Store a post ID, handle, time, post link, and our own words. Do not store post text. Do not commit secrets or a private interest file. The public ranking rule is `engine/ranking-rule.md`.
