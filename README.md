# Can Ends Studio

A standalone Can Ends Group product site for local review. No deployment, company-site changes, production credentials or server integration are included.

## Start in VS Code

Open this folder, use Node 24 with npm and run the following commands from the project root. The installed dependencies in this workspace are ready to use. On a fresh copy run `npm ci` first.

```powershell
npm run dev
```

Open the local address printed by Vite, normally [http://127.0.0.1:5173](http://127.0.0.1:5173). Do not open index.html as a file. The site uses browser paths with Vite's HTML fallback.

```powershell
npm run build
npm run preview
```

The build checks TypeScript and writes the static site to `dist/`. The preview uses [http://127.0.0.1:4173](http://127.0.0.1:4173). Serve at a domain root with unknown **page** paths rewritten to index.html. Serve asset paths normally. Keep `audit/`, `tools/` and source files private. The builds include no analytics or remote runtime fonts.

## Review paths

- [Homepage](http://127.0.0.1:5173/) uses native scroll. The five chapter markers are shortcuts, and keyboard users can skip the presentation with the first Tab. The catalogue is available directly.
- [Catalogue](http://127.0.0.1:5173/catalogue) supports direct family, subtype and text queries. For example, `/catalogue?family=easy&type=Round+full+aperture&q=200`.
- [Easy Open Ends](http://127.0.0.1:5173/lids/easy) includes a sticky index and six subtype anchors. [Model 200](http://127.0.0.1:5173/lids/easy/easy-1-200) keeps nominal size distinct from outside diameter. [Beverage cans](http://127.0.0.1:5173/cans/drink) retains the metric and imperial data together.
- Other routes include `/lids`, `/cans`, `/materials`, `/about`, `/certificates`, `/news`, `/contact`, `/inquiry` and `/careers`.

## Source and accuracy

Read [research and motion notes](audit/RESEARCH.md), [catalogue exceptions](audit/gaps.txt) and [official asset sources](audit/assets.json). The mirror contains 70 public HTML pages. Their .php files are downloaded responses, with no PHP server code. Treat them as research only.

- `src/products.ts` is the curated family, category and construction index. `src/catalogue.json` stores 86 lid listings plus four beverage cans and four additional beverage end sheets. 61 entries have technical data. The other 33 retain their listing and an inquiry option. Enquiry-only families are represented separately. The visual art does not define numerical specifications.
- `src/gallery.json` indexes 91 archive images by the source heading. Photos and the unmodified logo, brochure and certificate scans are under `public/assets/`. Confirm usage rights and document currency with the company before release.
- `src/film/can.ts` and `range.ts` are editable procedural geometry. The hero has a ring-pull end, ribbed shell and separate base. No published production CAD was provided. These are illustrative reconstructions based on the published images and available dimensions. Can height, seams, tab clearances, coatings and part compatibility require company confirmation. Obtain approved CAD, section profiles, calibrated finish references and signed-off combinations for tooling accuracy.
- `src/film/studio.ts` uses standard metal materials, custom directional softbox reflections and local-coordinate grain. `track.ts` maps the 18-unit timeline, `stage.ts` composes the 3D scene and focus plate and `Cinema.tsx` synchronizes DOM type with GSAP ScrollTrigger. The opening occupies 0–1, explosion 1–2, parts 3–5, lids 6–11, cans 12–16 and reassembly 17–18.
- Real-time WebGL was chosen after the [opening proof](proof.html). One assembly can be reframed continuously for desktop and portrait without fetching or reverse-seeking separate image sequences. The render loop runs on progress or resize, the drawing buffer is capped at 3.1 million pixels and only nearby families keep geometry in memory. The optional 3D chunk is about 150 kB gzipped. Vite warns on its raw size and on unused client directives from Lucide. A static poster and the direct product range remain available with reduced motion or unsupported WebGL.

## Regenerate assets

No paid services or Blender plug-ins are needed. Browser tools use an installed Chrome. Set the environment variable `CHROME_CHANNEL` to `msedge` for an installed Edge instead. Run test and generation commands sequentially, as they reuse temporary local ports.

```powershell
npm run proof
npm run stills
npm run build
```

The proof route is development-only. The stills command renders transparent desktop and mobile WebP posters plus eleven family images to `public/`. Rebuild after changing geometry. For offline catalogue regeneration, use Python 3.13 with the saved mirror. Run the download step only to populate missing files. It reuses existing files so a refresh should use a separate fresh snapshot and a reviewed diff.

```powershell
python -m pip install -r tools/requirements.txt
python tools/fetch.py
python tools/catalogue.py
python tools/verify.py
```

The importer preserves field strings and puts paired columns in reading order. The independent verifier reparses each linked table with html5lib and compares all 1,584 data cells. Review changed counts, source inconsistencies and missing assets before rebuilding. Update this generator when the supplier changes its markup.

On Windows, to regenerate the frame sheets and CSVs, pass the directory containing skycookie.mp4 and explode.mov to `python tools/motion.py "C:\path\to\clips"`. The script uses the bundled npm FFmpeg binary. The videos and audio are absent from the web build.

## Test and handoff

```powershell
npm run build
npm test
npm run test:catalogue
npm run test:touch
npm run test:motion
npm run test:timing
```

The browser suite uses the production preview. The touch and geometry probe runs against development source. See [QA notes](audit/QA.md) for the tested scope. The tests place local evidence in `audit/qa/`. They check wheel and keyboard input, rapid seek and reverse image differences, deep links, filtering, menu navigation, reduced motion, phone and tablet layouts, every catalogue sheet and inquiry context. The motion command also captures intermediate frames for visual review. Timings measure headless browser animation callback intervals. Physical device throughput may differ.

The [official inquiry page](https://www.canends.com/canends-job.php) remains an independent destination. The local form opens a prefilled draft to info@canends.com. The user must send from their email app or use the official form. No data is posted to this project. To enable direct submission, obtain a company-approved HTTPS endpoint, field contract, privacy text, validation and error responses, then replace the mailto handler in `src/Company.tsx`. Confirm success only after server acknowledgement.

The [official vacancies link](https://forms.gle/twkbc7X8PK6xwKsf9) redirects to Google Forms. The unauthenticated check received HTTP 401. Check form access with the hiring team before public use. No forms were submitted.

