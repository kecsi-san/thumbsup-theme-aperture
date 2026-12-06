# Aperture

A modern theme for [thumbsup](https://thumbsup.github.io/) that turns a large, year-organised photo and video archive into a fast, fully static gallery (plain HTML/CSS/JS, no backend). It is built for archives with thousands of photos across many years: you can browse by year, search every folder instantly, and switch between five different ways of looking at the albums.

Aperture started as a fork of [PhotoArchive](https://github.com/chaosarium/PhotoArchive) and has since been rewritten around navigation of big archives.

**[Live demo](https://kecsi-san.github.io/thumbsup-theme-aperture/)** (sample photos from Wikimedia Commons, CC0 / public domain)

![Home page with year cards, search and the view switch](docs/screenshots/home.jpg)

| | |
|---|---|
| ![Year page](docs/screenshots/year.jpg) | ![Live search](docs/screenshots/search.jpg) |
| ![Thumbnail strips view](docs/screenshots/strips.jpg) | ![Lightbox](docs/screenshots/lightbox.jpg) |

## Features

### Navigating a big archive

- **Year cards on the home page.** Each year is a card with a 2×2 collage of four random photos and a bullet list of its albums (at most 10). Busy years are split automatically: up to 10 albums stays one card, 11–20 becomes `H1`/`H2`, 21–40 becomes `Q1`–`Q4`, and anything larger is split into parts of about 10.
- **Live search.** One search box filters the collapsed index and the cards together. It ignores case and accents (`orbottyan` finds `Orbottyán`), matches album names and years, and opens the matching parts of the index.
- **Collapsible album index.** A closed-by-default tree of every year and every folder with photo counts. Year pages show a matching list for that year only.
- **Five views**, switchable from the top bar and remembered per browser:

  | View | What it shows | Similar to thumbsup theme |
  |---|---|---|
  | Cards | 2×2 collage, title and album list | classic |
  | Big cards | one large image per album | cards |
  | List | one compact row per card with a small icon | – |
  | Strips | a horizontal strip of up to 10 small thumbnails per album | mosaic |
  | Mosaic | square collages only, title on hover | – |

- **Album pages** use the same card design. Albums with fewer than four photos show a single photo instead of a collage.

### Viewing photos and videos

- [lightGallery](https://www.lightgalleryjs.com/) lightbox: zoom, thumbnail strip, autoplay, video playback, rotate/flip (view-only, source files are never modified).
- Info sidebar with filename, date, resolution, camera and GPS (with a map) for photos, and duration, codec and bitrate for videos.
- Full video support: thumbnails with a play icon, captions, and metadata.
- [justifiedGallery](https://miromannino.github.io/Justified-Gallery/) photo grids that keep natural aspect ratios, including panoramas and portraits.

### Look and feel

- Clean, minimal design with a translucent sticky top bar and one grouped control bar: view switch, light/dark theme, and black-and-white mode.
- Light and dark themes (follows the system setting until you choose one) and a black-and-white mode that shows colour on hover.
- Responsive down to phone width.

## Requirements

- [thumbsup](https://thumbsup.github.io/) installed globally (`npm install -g thumbsup`). Developed against thumbsup 2.18.0 on Node.js 22.
- `npm install moment` in the theme folder (date formatting).
- **Three small patches to the global thumbsup package**, in [`thumbsup-patches/`](thumbsup-patches/README.md). They fix QuickTime video timestamps, add duration/codec/bitrate to video metadata, and sort albums by the date in the folder name instead of unreliable EXIF dates. Without them the theme still builds, but video times can be wrong and album order can be thrown off. Reapply them after any thumbsup upgrade.

## Folder layout

Aperture works best with year folders that contain album folders, named with a date prefix:

```txt
originals
├── 2025
│   ├── 20250118-naszaly
│   ├── 20250627-29-tokaj
│   └── 202505-orbottyan
└── 2026
    ├── 20260322-vivicitta
    └── 20261205-budapest
```

The home page shows the first level (years) and the year pages show the second level (albums). Albums are sorted by the date in the folder name (`YYYYMMDD-`, `YYYYMM-`, or a bare `YYYY`), newest first. Photo captions come from the IPTC `Description` field.

## Configuration

Example `thumbsup-config.json`:

```json
{
  "input": "originals",
  "output": "thumbsup",
  "title": "My Photo Archive",
  "theme-path": "/path/to/thumbsup-theme-aperture",
  "thumb-size": 200,
  "large-size": 1500,
  "album-previews": "random",
  "sort-albums-by": "start-date",
  "sort-albums-direction": "desc",
  "embed-exif": "true",
  "cleanup": "true",
  "footer": "Private photo album."
}
```

`"album-previews": "random"` matters: the collages and strips are drawn from each album's previews, so this setting makes them a random selection that changes on every rebuild. With the default (`first`) every cover would show the first photos of each folder.

The `title` is also the wordmark in the top bar: the text before the first dot is bold and the rest is lighter, so `kepek.example.com` renders as **kepek**.example.com while `Family Photos` is all bold. `footer` is shown at the bottom of every page.

## Build

```bash
thumbsup --config thumbsup-config.json
```

Any static host works. A typical deployment syncs the output folder to object storage:

```bash
aws s3 sync thumbsup/ s3://your-bucket/album/ --delete
```

thumbsup does not remove pages for albums that were renamed or deleted, so a stale `.html` file can linger in the output folder. Delete it locally and the `--delete` sync removes it from the bucket too.

## Customizing

| To change | Edit |
|---|---|
| Wordmark and top bar | `partials/content.hbs`, `helpers/brandParts.js`, `.site-title` in `theme.less` |
| Colours, radius, shadows | the CSS variables at the top of `theme.less` |
| Year splitting (10 / H / Q rules) | `helpers/yearChunks.js` |
| Home year cards | `partials/year-card.hbs` |
| Album cards on year pages | `partials/album-card.hbs` |
| Search and view switching | `partials/home-toolbar.hbs`, `partials/view-switch.hbs` |
| Lightbox and info panel | `album.hbs` |

There is no build step. See the [thumbsup theme documentation](https://thumbsup.github.io/docs/4-themes/create/) for how templates and partials work.

## Demo site

The demo is generated by the scripts in [`demo/`](demo/): `prepare.mjs` downloads the CC0 / public-domain photos listed in `photos.json` (credits in [`demo/CREDITS.md`](demo/CREDITS.md)), builds a sample archive with five years, 53 albums and fake dates (so every feature shows up: single cards, `H1`/`H2` and `Q1`–`Q4` splits, one-photo albums), and `build.sh` runs thumbsup with this theme.

```bash
demo/build.sh      # builds demo/site (needs thumbsup, ImageMagick, exiftool, Node 18+)
demo/publish.sh    # force-pushes demo/site as a single commit to the gh-pages branch
```

GitHub Pages serves the `gh-pages` branch. The branch is generated output and is rewritten on every publish, so don't edit it by hand.

**Recreate the demo yourself:** the `gh-pages` branch contains the sample `originals/`, the exact `thumbsup-config.json` and a step-by-step guide in its [README](https://github.com/kecsi-san/thumbsup-theme-aperture/tree/gh-pages#recreate-the-demo-site-locally), so you can rebuild the same site locally without running anything from `demo/`.

## License

Template files (everything outside `public/`) are [MIT](LICENSE).

Libraries loaded at runtime:
- thumbsup, MIT
- lightGallery, GPL v3
- justifiedGallery, MIT
- Leaflet, BSD-2-Clause (maps in the info panel)

## Credits

Forked from [chaosarium/PhotoArchive](https://github.com/chaosarium/PhotoArchive). Thank you to [@chaosarium](https://github.com/chaosarium) for the original theme this grew from.
