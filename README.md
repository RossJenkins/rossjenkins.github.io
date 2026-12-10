# Portfolio

React + Vite + Tailwind CSS v4, built to a static site for GitHub Pages.

```bash
npm install
npm run dev      # local dev server
npm run build    # static output in dist/
npm run typecheck
npm run covers   # regenerate cover art for the "now" players (see below)
```

All content (summary, about, experience, education, links, and the "now" players) is in `src/data.ts`.
Colours are semantic tokens in `src/index.css` (light values in `:root`, dark in `.dark`); fonts are theme tokens there too.
The theme toggle offers Light, System setting (the default) and Dark, and remembers an explicit choice.

## Cover art for the "now" players

The playing / listening / drinking players in About me show each item's cover as a 24×24 pixel grid in the site's accent shades. The grids are generated from real cover images and committed in `src/covers.ts`; the images themselves are not.

- Source images live in `covers/`, which is **gitignored** so copyrighted artwork isn't published in this public repo. On a fresh clone the folder is empty, and you only need it again to regenerate or add covers.
- `scripts/build-covers.mjs` (`npm run covers`) crops each image square, shrinks it, converts it to brightness and rounds it to 5 shades. It rewrites every entry in `src/covers.ts`, so every image in its list must be present in `covers/` before you run it.
- Items without a `cover` (currently the coffee) fall back to a generated pattern.
- The hero avatar uses the same script: the `me` entry turns `public/me.jpg` into a much finer 128×128 grid (`grid: 128`, read from the repo via `src` rather than `covers/`). `profile.avatarArt` in `src/data.ts` picks it; set it to `''` to show the photo instead. If you change the photo, run `npm run covers` again.

To add or change a cover:

1. Put the image in `covers/`. Square works best; for a wide image, set `position` (`'left'`, `'right'`, `'centre'`, ...) to choose which part survives the crop, or `extract` to crop an exact region first.
2. Add an entry to the `covers` list at the top of `scripts/build-covers.mjs`.
3. Run `npm run covers`.
4. Set `cover: '<slug>'` on the item in `src/data.ts`.

Where the current images came from (re-download these to regenerate):

- Albums: Apple's public iTunes Search API, e.g. `https://itunes.apple.com/search?media=music&entity=song&term=oasis+acquiesce`. Take `artworkUrl100` and change `100x100bb` to `300x300bb` for a bigger image.
- Games: the Steam header image, `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/<appid>/header.jpg` (Hades is `1145360`, Spider-Man Remastered is `1817070`). These are wide, so they're cropped with `position: 'right'`, where the character is.
- GTA VI (not on Steam): the Jason and Lucia key art (`FeaturePromotionalSquareArt`) from Microsoft's public store catalogue, `https://displaycatalog.mp.microsoft.com/v7.0/products?bigIds=9NP019G7NZXT&market=GB&languages=en-gb`, which lists the Xbox listing's images by `ImagePurpose`. It's used rather than the `BoxArt`, because the box art's panel collage turns to noise at 24×24.

## Deploy

1. Push to a GitHub repo with a `main` branch.
2. In the repo, go to Settings → Pages and set Source to **GitHub Actions**.
3. Every push to `main` builds and deploys via `.github/workflows/deploy.yml`.

`vite.config.ts` uses `base: './'`, so it works at `username.github.io` and at `username.github.io/repo-name`.
