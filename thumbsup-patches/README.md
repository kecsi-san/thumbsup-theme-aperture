# thumbsup global patches

`thumbsup` itself is installed globally (`/usr/local/lib/node_modules/thumbsup`),
not as a project dependency, and is **not** part of this theme repo's own code.
These patches are hand-applied directly to that global install's `src/` and are
silently wiped by any `npm install -g thumbsup` / upgrade. They live here (in the
theme repo, the only git-tracked infra we have for this gallery) purely so they
survive an upgrade and can be reapplied. Generated + verified against a clean
`thumbsup@2.18.0` on 2026-07-25.

Both gallery instances (`/stuff/Pictures/web` and `/var/www/html/new`) share the
same global thumbsup install, so these only need applying in one place.

## Reapplying after an upgrade

```sh
cd /usr/local/lib/node_modules/thumbsup
sudo patch -p1 < /path/to/this/repo/thumbsup-patches/01-exiftool-quicktime-utc.patch
sudo patch -p1 < /path/to/this/repo/thumbsup-patches/02-video-metadata-fields.patch
sudo patch -p1 < /path/to/this/repo/thumbsup-patches/03-album-sort-by-foldername.patch
```

If a patch fails to apply cleanly (thumbsup's internals changed upstream),
re-read the corresponding section below, re-implement by hand in the new
source, and update the `.patch` file here from the new diff.

After reapplying #1 (exiftool args), cached video metadata in `thumbsup.db`
must be force-reprocessed — unchanged files keep serving their old cached
exiftool JSON forever otherwise. Back up `thumbsup.db` first, then delete
just the video rows (rows where `metadata`'s `File.MIMEType` starts with
`video/`) rather than the whole DB, to avoid a full expensive photo re-index too.

## 01-exiftool-quicktime-utc.patch

File: `src/components/exiftool/stream.js`. Adds `-api QuickTimeUTC=1` to the
exiftool invocation args.

**Why**: QuickTime/MP4's `CreateDate` tag is spec'd as UTC. Cameras/phones
that don't *also* write timezone-aware `CreationDate`/`ContentCreateDate`
(confirmed on a Samsung Galaxy S25) get read by thumbsup as if the bare UTC
value were already local time — a systematic 2-hour-early misread (CEST)
that silently misorders videos within albums. JPEG photos are unaffected
(`DateTimeOriginal` is local time already, no UTC involved).

## 02-video-metadata-fields.patch

File: `src/model/metadata.js`. Adds `duration`, `videoCodec`, `bitrate` to
the `Metadata` constructor, read from the exiftool JSON's `QuickTime`/
`Composite` groups (already fetched, just never mapped into `meta` before).

**Why**: thumbsup never exposed video duration/codec/bitrate to themes at
all — a real gap, not a missing config flag. Consumed by this theme's
info-panel sidebar via `meta.duration`/`meta.videoCodec`/`meta.bitrate`
(`data-*` attributes in `partials/thumbnail.hbs`, rendered in `album.hbs`).
Resolution (`width`/`height`) needed no patch — already computed for both
photos and videos via `Composite.ImageSize`.

## 03-album-sort-by-foldername.patch

File: `src/model/album.js`. Adds a `titleDate()` helper and changes
`SORT_ALBUMS_BY['start-date']` to prefer it over `album.stats.fromDate`.

**Why**: `stats.fromDate` is `min()` of every descendant file's EXIF date.
Real cameras occasionally have a clock reset (dead battery mid-trip) and
stamp a batch of photos with a bogus date like `2000:01:01` (or worse — one
Olympus produced `1010:01:06`, an apparently corrupted EXIF value). A
single such photo — or even a *majority* of an album's photos, confirmed on
several real albums — drags that whole album's (and its year-folder's)
sort position to a wildly wrong place (e.g. 2025 sorting between 2017 and
2018 on the home page).

Since majority-bad-data defeats any per-album statistical outlier
rejection, the fix instead trusts the **album folder name** (reliably
prefixed with the true start date by this project's own naming convention —
audited zero exceptions across 524 folders) over aggregated EXIF stats,
purely for album *sort order*. `stats.fromDate`/`toDate` themselves are
untouched (unused for display in this theme), as is any original photo's
EXIF data.

`titleDate()` parses `^\d{8}-` (day precision), `^\d{6}-` (month precision,
day defaults to 1), or a bare `^\d{4}$` (year-folder, defaults to Jan 1),
falling back to the old `stats.fromDate` behavior if the title matches none
of these (defensive — not currently hit by any real album name).
