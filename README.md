<p align="center"><a href="https://solarityai.com"><img src="docs/assets/solarity-ai-logo.png" alt="Solarity AI" height="44"></a></p>

# Heimdall

Heimdall is Solarity AI's daily top 10 of AI news. Each item is a headline and two lines in our own words, plus the post ID and a primary source. The test site ships with 3 sample days.

The pages live in `docs/`. Open `docs/index.html`. There is no build step.

Checks:

```
node scripts/validate.mjs
node --test engine/
node --test scripts/privacy.test.mjs
node --test scripts/site.test.mjs
```

The ranking rule is `engine/ranking-rule.md`. A deleted post is removed by `engine/recheck.mjs`. Add `?summaries=off` to a page to show the headline and the links only.

## License

Free to download and use, personally or inside your organization, under the [Solarity AI Use License](LICENSE). Selling, redistributing or publishing modified versions needs written permission from Solarity AI LLC.

Post IDs and our own words only. X, Grok, and the named labs belong to their owners.

---
Made by [Solarity AI](https://solarityai.com) · Always Better.
© 2026 Solarity AI LLC. Solarity AI™ and the Solarity AI logo are trademarks of Solarity AI LLC. Free to use under the [Solarity AI Use License](LICENSE); see [TRADEMARKS.md](TRADEMARKS.md).
