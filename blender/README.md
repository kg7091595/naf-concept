# Blender assets

Everything here is built by script, headless, so it can be rebuilt and changed in one place.

```bash
node blender/labels/make-labels.mjs          # concept label textures
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/build_cottonseed.py
node blender/posters.mjs                     # renders -> public/posters/cottonseed
```

The other four products share one script and the same base packs (tin, jerry can, pouch, kadhai):

```bash
node blender/labels/make-labels.mjs soyabean mustard palmolein vanaspati
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python blender/build_story.py -- soyabean
node blender/posters.mjs soyabean            # likewise mustard, palmolein, vanaspati
```

`build_story.py` flags: `--inspect`, `--posters` (with `--beat=N` to redo one beat, `--draft` for quick small renders), `--export`. No flag runs all. Its new models are in `story_models.py`. Each product writes `src/content/stories/<product>.json`, `public/models/<product>.glb` and `public/posters/<product>/`.

`build_cottonseed.py` flags: `--inspect` (one render per asset), `--posters`, `--hero`, `--export`. No flag runs all.

## Outputs

| File | What |
|---|---|
| `blender/cottonseed.blend` | the scene; label images are linked from `blender/labels/out/` |
| `public/models/cottonseed.glb` | all cottonseed meshes and materials, Meshopt-compressed, WebP textures (about 465 KB; limit 1.5 MB) |
| `public/models/labels/*.webp` | label textures the site swaps at runtime (Viva Lite GEM and Wealthy on the 15 kg tin) |
| `src/content/stories/cottonseed.json` | the five story beats (camera and object states). The site and the poster renders both read this, so they match. |
| `public/posters/cottonseed/beat-N-{portrait,landscape}.webp` | static posters: first paint, and the fallback when 3D is off |
| `public/images/hero-packs-{560,900}.webp` | home hero stills: captures of the live 3D hero (this GLB), made by `scripts/capture-hero-poster.mjs` |
| `blender/renders/` | inspection renders and poster masters (git-ignored; rebuild with the script) |

## Reused base meshes

- One tin builder makes both the 15 kg and the 15 L tin (same 235 mm base, different height and label).
- One cotton boll mesh and one seed mesh are instanced (5 bolls, 28 seeds) in the renders and on the site.
- Labels are separate materials (`Label_Tin15kg`, `Label_Tin15L`, `Label_Jerry5L`, `Label_Pouch1L`), so artwork can be swapped without touching geometry.

## Sizes and sources

| Pack | Size used | Source | Status |
|---|---|---|---|
| 15 kg square tin | 235 x 235 x 325 mm | IS 10325:2000 (BIS), square tins for edible oils and vanaspati: 235 mm base; the table text read as about 325 mm high for 15 kg | approximate: the table scan was hard to read. Confirm with NAF's tin supplier (CN-20). |
| 15 L square tin | 235 x 235 x 292 mm | same standard, 15 L variant about 292 mm | approximate, as above |
| Check | 235 x 235 x 325 mm = 17.9 L gross for 16.48 L of oil (the label's figure for 15 kg) | arithmetic | consistent |
| 5 L HDPE jerry can | 240 x 140 x 300 mm, 38 mm neck | supplier listings: Polypack about 270 x 310 mm; Dura Plast 250 x 200 x 300 mm | approximate. NAF's can shape is from their own pack photo (vivalite.in, 2024). |
| 1 L pillow pouch | 180 x 265 mm flat | typical Indian 1 L oil pouch | approximate |
| Cotton boll | about 70 mm across, shown 1.6x so it reads on a phone | botanical reference | stylised |

## The four newer stories: what each model stands for

| Product | Models | Source, or why it is a placeholder |
|---|---|---|
| Soyabean | Uphaar 15 kg and 15 L tins, dry soya pods and beans, a road tanker (1:20, plain steel tank, no markings), pakoras in the kadhai | Uphaar tins and loose tanker supply: the 2022 soyabean page (AUDIT 3.2) |
| Mustard | a field of flowering plants (stylised, about 45 cm), seeds, a "Brand to be confirmed" tin, a tadka pan, a pickle jar | no brand or pack found (CN-25), so the tin label says so |
| Palmolein | a "Brand to be confirmed" tin, an oil palm fruit bunch and fruit, samosas in the kadhai | no brand or pack found (CN-23) |
| Vanaspati | Rass 15 kg tin (Uphaar label to swap), a pouch and poly can marked "Size to be confirmed", a katori of vanaspati, a thali of laddoos, puris in the kadhai | Rass, Uphaar and "500 ml to 15 kg": the client's notes, not yet confirmed (CN-24) |

Light stages (soyabean, vanaspati) use less light (`EXPOSURE` in `build_story.py`, `exposure` in the story JSON) so they do not burn out; the web scene reads the same number.

## Concept labels

Brand name and product name only, set in type (Eczar and Mukta). The real logos are not redrawn. No claims, no licence numbers, no nutrition table. Every panel says "Concept label. Not final artwork." Final artwork needs the client's files (CN-40, CN-41).
