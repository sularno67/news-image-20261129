# 29 November 2026 — The World in One Image
[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/sularno67/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/sularno67/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

A newspaper front page that sums up Sunday 29 November 2026 in a single
1024×1024 image, drawn entirely in code — no photos, no network at runtime.

**The day's stories (researched from real reporting of 29 Nov 2026):**

- **Spain votes** — snap general election; the conservative People's Party led
  the polls and may need far-right Vox to govern after eight years of
  Socialist rule.
- **Israel** — Netanyahu offered rival Gadi Eisenkot the first turn as prime
  minister in a rotating unity government; the two met on Sunday.
- **Saudi Arabia / Gulf** — Pakistan sent troops to Saudi Arabia as Houthi
  missiles kept coming at Riyadh.
- **Strait of Hormuz** — Iran said two oil tankers struck naval mines as the
  US blockade of Iranian ports continued.
- **Ukraine** — Russia said it shot down 1,246 Ukrainian drones overnight,
  among the highest counts of the war; Russian strikes killed at least 10.
- **Myanmar** — military airstrikes killed 60+ people, including at a wedding.
- **Also today** — school blast in Afghanistan kills 10, wounds 110; Duterte's
  ICC trial opens in The Hague; Kamchatka quake 6.7; Uganda begins Africa's
  first mRNA Ebola vaccine trial; Taiwan's KMT holds Taipei.

**How it works:** `main.ts` (Node 22+, standard library only) renders the
page with an embedded 5×7 bitmap font and a hand-rolled PNG encoder
(zlib deflate), writing `entry.png` to `$MAKEFUN_OUTPUT_DIR` (default
`/output`). No time, randomness, or network is involved, so repeated runs
produce byte-identical output.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
