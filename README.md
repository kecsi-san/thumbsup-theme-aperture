# thumbsup-theme-photoarchive2

A custom [thumbsup](https://thumbsup.github.io/) theme for a private, self-hosted family photo gallery — a fully static site (HTML/CSS/JS, no backend) generated from folders of photos and videos, with a modern lightbox viewer and dark/light theming.

## Features

- **[lightGallery](https://www.lightgalleryjs.com/) lightbox** with zoom, thumbnail strip, autoplay, video playback, and rotate/flip view controls (view-only — doesn't modify source files)
- **EXIF/GPS info sidebar** — a persistent panel (not lightGallery's default bottom caption bar) showing filename, date taken, resolution, camera/GPS metadata for photos, and duration/codec/bitrate for videos
- **Dark/light + black & white toggles**
- **[justifiedGallery](https://miromannino.github.io/Justified-Gallery/)-based responsive layout** for both the home page's album covers and in-album photo/video grids — natural aspect ratio, no fixed cropping, including for panoramas and portrait shots
- Album covers show title/photo count/last-updated as a hover caption overlay
- Full video support: thumbnails with a play-icon overlay, captions, and info-panel metadata, matching photos
- Slim top bar with site title + theme controls, breadcrumbs below

## Requirements

- [thumbsup](https://thumbsup.github.io/) installed globally: `npm install -g thumbsup`
- `npm install moment` in your working directory — date/time parsing depends on it
- **Three small patches to the globally-installed `thumbsup` package itself**, documented in [`thumbsup-patches/`](thumbsup-patches/README.md) (with a README explaining each one and `patch -p1` instructions). Not optional for full functionality — without them, video timestamps can be wrong (QuickTime UTC handling), the info panel is missing duration/codec/bitrate for videos, and album sort order can be thrown off by bad EXIF dates. Reapply after any `thumbsup` upgrade/reinstall.

## Input structure

Folders containing photos/videos are albums; an album may contain subalbums:

```txt
input
├── album1
│   ├── group1
│   │   ├── pic1.jpg
│   │   └── pic2.jpg
│   └── group2
│       ├── pic3.jpg
│       ├── pic4.jpg
│       └── pic5.jpg
├── album2
│   ├── pic6.jpeg
│   ├── pic7.jpg
│   └── pic8.jpg
├── standalone1.jpg
└── standalone2.jpg
```

Use the `IPTC - Content > Description` metadata field to add photo captions.

## Configuration

```json
{
    "input": ".../input",
    "output": ".../output",

    // See https://thumbsup.github.io/docs/3-configuration/cheat-sheet/
    // for what these do
    "small-size": "300",
    "large-size": "1200",
    "cleanup": "false",
    "album-page-size": "0",
    "albums-output-folder": "albums",

    "theme-path": ".../thumbsup-theme-photoarchive2",

    "title": "My Gallery",
    "footer": "footer text"
}
```

## Build

```bash
thumbsup --config "path/to/config.json"
```

## Customizing further

Edit any `.hbs` or `.less` file — see the [thumbsup theme documentation](https://thumbsup.github.io/docs/4-themes/create/).

## Deployment

Any static-site host works — this repo's own gallery is synced to S3 after each build.

## License

Template files (everything outside `public/`) are [MIT](LICENSE).

Libraries used:
- thumbsup — MIT
- lightGallery — GNU GPL license v3
- justifiedGallery — MIT

## Credits

Originally forked from [chaosarium/PhotoArchive](https://github.com/chaosarium/PhotoArchive) — thank you to [@chaosarium](https://github.com/chaosarium) for the original theme this was built on top of.
