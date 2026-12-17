# Data Nordeste Frontend Project Memory

This document is shared project memory for agents and developers working on the
Data Nordeste frontend. Read it before making product, route, content model, or
integration changes.

Keep this file updated whenever you learn or change context that future agents
need: routes, business rules, content model assumptions, integrations,
environment behavior, or operational knowledge. Code-writing and implementation
style rules live in `CLAUDE.md`; do not duplicate them here.

## What This Application Is

Data Nordeste is a public portal for SUDENE-related regional data experiences.
The frontend presents regional indicators, publications, datasets, dashboards,
datastories, partner information, and institutional content.

Primary audiences include citizens, researchers, policy or institutional users,
and internal maintainers who consume or maintain regional data experiences.

The application is a Next.js App Router project. Most visible content is managed
outside the repository and rendered through frontend route/component logic.

## Core Domains

- **CMS content:** Contentful is the source of truth for navigation, page
  headers, homepage sections, posts, macrothemes, panels, preview cards,
  partners, institutional content, and survey questions.
- **Dataset catalog:** Zenodo is queried through the public records API. The app
  uses the Zenodo community `datane` as the catalog source.
- **Interactive panels:** Power BI dashboards are embedded in iframe views using
  the panel source configured in Contentful.
- **ArcGIS experiences:** StoryMaps and Experience Builder pages are embedded by
  ID and rendered as full-page iframe experiences.
- **Macrothemes:** Macrothemes organize indicators, publications, dashboards,
  datastories, colors, tags, and rich explanatory content.
- **Feedback survey:** Survey questions come from Contentful. Submissions go
  through Firebase App Check to an external feedback endpoint.

## Route Mental Model

- `/` renders the homepage: banner carousel, preview indicator cards, recent
  publications, macrotheme-based data sections, about section, partners, and the
  feedback survey.
- `/macrothemes/[slug]` renders one macrotheme page. The URL slug uses hyphens,
  then the route normalizes it to underscores before querying Contentful.
- `/posts` lists publications from Contentful. It filters content types such as
  `newsletter`, `additional-content`, and `data-story`.
- `/explore` lists Contentful publication records related to interactive data
  experiences, including `data-panel`, `newsletter`, `additional-content`, and
  `data-story`.
- `/catalog` lists dataset records from Zenodo community `datane`, with filters
  whose labels/options come from Contentful.
- `/reports` lets users choose a municipality or one of the nine Northeast
  states and a supported macrotheme, then opens a generated report through the
  Automatic-Reporting backend.
- `/data-panel/[id]` loads a Contentful panel by title/id and embeds its Power BI
  source. The optional `pageName` query parameter is appended to the iframe URL.
- `/data-stories/[id]` embeds an ArcGIS StoryMap. The ID must be a 32-character
  hexadecimal string.
- `/experience/[id]` embeds an ArcGIS Experience Builder app. The ID must be a
  32-character hexadecimal string.
- `/about` renders institutional content, contact information, collaboration
  network content, history, and values from Contentful.
- `/connections` renders partner/project cards from Contentful.
- `/tutoriais` lists the tutorial videos fixed in
  `src/features/tutorials/videos.ts` and plays them through the Google Drive
  player (`/file/d/{id}/preview`, so each file must be shared as "anyone with
  the link"). `?video={slug}` picks the video; an unknown slug shows the first.
  Banner, title and subtitle come from the `tutoriais` pageHeaders entry, with a
  fixed title while that entry does not exist.
- `/health` returns `{ "status": "ok" }` for health checks.

## Business And Content Rules

- Contentful drives the public information architecture. Header/footer
  navigation, section text, page headers, content lists, and many visual labels
  should be treated as CMS-owned unless the code clearly hardcodes them.
- Content type values drive filtering and presentation. Known values are:
  `data-panel`, `newsletter`, `additional-content`, and `data-story`.
- Macrotheme route slugs use hyphens in URLs and underscores in Contentful IDs.
  For example, a route slug like `economia-e-renda` is queried as
  `economia_e_renda`.
- Preview indicator cards are Contentful `previewCardsCollection` entries. Cards
  can be shown on the homepage when `mostrarNaHomepage` is true.
- ArcGIS embed routes reject invalid IDs before rendering. Valid IDs currently
  match `/^[0-9a-f]{32}$/i`.
- ArcGIS StoryMaps and Experience Builder URLs get `embed=true` added when it is
  missing.
- Feedback submissions are suppressed locally for 24 hours after a successful
  submit using the `datane@feedback_submitted` localStorage key.
- Contentful content is cached with no expiry in every environment
  (`revalidate: false`, tag `contentful`), so visits do not spend the
  Contentful API quota. To show a published change, open
  `/atualizar-conteudo` and enter the password from the
  `CONTENT_CACHE_PASSWORD` runtime env var; it expires the tag and every
  route. Without that env var the page refuses to run. Each server keeps its
  own cache, so production (two origins behind Cloudflare) only refreshes the
  origin that served the request.
- Beta disables search indexing through Next.js metadata robots settings.
- Production `robots.txt` (`src/features/seo/robotsRules.ts`) blocks
  `/posts?*` and `/explore?*` because each query-string combination is a
  separate Contentful GraphQL request, and crawlers enumerating them used ~2/3
  of the API quota in Oct 2026. Add any new route that turns `searchParams`
  into Contentful variables. `/search` is blocked because it is a search
  result page, not because of quota (it filters a single cached query in
  memory); `/search-index.json` stays open since `/explore` downloads it.
  `/atualizar-conteudo` is blocked because it is operational. Canonical pages
  stay crawlable; `/catalog?page=N` stays open because its pagination comes
  from Zenodo. Any `appEnv` other than `prod` blocks everything.
- Native panels abbreviate magnitudes as **mil, Mi, Bi, Tri** ("69 mil",
  "33 Mi", "$2,83 Bi", "R$ 1,51 Tri") in charts, tables, legends, labels and
  big numbers (item 11 of the panel feedback; Power BI can only write "Mil",
  and the reviewers asked the native panels not to copy that). The rule lives
  in `SCALES` of `src/features/panels/format.ts` since e0b531ac (PR #524);
  every compact formatter derives from it, and `capitalizeScale` ("Mil") no
  longer exists. Hardcoded class labels (FNE and Exportação maps) follow it by
  hand, and the `.qgz` legends in `styles.json` already did. Prose in "Veja
  análise" writes the scale in full (`formatReaisExtenso`: "R$ 1,53 milhão").
- Google snippets (`<meta name="description">`) for `/data-panel/[id]` and
  `/boletim/[id]` come from the short-text Contentful field `seoDescription`
  on `panels` and `post`. Empty field falls back to the page's rich-text
  description. `buildMetadata` still truncates to 155 characters.

## Integrations And Environment

- Direct Contentful GraphQL is used when
  `NEXT_PUBLIC_CONTENTFUL_SPACE` and `NEXT_PUBLIC_CONTENTFUL_ACCESS_TOKEN` are
  present.
- Otherwise, the app calls `${NEXT_PUBLIC_HOST_URL}/contentful-api`.
  `/contentful-api` is not implemented as a Next.js route in this frontend. It
  is served by an Nginx proxy running on another VM that the development team can
  access.
- Zenodo records are fetched from `https://zenodo.org/api/records` with
  `communities=datane`.
- The catalog offers no "download all files" zip. Zenodo stopped serving
  `/api/records/{id}/files-archive` (403 from its nginx, and the record response
  no longer carries an `archive` link), so each file is downloaded through its own
  `files[].links.self` URL. Do not bring the zip button back without checking that
  endpoint again.
- Firebase is used for survey feedback submission and App Check. The frontend
  expects Firebase public config variables, a ReCaptcha V3 key, and a feedback
  endpoint URL.
- Google Analytics is configured through `NEXT_PUBLIC_GA_ID`.
- Power BI and ArcGIS content are embedded through external URLs configured in
  Contentful or built from route IDs.
- Automatic reports are generated by the sibling Automatic-Reporting FastAPI
  service. The report preview proxies PDF requests through
  `/api/reports/generate` (the proxy triggers generation, polls the report
  index, and streams the PDF back with `Content-Type: application/pdf`), and
  the search list is proxied through `/api/reports/cities` as
  `{ states, areas, cities }`: the backend's `/estados` (the nine Northeast
  states), `/areas` (the areas of interest) and `/cities`, kept apart. Step 1
  ("Área de Interesse") first asks for a "Recorte"
  (`src/features/reports/reportScopes.ts`): "Município" searches only
  municipalities, "Estado" only states. Nordeste (with the geopolitical
  scopes), Caatinga, Semiárido and Área de atuação da Sudene (strategic
  scopes) are area scopes: choosing one picks the whole area, with no search.
  The Figma opens a state search under Nordeste; product decided (12/11/2026)
  that Nordeste is the whole region instead. An area scope only shows when
  `/areas` lists it, so environments whose backend has no `/areas` (beta and
  prod in Nov/2026) keep only Município and Estado. The area scopes show
  Instrumentos Sudene disabled (no area data in the backend yet), and
  Desenvolvimento Social (IDH) is offered only in Nordeste (14/11/2026; the
  backend still lacks its area matview and Doc); Caatinga, Semiárido and Área
  de atuação da Sudene show it disabled with a "!" that explains, on hover,
  focus or tap, why the IDH does not apply to them. Estado shows only Instrumentos Sudene disabled (no
  `est_*` matview; Desenvolvimento Social got its state report on
  13/11/2026); disabled themes drop from the selection, and only Município
  offers every theme. An empty municipality search shows the first eight
  municipalities; states are never capped. A backend without `/estados` leaves
  the "Estado" search empty. A state or area name
  goes to the same `/relatorio/{nome}` route, which the backend routes to its
  state or area report (state/area Docs + `auto_relatorios_est` /
  `auto_relatorios_areaint` matviews, no charts or map yet; Minas Gerais waits
  for the data team). To reach the FastAPI service, the server reads
  `AUTOMATIC_REPORT_API_URL` and falls back to
  `NEXT_PUBLIC_AUTOMATIC_REPORT_API_URL`, such as `http://127.0.0.1:8000`.
  Every deploy sets `AUTOMATIC_REPORT_API_URL` to the backend's Docker-network
  address. From inside the VM, the public URL loops back through the LSD front
  door. In Nov/2026 the front door stopped allowing that, which broke beta
  reports until beta got the internal address too. The `/relatorio`
  route served directly by Automatic-Reporting returns an HTML page, not a
  PDF, and is intentionally not used by the frontend preview; pointing pdf.js
  at it would fail to render.
- The deploy `failover-runner` (`aws-datane-failover`) is arm64/Graviton. That
  is why `deploy-gamma.yml` and `deploy-prod.yml` build
  `linux/amd64,linux/arm64` while `deploy-beta.yml` does not. Dropping
  `linux/arm64` breaks the deploy with `no matching manifest for
linux/arm64/v8`. Consequence: `package-lock.json` must keep its
  `*-linux-arm64-*` entries, or the arm64 build fails resolving native
  binaries.
- Do not document secrets or concrete environment values here. Use
  `.env.sample` for variable names and the project root `README.md` for local
  setup flow.

## Agent Notes

- Treat this file as the durable orientation layer for future agents. If a
  product behavior is learned during a task and is likely to matter again, add it
  here.
- Keep `CLAUDE.md` focused on how agents should write code. Keep this document
  focused on what the project is, how it behaves, and what external systems it
  depends on.
- Prefer AI-oriented architectural comments near critical code paths when the
  context belongs to a specific invariant, guard, query, adapter, compatibility
  branch, or performance tradeoff. Use this document for broader project memory;
  use local comments for durable steering that future humans and coding agents
  need during refactors or code generation.
- Local comments should explain intent, constraints, legacy compatibility,
  production concerns, edge cases, and non-obvious decisions. Avoid comments that
  merely describe syntax or repeat what the next line of code already says.
- Useful high-signal prefixes include `IMPORTANT:`, `WARNING:`, `INTENTIONAL:`,
  `LEGACY:`, `PERF:`, and `DO NOT CHANGE:`.
- Before changing a route or integration, inspect the related Contentful query,
  constants, and component behavior. Many business decisions are encoded across
  `src/app`, `src/utils/queries.ts`, `src/utils/constants.ts`,
  `src/utils/contentful.ts`, `src/lib/zenodo.ts`, and `src/lib/firebase.ts`.
- For docs-only changes, no application test is normally required. If the change
  touches code, follow the validation guidance in `CLAUDE.md`.

## Panel Data Cache

- `queryDataDb` (`src/lib/dataDb.ts`) is wrapped in `unstable_cache`, the same
  mechanism as `src/features/navigation/content.ts` and
  `src/features/reports/content.ts`. The key includes the SQL and parameters;
  results are valid for 24 h (`DATA_DB_CACHE_SECONDS`) and tagged
  `DATA_DB_CACHE_TAG` (`"data-db"`). It serves every native panel demo.
- The source data (IBGE, PNUD) changes at most monthly, so a day-old answer is
  fine. Next stores the entries on disk (`.next/cache`), so a `docker restart`
  keeps them; a new container (every deploy) starts empty. Clearing without a
  deploy needs a server-side `revalidateTag(DATA_DB_CACHE_TAG)`, which no route
  calls yet.
- Results are stored as JSON and parsed on each read, so callers get their own
  rows. Failed queries throw and are not stored.
- The pages stay `force-dynamic`: the route still renders per request, only
  the database round trips are cached.
- `unstable_cache` is superseded by `"use cache"` in Next 16; moving to it
  needs `cacheComponents`, so migrate the three uses together.
- Gamma deploys end with `scripts/warm-panel-cache.sh`: it waits for the new
  container and opens the default view of every route whose `page.tsx` uses
  `queryDataDb`, one at a time, so the first visitor no longer pays the cold
  queries (CAGED took 12 s cold). It always exits 0. Failed queries are not
  cached, so a query that passes its `statement_timeout` cold stays failing
  after the warm-up too.
- The pool (`dataDbPoolConfig`) has 4 connections. `pg-pool` uses one
  `connectionTimeoutMillis` both to open a connection and to wait for a free
  one; with 5 s for both, 4 slow queries made the queued ones fail with
  "timeout exceeded when trying to connect" (PIB and mortalidade, 05/12/2026).
  A `Client` subclass now splits them: 5 s to open a connection
  (`DATA_DB_CONNECT_TIMEOUT_MS`, a dead database still fails fast) and 20 s in
  the queue (`DATA_DB_QUEUE_TIMEOUT_MS`, longer than one 15 s query ahead).
- `unstable_cache` does not join concurrent misses: every request that misses
  runs the query again. `queryDataDb` shares a query that is still running
  with identical callers (same SQL, parameters and options), each getting its
  own copy of the rows. Two cold visits to Exportação on 05/12/2026 ran each
  heavy query once.
- A query can pass `{ statementTimeoutMs }` as the third `SqlQuery` argument to
  get its own `statement_timeout` (a transaction with `set_config(..., true)`).
  Only Exportação's annual series and market share use it (40 s): they read
  the same month across years from a matview not ordered by date, ~5k random
  pages cold (12–23 s on Gamma, ~140 ms warm). The page waits for them and the
  Gamma Nginx cuts at 60 s (default `proxy_read_timeout`). The real fix is in
  the database: build `relatorios_auto.mv_comex_municipal_mensal` ordered by
  year and month.
- The site connects as `application_name = data-nordeste-frontend`, so it shows
  by name in `pg_stat_activity` and in the Gamma slow-query log
  (`log_min_duration_statement = 2s`, `/var/log/postgresql/postgresql-18-main.log`).

## Native Panel Maps

LEGACY: since the MapLibre swap (next section) only the Power BI demos
(`/demo/*-powerbi`) still use `ChoroplethMap`/`ChoroplethCanvas` and
`public/maps/*.json`; the IDH, PIB and profile panels use `PanelMap`.

- `ChoroplethMap` reads GeoJSON meshes from `public/maps/`, built from IBGE
  shapefiles by the scripts in `scripts/`. Each feature's `properties.name`
  holds the code the panel data uses as `region.code`.
- With a mouse (`(hover: hover) and (pointer: fine)`) the map zooms and pans.
  On touch screens it only zooms (pinch), so a one-finger drag keeps scrolling
  the page. The rule follows the pointer, not the width: on desktop the map sits
  in a column of about 300 to 470 px.
- The frame (`boundingCoords`) is always the whole filtered area. Selecting a
  municipality only sets `center` and `zoom` on top of it, so zooming out
  (`scaleLimit.min: 1`) goes back to the whole area. Framing the municipality
  itself used to lock zoom-out at that small box.
- The map box keeps the aspect ratio of the whole mesh, not of the filtered
  area, so the card does not change height between states. A wide state such
  as PE is drawn centred with blank space above and below.
- The map uses the canvas renderer; the other charts stay on SVG. Panning
  ~1,800 SVG paths was sluggish.

## Panel Maps (MapLibre)

The map card of `/demo/pib`, `/demo/idh` and `/demo/perfil-demografico` is the
shared `PanelMap` (`src/components/PanelMap/`, domain rules in
`src/features/panelMap/`; `maplibre-gl` only behind `src/lib/panelMapEngine`).
Design: `docs/superpowers/specs/2026-11-23-mapa-paineis-design.md`.

- **Source of the data:** Drive folder "Mapas_painéis" (id
  `1zXWbyU02PrbuZj9JQQRjf9bwZf-GoKg6`, public by link). The data team owns the
  files; `scripts/geodata/drive_manifest.json` keeps their IDs, so replacing a
  file in Drive keeps the ID. That holds only for "Gerenciar versões → Enviar
  nova versão". Uploading a new file and trashing the old one gives it a new
  ID, and `download` silently keeps fetching the trashed copy. This happened
  with `demografia.qgz` on 11/12/2026. When a corrected file does not change
  the output, compare the downloaded bytes and the manifest ID with the
  folder in Drive. Geodata is never committed to this repository.
- **Pipeline** (`scripts/geodata/`, Python 3 stdlib plus the GDAL CLIs
  `ogr2ogr`, `gdal_translate`, `gdalwarp` and `gdaldem`; no geopandas):

  ```bash
  RAW=/tmp/geodata-raw; OUT=/tmp/geodata        # any empty dirs
  python3 -I scripts/geodata/geodata.py download "$RAW"
  python3 -I scripts/geodata/geodata.py build "$RAW" "$OUT"
  # optional: compare the maps with the database (tunnel + DATA_DB_URL, read-only)
  DATA_DB_URL=... ../Automatic-Reporting/.venv/bin/python -I scripts/geodata/compare_db.py "$OUT"
  python3 -I scripts/geodata/geodata.py issues-pdf "$OUT/data-issues.json" relatorio.pdf
  ```

  Without GDAL installed (no `sudo`), the build runs in the official image,
  with the repository mounted read-only:

  ```bash
  docker run --rm -u $(id -u):$(id -g) -v "$PWD/scripts:/scripts:ro" \
    -v "$RAW:/raw:ro" -v "$OUT:/out" ghcr.io/osgeo/gdal:ubuntu-small-3.10.3 \
    python3 -I /scripts/geodata/geodata.py build /raw /out
  ```

  `build` writes `vector/*.geojson` (`pib`, `demografia`, `idh`, `estados`,
  `municipios`, `areas`, and `estados_<area>` / `estados_fora_<area>` for
  `nordeste`, `semiarido`, `caatinga`, `sudene`), one outline per
  conservation unit in `vector/ucs/<cd_cnuc>.geojson` (900 files, 18 MB on
  15/12/2026; see the conservation units section), `raster/aridez_<ano>_<area>.png`, `styles.json` (classes and outlines read
  from the `.qgz`), `manifest.json` and `data-issues.json`. Each aridez PNG is
  clipped to one area (`nordeste`, `semiarido`, `caatinga`, `sudene`; 16 files):
  `gdal_translate -r nearest` repeats each 0.1° pixel on a 0.01° grid (same
  extent, so `manifest.aridez.bounds` holds; no class value changes), then
  `gdalwarp -cutline` with that area's polygon leaves the outside as nodata
  (transparent after `gdaldem color-relief`). The same `gdalwarp` reprojects to
  Web Mercator (`-t_srs EPSG:3857 -te <bounds> -te_srs EPSG:4674 -ts`): the
  MapLibre `image` source only takes the 4 corners in lon/lat and stretches the
  image linearly in Mercator, so a lat/lon PNG drew up to ~17 km (0.15°) south
  of its real place in the middle of the Nordeste (~10 km in RN). `-te` keeps
  the exact extent (the manifest bounds still hold) and `-ts` instead of `-tr`
  stops GDAL from rounding the edge. The cutline is the unsimplified
  area polygons in a temp file: the simplified `areas.geojson` has degenerate
  rings that gdalwarp rejects ("Cutline polygon is invalid"). Without the
  finer grid the edge would follow the 0.1° source pixels, since gdalwarp
  masks the cutline on the source grid. `estados_<area>.geojson` is the part
  of each state inside the area: one feature per UF (`code` = sigla, `name` =
  the `uf` column of `sudene_mun.shp`, same text as `estados.geojson`), the
  `ST_Union` of the `sudene_mun.shp` municipalities flagged `Sim` for the area
  (same flags as the municipal vectors), simplified like the other vectors so
  it matches the municipal mesh (`area_states_select`). Real counts: 9 UFs in
  nordeste and caatinga, 11 in semiarido and sudene. `estados_fora_<area>` is
  the rest of those UFs: the `brasil_estado_4674.shp` state minus that union
  (`ST_Difference`, `area_states_outside_select`; the municipal shapefile is
  joined as `'<path>'.sudene_mun` in the top-level JOIN, since OGR does not
  resolve another datasource inside a subquery). The two sources' borders do
  not coincide exactly, so the difference also has thousands of thin slivers
  along the state edges (hundreds to ~2000 parts per UF), which the map would
  draw as a dotted outline. `drop_outside_fragments` drops every part whose
  outer ring is under `MIN_OUTSIDE_PART_DEG2` (1e-3 deg², about 12 km²); only
  `estados_fora_<area>` is filtered, and the largest fragment dropped is about
  12 km². The data itself is not corrected, only the sliver noise is not
  shipped. After `-simplify` the
  difference comes out as nested `GeometryCollection`s with collapsed
  lines/points; `polygon_parts` keeps the polygons at any depth (without the
  recursion BA and PE lost their whole remainder). A UF with nothing left is
  dropped (`has_polygon`, then the fragment filter): PB, PI and RN drop out of
  `estados_fora_nordeste` and `estados_fora_sudene`, since they lie entirely
  inside those areas. Downloaded files are
  untrusted data: never run anything from `$RAW`. `issues-pdf` needs
  `google-chrome` on the PATH. The SELECTs live in `sql.py` (text only, tested
  on stdlib `sqlite3` with stub spatial functions in `tests/test_sql.py`);
  `build.py` runs them and writes the files. Tests:
  `python3 -m unittest discover -s scripts/geodata/tests -v`.

- **Where it runs: gamma and beta.** Each VM keeps the directory at
  `/opt/datane/geodata`; `.github/workflows/deploy-gamma.yml` and
  `deploy-beta.yml` mount it with
  `-v /opt/datane/geodata:/geodata:ro -e GEODATA_DIR=/geodata`, next to
  `DEMOS_HABILITADAS=1` and `DATA_DB_URL` (secrets `DATA_DB_URL_GAMMA` /
  `DATA_DB_URL_BETA`). Production mounts none of them. To publish new data,
  repeat on each VM:

  ```bash
  sudo mkdir -p /opt/datane/geodata            # once, on the VM
  rsync -av --delete "$OUT/" <gamma-or-beta-host>:/opt/datane/geodata/
  ls /opt/datane/geodata/vector                # the five GeoJSON files
  ```

  The route reads the files on each request, so no restart is needed. It answers
  `Cache-Control: no-cache` with an `ETag` (size and mtime): browsers keep the
  file but revalidate it on each visit, get an empty 304 while it is unchanged,
  and the new file right after an update. Until 11/12/2026 it was
  `max-age=86400`, and a corrected `styles.json` took up to 24 h to reach
  visitors. Locally, set `GEODATA_DIR` in `.env` to `$OUT`.

- **Engine failure:** when MapLibre cannot be imported or cannot create the
  map (no WebGL), the engine calls `onError` and `PanelMap` shows a "Mapa
  indisponível" notice (`ENGINE_UNAVAILABLE`) instead of a blank box.
- **Serving:** `/api/geodata/[...path]` (`src/app/api/geodata/`) reads from
  `GEODATA_DIR`, accepts only `.json`, `.geojson` and `.png` inside that
  directory and answers 503 with the missing variable when it is empty.
  `data-issues.json` sits in the same directory but is never served
  (`resolveGeodataFile` denies it by name): it is the data team's report, not
  map data.
- **Zoom levels** (`src/features/panelMap/mapRecorte.ts`): area of interest
  below zoom 6.5, state from 6.5 (`STATE_ZOOM`), municipality from 8.5
  (`MUNICIPALITY_ZOOM`); the IDH stops at state (`deepest`). Going down uses
  those absolute thresholds and applies the Estado/Município filter under the
  map centre. Both codes come from the one indicator feature under the centre
  (municipal: its `uf` and `code`; IDH: its `code`), and that layer is
  filtered to the area of interest, so the map never emits a code the server
  would drop (`keepKnown`). With the centre outside the area or over the sea
  there is no feature, and the recorte stays as it is, except when zooming out
  to the area level (below the anchor minus the tolerance): that clears the
  recorte without a centre feature, since the empty recorte always round-trips.
- **Clearing reaches the filters** (`recorteToTerritorial` in
  `panelMapAdapters.ts`): it always returns `uf` and `mun`, as `[]` when the
  recorte has none. Omitting them kept the old Estado/Município in the
  `{ ...selection, ...next }` merge, so a click on the sea or a zoom out did
  not clear the filter (Importação review, item 6; it fixed every panel on
  the adapter). `[]` and absent mean the same filter everywhere:
  `territorialToRecorte` reads `mun ?? []`, `sameFilterValue`
  (`panelCardState.ts`) and `isDefaultTerritorialFilters` treat an empty
  list as no list, so the cards do not dim and "Limpar filtros" stays off.
- **Boundaries by zoom** (`panelMapStyle.ts`; only the municipal layer has a
  `minzoom`, from `MUNICIPAL_LINES_ZOOM` = `MUNICIPALITY_ZOOM` - 1): the map
  opens on the area of interest with its outline. State limits show at every
  zoom (user decision, 24/11/2026: they used to start at 5.5 and vanished when
  zoomed out); municipal limits appear one level before the municipality
  filter (7.5), so they show before the zoom filters by them (the filter
  thresholds themselves are unchanged). The class fill, veil,
  selection outline and hover outline show at any zoom (the hover is not a
  boundary: it marks the feature the tooltip names). With state features
  (IDH) their own outline has no `minzoom` either. State outlines keep
  the `.qgz` colour but never draw thinner than `STATE_OUTLINE_MIN_WIDTH_PX`
  (1.5 px, `visibleStateOutline` in `qgisPaint.ts`): the `.qgz` width is a print
  one (0.15 mm = 0.57 px) and the limits were invisible on screen (user
  feedback, 24/11/2026). It applies to the separate state-outline layer
  (`paintIndicator`); municipal outlines are unchanged. With state features
  (IDH) the zoom also resolves from the drawn recorte (`recorteForLevel`), so a
  município chosen in the bar does not pin the level at municipality. The engine's
  `municipal` flag picks the variant when the style is built.
- **Going up uses the anchor zoom.** The recorte is only cleared one level when
  the zoom falls more than 0.5 (`ZOOM_OUT_TOLERANCE`) below the anchor: the
  zoom of the last programmatic fit, or the zoom at which the user chose the
  current recorte (`useMapRecorte.ts`). Without it, a user who zoomed into a
  state would only clear it by going below the old fit of the whole area, and a
  choice made in the filter bar would be undone by the first nudge. Only a fit
  moves the anchor; a container resize also is programmatic but would bring the
  old fit zoom and erase it.
- **The map filters the panel through the bar's own `request(...)`**, so the
  other cards reload exactly as with the bar (previous data dimmed, `stale`,
  in the PIB and profile; skeletons in the IDH). It only emits
  at the end of a user gesture and only if the recorte changed; programmatic
  moves (fit to the filters, resize) never emit, which avoids a
  filter → fit → zoom → different filter loop. **Framing rule: every recorte
  change fits** (`engine.fitTo(fitTargetFor(...))`, capped at zoom 10),
  wherever it came from: a zoom or pan released on a new recorte, a click, the
  filter bar, clearing, mount or a new area. A recorte applied by the zoom
  itself therefore fits the filtered state or municipality (centre and zoom), like
  the bar does. User decision, 24/11/2026: "centralizar e ajustar o zoom fica
  melhor" (a centre-only variant was tried and reverted; before, the map did not
  re-fit after its own zoom). The fit is programmatic: its `moveend` never
  emits a filter and only sets the anchor zoom (`fit: true`).
  `useStableRecorte` keeps the pending → server round trip with the same
  content from fitting twice. Every map click (`onMapClick`, the feature
  under the cursor or `null`) goes through `recorteForClick`, and the result is
  emitted and fitted through the prop change only when it differs from the
  current recorte. Rules, by the current recorte: **area** — the clicked
  feature's state is selected, never the municipality directly (clicks go
  down one level at a time: area → state → municipality; user decision,
  24/11/2026), a click on empty map does nothing; **state** — a municipality
  inside the selected state(s) is selected (with several states, one of them
  is narrowed to), while clicking the state itself (state-level maps or cards
  that stop at state), a feature of another state under the veil, or empty
  map (ocean, outside the area) goes back to `EMPTY_RECORTE`;
  **municipality** — clicking the selected municipality (or one of several
  selected) goes back to its state, clicking another municipality selects it
  (no going up), and clicking empty map changes nothing. So clicking outside
  the highlight goes up one level only at state level, never at municipality
  level. Drags are not clicks (MapLibre's `click` excludes them).
- **Gestures and zoom cap** (`src/lib/panelMap/panelMapOptions.ts`): the
  map inside the card uses MapLibre's cooperative gestures (Ctrl/⌘ + wheel,
  two fingers on touch, prompt in Portuguese) so it does not hijack the page
  scroll; the fullscreen `PanelMap` keeps normal gestures (`cooperative`
  prop). Double-click zoom is off, because it interrupted the fit of the
  click. `fitTo` stops at zoom 10, so a small municipality is not zoomed in
  too far.
- **Scale and compass** (`addPanelMapControls` in `panelMapOptions.ts`, user
  request 24/11/2026): every panel map (card and fullscreen) has a metric
  `ScaleControl` (max 100 px) at the bottom left, clear of the compact
  attribution (bottom right; the legend sits below the frame), and a
  `NavigationControl` with the compass at the top right. The map rotates
  (right-button or Ctrl + drag, two-finger twist) but never tilts
  (`pitchWithRotate`/`touchPitch` off, `maxPitch: 0`); the needle follows the
  bearing and clicking it resets to north. Button titles are in Portuguese
  (`locale`: "Aproximar", "Afastar", "Alinhar ao norte", the attribution
  toggle and the canvas label "Mapa"). A rotation
  `moveend` carries `originalEvent`, so it is a user move, but it changes
  neither zoom nor centre and the recorte stays. `fitTo` keeps the current
  bearing (MapLibre's `fitBounds` would snap back to north). Both controls are
  DOM, so they are not in the "Baixar imagem" PNG (only the canvas is).
- **Feature level** (`src/features/panelMap/featureLevel.ts`): what each
  feature is, a municipality or a state (`featureLevelFor`). The IDH is
  "estado" (its GeoJSON already has the states, with values); every other
  indicator is "municipio". Engine (`municipal`), click and selection follow
  the level; with state features a municipality chosen in the bar counts as
  its state (`recorteForLevel`), otherwise the veil would cover the chosen
  state. The profile's "Estados" view (pink state mesh, `featureLevel` prop,
  `stateMeshPaint`, `statesWithAreaFlags`) was removed on 24/11/2026 (user
  decision): the porte card only has the municipal map.
- **Veil:** grey (`VEIL_COLOR`) only from the state level: states outside the
  chosen ones and, at municipality level, the municipalities of those states
  that are not chosen (`veilFilters`, a layer filter). At area level there is
  no veil. The part of the chosen states outside the area of interest (e.g.
  most of MG in the Sudene area) is grey too, like the rest outside the
  recorte (user decision, 24/11/2026): layer `veil-outside-area` over the fill,
  on the `area-states-outside` source (`estados_fora_<area>.geojson`, the exact
  shape), filtered by `selectedStates`. INTENTIONAL: not a whole-state veil
  under the fill — the fill is 85% opaque and the grey showed through inside
  the area (controller ruling, 24/11/2026).
- **State cut by the area** (user decision, 24/11/2026): the state hover
  outline and the thick state selection outline only cover the part of the
  state inside the area of interest. They use the `area-states` source, fed
  with `vector/estados_<area>.geojson` of the current area (`useAreaStates`,
  `areaStatesFileFor`; refetched when the area changes, `engine.setAreaStates`).
  While the files load, or if one is missing (a GEODATA_DIR built before
  them) or is not a GeoJSON FeatureCollection, the full `estados.geojson` is
  used for hover, selection and fit, the outside veil is an empty
  FeatureCollection (never undefined), and `panel_map_area_states_failed` is
  logged. The
  state boundary lines (`state-outline`) and the veil of the other states keep
  the full `estados.geojson`. Fitting a chosen state frames its part inside
  the area (`fitTargetFor` with `areaStates`, falling back to the full state),
  once: at state level the fit waits for the area files (`ready`), so mounting
  or switching the area with a state chosen does not fit twice.
- **Legend highlight** (as the old profile "porte" chips did): pointer over a
  legend chip (mouse only: `previewOnMouse` in `src/components/Panel/pointer.ts`,
  shared with the bar charts), keyboard focus or a tap highlights that class.
  Each source is tracked on its own (`chipHighlightReducer`,
  `src/features/panelMap/chipHighlightState.ts`): leaving with the mouse does
  not clear a focused chip, blurring clears focus and tap, and a tap
  (`pointerup` that is not a mouse) toggles, because Safari does not focus
  buttons on tap; a second tap also clears the focus Chrome gives the tapped
  button. Mouse wins over focus, focus over tap. The chips are buttons
  described by a screen-reader hint. `engine.setClassHighlight(filter)` gets the features of the class and
  shows the `class-muted` layer over the other features of the area: solid
  `#e5e5e5` (`CLASS_MUTED_COLOR`, user decision of 24/11/2026: opaque grey, not
  a translucent fade), through a `fill-opacity` `case` (0 in the class, 1
  elsewhere), so nothing outside the area is greyed; veil and selection stay
  on top. The filter is `classHighlightFilter` / `chipHighlightFilter`
  (`src/features/panelMap/classHighlight.ts`), built from the same
  `classCondition` as the colours: first class that matches wins, so a class
  excludes the earlier ones (the demografia ranges share their limits: 50 000
  is Pequeno, 100 000 is Médio), a class with inverted limits would match
  nothing, and "Sem dado" is "no number or no class", as in
  `countByClass`. In the aridez the raster stays as is: the chip greys out the
  municipalities with no area in that class (`classMembers`, class value →
  codes, from `aridezClassMembers` in `AridezMapCard`; `classMembersFilter`),
  so a municipality with two classes lights up under both chips; without
  `classMembers` it highlights nothing. A chip with count 0 (Árido in the
  year 1991) is inert, since its highlight would grey the whole map: faded,
  `aria-disabled`, without the hint, and mouse, focus and tap do nothing; a
  tapped chip whose class empties after a year change drops the highlight.
- **Tooltip ranking:** position among the features of the area of interest in
  the year (`featuresInArea` + `rankWithinArea`, built on `rankRegions` from
  `features/panels/choropleth.ts`); in the IDH, among the 9 states. Features
  without a number in the year show "sem dado" and are not ranked.
- **Hover level** (`hoverLevelFor` in `src/features/panelMap/hoverLevel.ts`,
  user decision 24/11/2026, the Atlas da Desertificação behaviour: the hover
  names the next level down of the recorte). On municipal maps (PIB, perfil,
  aridez) with only the area of interest (no Estado/Município), the hover is
  by **state**; with a state or municipality chosen, by municipality, as
  before. The IDH (state features) always hovers its own feature. The engine
  (`setHoverLevel`, `src/lib/panelMap/panelMapHover.ts`) still listens on the
  area-filtered indicator layer and, at state level, lights the hovered
  municipality's state on the `area-states` source (`state-hover` layer, same
  outline as the feature hover, any zoom, above the state outline). So only
  states with municipalities in the area light up, and the outline covers
  only the part of the state inside the area (`estados_<area>.geojson`; e.g.
  MG in the Sudene area is the cut, not the whole state); the part outside
  shows no tooltip. Switching the level clears the current
  hover (a click on a state switches it with the pointer still on the map).
  The state tooltip is "Nome (UF)" (name from `estados.geojson`), "<label>:
  <value>" and "Nº de M" among the states with a number in the area
  (`describeState` in `stateTotals.ts`). The value is the sum of the
  municipalities' `v<ano>` inside the area (`stateTotalsInArea`; municipalities
  without a number are skipped, a state with none is "sem dado") unless the
  card passes `stateValues`: the aridez does, with the ASD share of the state
  (`aridezStateShares`: summed ASD area over summed classified area of its
  municipalities in the area, not the mean of the municipal %).
  Between the name and the value a card can add lines with `tooltipDetails`
  (`MapTooltipDetails`: by `code` for municipalities, by sigla for states;
  `detailsOf` in `PanelMapTooltip.tsx`). Only the aridez sends them; without
  the prop the tooltip is name, value and rank, as before.
- **The map does not correct data.** Values, classes and geometries are drawn
  as delivered: the negative PIB lower limit and the rest show in the legend
  as they are. The "Médio" population range came with inverted limits (upper
  10 000, legend "Médio (0)"). The data team fixed it in the `.qgz` on
  11/12/2026, at the source and not here. Only
  two things are allowed: renaming properties and turning numeric text into a
  number to paint (`pop_2000`; what does not convert becomes `null`, "sem
  dado"). The Semiárido has no polygon in the Drive, so `areas.geojson` builds
  it from the municipalities flagged `semi_21_1`. Everything wrong goes to
  `data-issues.json` (build checks, plus `compare_db.py` for differences above
  0.5% between `v<ano>` and the database, shown as "Shape × banco: …" and
  replaced, not duplicated, when run again) and from there to the PDF for the
  data owner. Final PDFs go to
  `Documentacao-OCA/data-nordeste/frontend/mapas-paineis-problemas-dados-<data>.pdf`.
- **Basemaps:** Esri World Imagery ("Satélite") and the standard
  OpenStreetMap raster tiles ("Padrão": white land, blue ocean;
  `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, tiles up to zoom 19), both
  with CORS open. The downloaded image credits the basemap active in the card
  (`usePanelMapCard` + `panelMapImageSource`: "© OpenStreetMap contributors"
  for the Padrão, "Esri, Maxar, Earthstar Geographics" for the satellite); on
  screen, card and fullscreen credit it in MapLibre's attribution control
  (the fullscreen footer has no source since PR #413). The fullscreen map is
  a new `PanelMap` on each opening. Card and fullscreen share one basemap,
  held by `usePanelMapCard` and passed as the controlled `basemap` prop
  (`mapBinding` and `fullscreenBinding`): fullscreen opens on the card's
  basemap (the engine is created on it, so the Padrão never flashes) and a
  switch made in fullscreen is still there when it closes. The OpenStreetMap tile
  server is a shared volunteer service under the
  [Tile Usage Policy](https://operations.osmfoundation.org/policies/tiles/):
  fair use only, and heavy traffic would need another tile provider. The
  aridez raster is the main layer of the aridez panel only (`indicator="aridez"`,
  `aridez` defaults to `"base"`), always on, with the PNG of the year filter's
  30-year window, named by its last year (1991 shows 1990, 2001 shows 2000,
  2025 shows 2024: `aridezRasterYear`); no checkbox or selector. Without that
  PNG in `manifest.aridez.years` the map displays an unavailable-year notice and the browser console
  logs `aridez_raster_missing`: falling back to the latest PNG would show
  another window beside the year's numbers (2025 showed the 2020 raster when an
  environment lacked the 2024 PNG). It shows
  only inside the panel's Área: the URL comes from
  `aridezRasterFile(year, area)` (`features/panelMap/aridezRaster.ts`) and
  changing the area swaps the image (`usePanelMapAridez`).
- **Panel-valued indicator `valores`** (added for the illiteracy panel,
  30/11/2026): a choropleth with no file of its own in GEODATA_DIR. The panel
  passes `values` (number per municipality code) and `classes` (QGIS-style
  limits, labels, colours); `usePanelValuesGeodata` writes them into
  `v<ano>` on `vector/municipios.geojson` and into `styles.indicators.valores`
  (`withPanelValues`), so fill, legend counts, chip highlight, tooltip and
  poster work as for the PIB. Values are re-injected only when their content
  changes (`sameValues`/`sameClasses`): new sources re-frame the map, and the
  panel builds a new `Map` on every server response. `styles.json` has no
  `valores`, so the type makes it optional; read styles through
  `indicatorStyle()`, which throws a named error if the classes are missing.
  Rates do not add up: a `valores` panel must also pass `stateValues`.
- **Optional props added for the Inova Cultura panel** (12/2026). Every one is
  opt-in: without it the map and the poster behave as before, so the other
  panels did not change.
  - `featureLevel: "estado"`: paints the states of the `valores` indicator
    (`values` keyed by sigla) instead of the municipalities; the states file is
    the panel area's (`featureFileFor(indicator, stateArea)`).
  - `stateLabels`: shows the state siglas outside the `flat` variant (default:
    only in `flat`). `lightStateLabelsOnDark`: a sigla turns white with a dark
    outline when the class colour of its state needs white text (WCAG contrast,
    `getReadableTextColor`); `StateLabel.light` carries it to the engine.
  - `bubbles` (`{ items, color }`): proportional circles placed by feature code
    or by `at: [lng, lat]` (`placeBubbles` in `features/panelMap/mapBubbles.ts`).
    The circle is a map layer, so it goes into the downloaded image; the number
    inside is a DOM marker, like the siglas (the style has no glyphs). Engine:
    optional `setBubbles`/`bubbleMarks`; after `map.remove()` both do nothing,
    because React cleanup runs after the map is gone (fullscreen close).
  - `legend`: a panel `ReactNode` instead of the class chips.
  - `renderTooltip(target)`: the panel draws the tooltip for the feature under
    the pointer (`code`, `level`, `name`, pointer in the window for a `fixed`
    box); returning `null` falls back to the default tooltip. The hover carries
    optional `clientX`/`clientY` for it.
  - Poster: `MapPosterData.marks` writes texts over the map photo, at the photo
    scale (the circle numbers, read with `bubbleMarks` when the image is
    built), and `legend` (`MapPosterCardInput`, `posterLegend` on
    `ProtoValuesMapCard`) replaces the class legend.
- **Card pieces** (`src/components/PanelMap/`): `PanelMapCardActions` (the
  shared `ProtoFullscreenButton`, ⓘ and the menu with the basemap credit),
  `usePanelMapCard`, `PanelMapSkeleton` (the loading card keeps the map box
  height and the legend row) and `panelMapTexts`. A skeleton unmounts the map
  (and MapLibre with its WebGL context, geodata and camera). The PIB and the
  profile dim a pending map (`stale`, still mounted); the IDH has no `stale`,
  so its map lists no filter dependency (`map: []` in `idhCardState.ts`): the
  map draws geodata for the requested filters and needs no server data. Only
  the first load, a failed query and its retry show the skeleton.
- **Main thread during the fit** (user report 30/11/2026, "lentidão no mapa
  após clicar em um estado ou município"): the map fits on the optimistic
  recorte at once (600 ms animation), and the server response usually lands in
  the middle of it. Everything the panel renders then shares the main thread
  with the animation, so a long task freezes the map and it jumps to the end.
  The aridez cost was `formatNumber` building a new `Intl.NumberFormat` per
  call (~8 300 per click, ~0.4 s); `src/features/panels/format.ts` now keeps
  one formatter per digit count. Never build an `Intl` formatter inside a
  per-row or per-municipality function.
- **Removed by this swap** (see each panel section): `IdhMapLegend`,
  `buildIdhMapProps`, `buildIdhLegend`; `pibStates.ts` (`PIB_STATE_BINS`,
  `buildPibStateLookup`), `buildPibMapProps` and the card legend;
  `PerfilPorteToggles`, `DemografiaMapa`, `toggleTerritorialUf`,
  `PIB_MAP_HINT`, `PIB_MAP_IMAGE_SOURCE`.
- **Removed by the aridez swap** (see "Aridity Index Panel Demo"):
  `ProtoStateMap`, the non-`renderStage` branch of `ProtoMapFullscreen` (zoom
  buttons, drag, wheel, `MAP_SELECT_HINT`; `renderStage` is now required),
  `ProtoBinLegend`, `describeStatesOffMap` (`statesOffMap.ts`), `stateShapes.ts`,
  `mapViewBox.ts`, `selectOnlyTerritorialUf`, `aridezStates.ts`
  (`ARIDEZ_STATE_BINS`, `buildAridezStateLookup`), `buildAridezMapProps`, the
  `estados` query of the aridez panel and the 20-px zoom icons of `ProtoIcon`.

## Responsive Layout

Fixes from the October 2026 responsiveness study (P1 and P2).

- **P1, header:** the full header (logo, search, six menu items) needs about
  1,400 px, so `ResponsiveHeader` switches to it only from 1440 px; below that
  the compact (hamburger) header is used. The search box can shrink to 200 px
  and the menu items sit 8 px apart. New or longer menu labels in Contentful eat
  into that margin: check the header at 1440 px after adding one.
- **P2, carousels:** the `CardCarousel` arrows sit 48 px outside the carousel,
  which only fits the section gutters from `lg` (1024 px). Below that, swipe and
  the dots are the navigation.
- **Tablets (744–1194 px):** `.content-carousel` reserves 6rem for arrows.
  `CardCarousel` adds `content-carousel-lg-arrows` so that reserve only applies
  from `lg`; below it the 6rem showed as a gap where a card was cut in half.
  `GalleryCarousel` (about page) is centred and shows arrows from `md`, so it
  keeps the reserve. Indicator cards go 2 → 3 → 4 per view (`md`/`lg`/`xl`)
  and the home theme grid 2 → 3 → 4 columns, because at 4 columns below `xl`
  long names such as "Desenvolvimento Social" ran under the card's arrow.
- **Indicator card edges:** the items pad 8 px on both sides, so the strip
  offsets both sides (`-mx-2`) and the clipping viewport gets 8 px of padding
  back (`-mx-2 px-2`). Without that, the first and last cards sat on the
  `overflow-hidden` edge and lost their shadow.

## Experimental Catalog (`/demo`)

- **What:** `src/app/demo/page.tsx` is the "Explorar dados" page
  (`src/components/ExplorePage/`) with `experimental`: same search, filters,
  tabs and pagination, with only the panels that have a demo, and its own
  banner text. FNE is in the catalog; the `-powerbi` variants stay out.
- **Gate:** the page sits under `src/app/demo/layout.tsx`, so it answers 404
  without `DEMOS_HABILITADAS=1`. The header button is a client component and
  cannot read that runtime variable; it shows when `NEXT_PUBLIC_APP_ENV` is
  `beta` (gamma and beta builds), in `src/features/navigation/experimentalLink.ts`.
  Turning the demos on in an environment means both together.
- **Cards:** the regular card of the original panel's Contentful post, found by
  its `link` (`/data-panel/<id>`) in `src/features/experimental/panels.ts`, and
  pointing to `/demo/<route>` in the same tab. A demo whose post is missing is
  left out without an error. The swap happens twice, as in "Explorar dados": on
  the server (`link_in` in `fetchExploreResults`, so totals and pages are right)
  and in the browser's search index (`experimentalIndexItems`).
- **Theme pages (`/demo/temas/[slug]`):** the "Experimental" dropdown repeats
  the themes of "Explorar dados" (same Contentful items, rewritten to `/demo`
  paths in `experimentalLink.ts`). Each one is the regular macrotheme page
  (`src/components/MacroThemePage/`) with `experimental`, which swaps only the
  panels: those with a demo point to it (same tab), those without one are left
  out. The indicator cards also link to the demo when there is one; the others
  keep the Power BI link. "Ver todos" leads to `/demo` filtered by the theme.
- **Header width:** the extra item and its dropdown arrow make the desktop menu
  run past the content's right edge at 1440 px. `Header.tsx` uses tight gaps
  (`gap-4`, `gap-1` between items) so it still fits beside a vertical scrollbar.
- **Long municipal lists:** lists that scroll inside a card and can hold every
  municipality (Destino do lixo, Aridez, Perfil demográfico) render through
  `useProgressiveRows` (`src/components/ProtoPanel/`, rule in
  `src/features/panels/progressiveRows.ts`): 40 rows in the first render and
  the server HTML, 160 more each time the scroll gets within 600 px of the end.
  Rendering all ~1,800 rows made `/demo/destino-do-lixo` ship 4.7 MB of HTML
  (4.0 MB of list markup) and 20,000 DOM nodes (gamma, 02/12/2026). Tradeoff:
  browser find (Ctrl+F) and screen readers only reach rows already rendered.
  Use the hook for any new list of that size.

## FNE Panel Demo (`/demo/fne`)

- Rebuilds the ArcGIS Experience of the `fundo_financiamento` panel (the only
  panel not on Power BI) with native charts. Nothing shown on Beta was dropped:
  both dashboards (Quantidade / Valor de contratações) became tabs, and the
  totals, the charts by sector, beneficiary size, PNDR typology, population
  size, state, Semiárido and RIDE, the top 20 municipalities, the year layers
  with the state limit, and the "Sobre" and "O que é o FNE?" texts all stay.
- Texts around the panel (intro, "Saiba mais" and "Conteúdos relacionados")
  come from the Contentful "panels" entry `fundo_financiamento`, like the other
  demos. The ArcGIS "Sobre" and "O que é o FNE?" texts sit in the header ⓘ.
- Data comes from the `instrsudene_fne` schema, which exists only on the
  **Gamma** database (`10.5.8.137`), not on Beta. Point the tunnel behind
  `DATA_DB_URL` at Gamma to run the demo locally.
- `fne_indicadores` (municipality × year) feeds totals, sectors, territorial
  breakdowns and the map; `fne_programas` (finalidade × setor × programa ×
  porte) feeds the beneficiary-size chart and the top 20, joined to
  `fne_indicadores` on `cd_mun` and year for the territorial filters.
- The ArcGIS pie "Contratações por tipo de porte" counted rows of the source
  table; the demo sums the tab's metric per size instead, so the chart adds up
  to the panel total.
- Map: `LayeredMap` draws municipalities on an ECharts `geo` component, so the
  state limit can be a `lines` series sharing its zoom and pan. The limit is
  computed from the municipal mesh (segments used once or shared by two
  states), which also covers the Sudene part of MG and ES. The class breaks
  and colours are the ArcGIS ones, as are the bar colour (`#00bd47`) and the
  colours of the beneficiary-size pie.
- Municipalities are a multi-choice filter (`MultiSelectFilter`, in
  `src/components/Panel/filters/`): the URL keeps them as `?mun=2611606,2304400` (a
  single code still works), the SQL uses `cd_mun = ANY($n)`, clicking the map
  adds or removes a municipality, and the map frames the whole selection. The
  choice is applied when the list closes, so ticking several boxes queries
  once.

## IDH Panel Demo (`/demo/idh`)

- The reference is the navigable prototype ("Painéis Data Nordeste", `idh.html`),
  reproduced in layout and behaviour: cover (back link, breadcrumb,
  "Atualizado em", macrotheme badge, lead), horizontal view tabs above the
  filters at every width (the left rail is gone since the November redesign,
  PR #410), sticky filter bar with the panel identity ("IDH"), cards, ⓘ and
  ⋯ menu, "Saiba mais sobre o IDH" with "Ler mais" and glossary. The cover
  of every prototype panel is light only (`ProtoCover`, PRs #410–#412). It
  replaced the Power BI-faithful version of `129cef4` (gauges, no ranking).
- **"Veja análise" (03/12/2026):** the data team's template
  (`idhAnalise.ts`), above the view tabs' content and the same in all three
  views. It reads only what `loadIdhPanel` already loads: the state's series
  (IDH, IDH ajustado, Gini) and the sexo/cor series, all in the year filter;
  "No início da série" is the first year of the series (2012) and is dropped
  when the filter is 2012. Indices keep 3 decimals, as in the views (the
  cards use 2). Without a state (the `/demo/idh-powerbi` average) there is no
  text: an average of IDHs is not an IDH. Wording changes are logged in
  `~/oca/vejaanalise_mudancas.md`.
- The prototype building blocks (card, sheet, ⓘ, ⋯ menu, cover, filter bar
  shell, stat cards, the map fullscreen frame, "Saiba mais", sticky chain)
  live in `src/components/ProtoPanel/` and are shared with the demographic
  profile; IDH-only pieces stay in `src/components/IdhDashboard/`. The
  prototype CSS was ported to Tailwind with its exact values (`protoStyles.ts`
  holds the tokens); `max-[700px]`/`max-[900px]`/`max-[1100px]` are its
  breakpoints. Each panel sets its accent through CSS variables
  (`protoToneStyle`, `ProtoToneContext`): roots rendered by the server page
  take a `tone` prop, portals (sheet, popovers, dialog, tooltip) re-apply it
  because they render outside the panel tree.
- Deliberate deviations: the action green is the theme `green-800`
  (`#017f35`), not the prototype `#018f39`, which fails 4.5:1 under white
  text. The cover lead is capped at 1136 px (the prototype's 120ch in its own
  Inter build).
- The line chart is hand-drawn SVG like the prototype, not ECharts
  (`idhLineChart.ts` holds the geometry; the 0.4–0.8 axis widens only if a
  real value leaves it). Colours and font are SVG attributes so "Baixar
  imagem" (PNG or SVG) serialises them; the ranking and group bars are HTML
  and only share and open the catalogue.
- The overview map (`IdhMapCard`) is the shared MapLibre `PanelMap`
  (indicator "idh", area "nordeste", `deepest="estado"`, `formatIdhCard`: two
  decimals, the precision of the Drive shapes), states
  only, with the classes from the `.qgz` as delivered. Zooming into or
  clicking a state sets the UF filter through `useRecorteFilters` with
  `idhToRecorte`/`recorteToIdh` and `dashboard.actions.changeFilters` (the
  same request as the filter bar, keeping the open view). The map needs the
  round trip to be exact, and it is only because the map emits codes of
  features of the current area: the state comes from the IDH feature under the
  centre (the indicator layer is filtered to the area), never from the
  27-state mesh. A code the server drops (`loadIdhPanel` keeps only known UFs)
  comes back different and the map refits to the whole area. `usePanelMapFilters` (territorial panels) and the
  IDH card are thin callers of that generic core. The ranking keeps its own
  toggle (`onSelectUf`) and `IDH_MAP_BUCKETS`. Fullscreen is a second
  `PanelMap` (`renderStage`) in the card `overlay`; the downloaded image comes
  from the engine with the active basemap's credit (`panelMapImageSource`).
  It shows "Atualizado em" (`updatedAt`), like the other IDH cards. Removed:
  `IdhMapLegend`, `buildIdhMapProps` (`idhMapProps.ts`) and `buildIdhLegend`
  (the legend now comes from `PanelMap`).
- Prototype rules that came from its demo data were not ported (state data
  only for 2021, "sem dado por estado", the undo toast): the `des_idh` views
  have the yearly series per state. The empty-state notice of the sex and
  colour views shows only when the database really has no group data.
- Card states (`resolveIdhCardStates` in `idhCardState.ts`): while a filter
  navigation is pending, only the cards whose data depends on the changed
  filter show the skeleton (the IDH has no `stale`; the other panels dim the
  previous data instead); a UF change leaves the map and ranking alone, a
  year change leaves the yearly series and the map alone (the map follows the
  requested year at once and never remounts). The
  selection (map/ranking highlight, chart year, selects) follows the requested
  filters at once, and the next filter starts from them. Skeletons only when
  there is no previous data: retrying or navigating away from a failed query
  (`emptyIdhPanel` keeps the layout); "Tentar de novo" runs `router.refresh()`.
- Contentful texts: the cover lead is the entry's `abovePanelDescription`
  (`IDH_LEAD` only as fallback). The long `description` is not rendered on
  `/demo/idh`: the page shows only the "Saiba mais" block (one heading, from
  `IDH_SAIBA_MAIS_*`). The title stays `IDH_TITLE`: the "panels" entry `title` is the
  lookup key (`"idh"`), not display text. The PIB, perfil and aridez covers
  follow the same rule (`PIB_LEAD`, `PERFIL_LEAD`, `ARIDEZ_LEAD` are copies of
  the Contentful text, used only as fallback), so every demo cover opens with
  the same paragraph as `/data-panel/<id>`. The cover badge says "Atualizado
  em" with the entry `date`.
- Switching views only calls `replaceState`; the active tab is local state that
  follows `data.filters.visao` when it changes. Do not put a `key` on
  `IdhDashboard`: it remounted the panel on the first filter after a tab
  switch and closed the mobile filter sheet (PR #397 review).
- Year range: no year is hardcoded. `loadIdhYearRange` reads
  `min(ano)`/`max(ano)` from `idh_geral_novo_view` on both `/demo/idh` and
  `/demo/idh-powerbi`, and the range travels in `IdhPanelData.yearRange`. The
  default year is the last one. If the range query fails, `/demo/idh` shows
  the cards' error state (`NO_IDH_YEARS`: no year offered) and
  `/demo/idh-powerbi` its load-failed message; both log
  `idh_demo_year_range_failed`.
- Card footer "Atualizado em MM/AAAA" is the `date` of the Contentful "panels"
  entry (the same date the original panel shows as "Publicado em"), formatted
  by `formatIdhUpdatedAt` and passed to `IdhDashboard` as `updatedAt`. Without
  the entry or its `date`, the label is hidden; there is no fixed fallback.
- Group gaps (`idhGroupCompare.ts`): index points for IDH and Gini, percent
  for money; money bars end at the next hundred with 10% headroom.
- Gini cards have the catalogue item disabled ("Este dado ainda não tem
  página no catálogo"), as in the prototype.
- Local setup traps met while building it: two `.env` assignments on one line
  silently corrupt `NEXT_PUBLIC_CONTENTFUL_SPACE`, and either Contentful var
  missing falls back to `/contentful-api`, which only exists behind production
  Nginx (the error body is the portal's own 404 HTML). The panel's
  `DATA_DB_URL` needs the SSH tunnel up, which needs the internal network.

## Demographic Profile Panel Demo (`/demo/perfil-demografico`)

- Same approach as the IDH panel: the reference is the prototype's
  `perfil.html` (same artifact), rebuilt with the shared `ProtoPanel/` pieces
  in the "perfil" tone (pink accent `#d6537f`, women `#c2395f`, men `#96b02e`)
  and the real `dem_demografia.final_demografia` data. Cover, sticky filter
  bar, the `.dg` grid (big number, municipalities, map, sex, age pyramid) and
  `.dg2` (census series, colour or race), "Saiba mais" without glossary and
  always open (`alwaysOpen`, no "Ler mais"; panel feedback of 10/12/2026).
  Since the November redesign (PR #411) it also has the "Veja mais" bar
  (`ProtoVejaMais`, text from `buildDemografiaAnalise`), the panel identity in
  the filter bar, and the census years come from the database
  (`loadDemografiaYearRange`, `NO_DEMOGRAFIA_YEARS` when the query fails; no
  "· 0" is shown, see `withYear`/`NO_YEAR`).
- Deliberate deviations from the prototype:
  - The map is the shared MapLibre `PanelMap` (indicator "demografia", the
    `.qgz` classes as delivered: Pequeno ≤ 50 mil, Médio > 50 mil e ≤ 100 mil,
    Grande > 100 mil; until 11/12/2026 the "Médio" range came inverted and the
    legend showed 0 municipalities). Only the municipal map remains: the porte classes with the
    legend chips (`deepest: "municipio"`). The prototype's "Municípios |
    Estados" switch was removed on 24/11/2026 (user decision), together with
    the Estados view; `usePorteMapView` now only keeps the fullscreen state.
    The SVG state map, the old porte pills (`PerfilPorteToggles`) and
    `useDemografiaHighlight` are gone (the legend chips of `PanelMap`
    highlight the class). Zooming or clicking the map changes Estado and
    Município in the panel filters through `usePanelMapFilters` (the same
    `request` as the filter bar).
  - Estado and Município keep multiple selection (up to 100, as before),
    styled like the prototype selects; links with several places still work.
  - Axis and labels come from the data (`perfilCharts.ts`: `niceAxis`,
    `formatCompactPeople`), not the prototype's fixed 40–60 Mi, so a single
    municipality gets a readable scale.
  - The change pill is green above zero, red below and neutral at 0,0%
    (`perfilChangeTone`); no pill for 2000, which has no previous census.
  - The empty state appears only when the database has no population for the
    chosen place and year.
  - "Ranking municipal" (formerly "População por município",
    `PerfilMunicipiosCard`) ignores the Município filter since 10/12/2026
    (panel feedback): it ranks every municipality of the Área and Estado for
    the year, its subtitle drops the municipalities
    (`dropSelectedMunicipios`, as in `RuaRankingCard`), and it does not fade
    when only the Município changes (`PERFIL_CARD_DEPENDENCIES`).
  - "Dinâmica populacional" names the census years of the series in its
    subtitle ("Nordeste · 2000, 2010 e 2022") since 12/12/2026 (panel
    feedback, item 10), like the IDHM series card. The census series cards
    (perfil, IDHM, esgotamento) share `withYearList`
    (`territorialFilters.ts`); `withPeriod` ("2022 a 2026") is for
    consecutive years only.
- Field widths follow the perfil prototype (`.fb-in .fl`: flexible 110–240 px,
  Ano up to 140 px); the IDH bar keeps its fixed 204 px.
- Image download exists for the series and the colour or race chart (SVG) and,
  for the map, comes from the MapLibre engine (`toImageSource`) with
  the active basemap credited in the source (`panelMapImageSource`).
- Removed with this rebuild: `DemografiaCharts`, `DemografiaSaibaMais`,
  `PorteLegend`, `PyramidChart`, `ValueBars` and `buildPyramidOption`.
- Card state: `resolvePanelCardState` (`src/features/panels/panelCardState.ts`)
  picks "loading", "error" or "ok", and loading beats error, so "Tentar de
  novo" shows the skeleton while the query runs again. The IDH reuses it in
  `resolveIdhCardStates` for its failed branch.
- Dialogs that must survive the loading state (the porte map fullscreen, the
  IDH map fullscreen) go in `ProtoCard`'s `overlay` slot, outside the body:
  inside it, the loading skeleton unmounted the dialog on every filter.
- Changing "Área de interesse" keeps the chosen states and municipalities, as
  the prototype's `norm()` does. The server drops the ones outside the new
  area (`keepKnown` in `src/features/panels/territorialOptions.ts`), which
  keeps the multi-state selection. PIB clears both instead.
- Card states (`resolvePerfilCardStates` in `perfilCardState.ts`): the map
  depends only on Área and Ano (`PERFIL_CARD_DEPENDENCIES`), as in the PIB, so
  the Estado/Município its own zoom sets does not dim it.
- The fullscreen map is a second `PanelMap` (`renderStage`) wired to the same
  filters, in the chosen view; the view and the fullscreen state
  (`usePorteMapView`: `view`, `fullscreen`) live in the dashboard so they
  survive the swap to the empty layout.
- The map is a canvas with no text for screen readers, so the card carries an
  `sr-only` table built by `buildPerfilPorteTable` (on the shared
  `buildMunicipalMapTable`, `features/panels/municipalMapTable.ts`).
- Shared by the PIB and the profile map cards (`src/components/PanelMap/`):
  `usePanelMapFilters` (selection to recorte and back), `PanelMapCardActions`
  (fullscreen button, ⓘ and the menu with the basemap credit),
  `usePanelMapCard` (the card's engine, active basemap and cooperative
  gestures) and
  `panelMapTexts` (`PANEL_MAP_HINT`, `panelMapImageSource`).
- Removed with the map swap: `PerfilPorteToggles`, `DemografiaMapa`
  (`useDemografiaHighlight`, profile copy), `toggleTerritorialUf`
  (`territorialPlace.ts`), `PIB_MAP_HINT` and `PIB_MAP_IMAGE_SOURCE`.
  `ChoroplethCanvas`, `ChoroplethMap` and `public/maps/*.json` stay: the Power
  BI demos still use them.
- Neither the cards nor the map fullscreen show the source (PR #413): the
  panel already has a "Fonte dos dados" section, so `*_CARD_SOURCE` only goes
  into the downloaded image (for maps, with the basemap credit). The IDH cards
  keep only "Atualizado em" (`ProtoCard` `updatedAt`). The map fullscreen
  footer is only the `PANEL_MAP_HINT`; the basemap credit stays in MapLibre's
  attribution control. The porte legend only shows in the "Municípios" view,
  in the card and in the fullscreen.

## PIB Panel Demo (`/demo/pib`)

- Same approach as the IDH and demographic profile panels: the reference is
  the prototype's `pib.html` (same artifact), rebuilt with the shared
  `ProtoPanel/` pieces in the "pib" tone (orange accent `#e5640f`, total
  `#f2761c`, per capita `#1e88c7`) and the real `eco_pib.vw_pib_municipal_pbi`
  data. Cover, sticky filter bar, two big numbers, the yearly line with one
  axis per series, the municipal map and the two sector cards, "Saiba mais" and
  related content. Since the November redesign (PR #412) the filter bar
  carries the panel identity (`PIB_ICON`, `PIB_SHORT_TITLE`) and fills its row,
  and `loading.tsx` renders `PibDashboard` with `loading` (every card in its
  skeleton) inside the same `PibPageFrame` as the page.
- Shared pieces extracted for this panel, so nothing was copied from the
  profile: `ProtoTerritorialFilters` (Ano, Área, Estado, Município; was
  `PerfilFilterBar`), `features/panels/territorialPlace.ts` (was
  `demografia/perfilPlace.ts`) and the `pair` variant of `ProtoStatCards`.
- Data: the map itself comes from the geodata files (`pib.geojson`, `v<ano>`
  per municipality; see "Panel Maps (MapLibre)"), not from the database.
  `loadPibPanel` no longer sums `pib_total` by state (`PibPanelData.estados`
  was removed): no card read it, and every map zoom is a navigation, so it
  cost one database query per gesture. Sector data (VAB and activities) ends
  before the PIB: the last year with VAB comes from the database
  (`loadVabLastYear`, `MAX(ano)` with `vab_servicos`, in
  `PibPanelData.vabLastYear`). A year without VAB nor activities
  (`lacksPibSectorData`) shows the notice with "Ver <último ano>" and
  "Escolher outro ano", which scrolls to the Ano select and rings it (on a
  phone it opens the filter sheet; `usePibYearField`). The sector ⓘ texts are
  the content team's (PR #413) and no longer cite that year.
- **"Veja análise" (03/12/2026):** the panel had none; it now follows the
  data team's template (`pibAnalise.ts`), written for one municipality
  against `eco_pib.vw_pib` (same numbers as the panel's
  `vw_pib_municipal_pbi`, now in `pibView.ts`). Every `$ano` is the year
  filter; the comparison is the previous year (dropped in 2010), and the
  sector paragraph uses the filter year or, without VAB yet (2022–2023), the
  last year with VAB plus "(último ano com VAB)" (`loadPibComposicao`, in
  `PibPanelData.composicao`, run after `loadVabLastYear`). Values read
  "R$ … mil" as in the template. One municipality reads the three
  `atividade_*_vab` columns; larger recortes rank the main activity of each
  municipality by `SUM(vab_setor_maior)`, the order of the activity card.
  Wording changes are logged in `~/oca/vejaanalise_mudancas.md`.
- Deliberate deviations from the prototype:
  - The map is the shared MapLibre `PanelMap` (indicator "pib", municipal
    level, `.qgz` classes as delivered; `PibMapCard`), not the prototype's
    state-only SVG. Title "PIB por município" (`PIB_MAP_TITLE`, content
    team review, PR #413; "total" dropped in the later standardization of
    "PIB total" to "PIB"). Its ⓘ (`PIB_MAP_INFO`, rendered by
    `PibInfoParagraphs` with the term in bold) keeps only the content team's
    PIB definition and the "Obs." verbatim (the map is of the PIB, not of
    the per capita). How the map filters is no longer explained there.
    #413 also built a municipal map on the old canvas stack
    (`ProtoMunicipalMap`, `pibMunicipios`, a `GROUP BY cd_mun` query in
    `loadPibPanel`); the merge kept the MapLibre card and dropped those.
    The previous demo's table and the "highlight an activity on the map"
    list are gone; the activity card shows the three largest, as the
    prototype does.
  - Zooming or clicking the map sets Estado and Município in the filter
    (`usePanelMapFilters`, the bar's own `request`); several states are
    possible through the Estado filter.
  - The map keeps a fixed height (480 px, 400 px below 1000 px), unlike #413,
    whose map followed the sector column. `PanelMap` frames only on `fitTo`
    (a recorte change); a container resize keeps centre and zoom. The column
    height changes with the year (the no-VAB notice) and the municipality
    while the map stays mounted, so a following map would end up cropped or
    loose without a refit.
  - The VAB axis unit follows the data (`pibBarUnit`: trilhões, bilhões,
    milhões, mil) instead of the fixed "R$ bilhões", so a small municipality
    gets a readable axis.
  - VAB card (content team review): subtitle unit with the label abbreviation
    ("R$ milhões (Mi)", `formatPibUnit`), footer "VAB total: R$ 304,20 Mi", and
    the ⓘ text `PIB_CARD_INFO.vab` with "Valor Adicionado Bruto (VAB)" in bold.
  - Line cards (content team review; split in two by PR #443 on 26/11/2026):
    "Dinâmica temporal do PIB" and "Dinâmica temporal do PIB per capita"
    (`PIB_LINE_TITLES`, also the SVG label and the image title), one
    `PibEvolutionCard` per `PibLineKey`. In one chart the PIB (bilhões or
    trilhões) and the per capita (mil) needed two axes, and the difference in
    scale hurt the reading. Each ⓘ (`PIB_LINE_INFO`) is the same as that
    indicator's big number: its own content team definition plus the "Obs."
    (while the line was a single card, the ⓘ had both definitions). Each
    chart has one axis from zero with its unit drawn above it inside the SVG
    ("R$ bilhões", "R$ mil"), so the download keeps it, and plain pt-BR
    ticks in that unit. `point.pib` and `point.perCapita` are in reais;
    `pibLineUnits` divides. The PIB drops to milhões/mil when the series stays
    under R$ 1 bi (small municipalities), as the VAB axis does. Tooltip and
    value labels keep `formatPibReais`. Subtitle: place and year span only
    (`pibLineSubtitle`).
  - Money uses the existing formatter ("R$ 45,00 Mi"); the prototype drops
    decimals in millions. The change pill reads "em relação a 2022" (shared
    `formatYearChange`), not "vs. 2022".
  - No "Atualizado em" on the cards: the database does not say when the PIB
    was loaded (no `updatedAt`).
  - Minas Gerais and Espírito Santo (Área da Sudene, Semiárido) are drawn
    like any other state because the map is municipal; the old "no shape in
    the nine-state map" hint (`describeStatesOffMap`) is gone, and so is the
    helper.
  - "Saiba mais" has no glossary and no "Ler mais" (content team review): the
    summary and the paragraphs are always visible (`alwaysOpen` on
    `ProtoSaibaMais`; the IDH keeps its "Ler mais" with the glossary).
- Image download exists for the line (SVG) and the map (from the
  MapLibre engine, with the active basemap's credit in the source); the sector bars are
  HTML.
- Removed with this rebuild: `PibSectorCharts`, `AtividadeList`,
  `AtividadeHighlightChip`, `PibSaibaMais`, `TrendChart`, `HorizontalBarChart`
  and `trendOption`. Still exported but unused after it:
  `buildHorizontalBarOption`, `withCommonFit` and `TerritorialSelects`.
- The yearly line charts (IDH, PIB) share `useLineYear` and
  `ProtoYearSlider` (`ProtoPanel/ProtoLineYear.tsx`) and the pure
  `stepYear`/`yearIndexAtPointer` (`features/panels/lineInteraction.ts`). The
  tooltip keeps the hovered year, not an index, so a series that changes
  while it is open cannot point outside it; a filtered year missing from the
  series highlights nothing (`selectedIndex` -1) in both charts.
- Card states as in the IDH (`resolvePibCardStates` in `pibCardState.ts`,
  built on the shared `resolveDependentCardStates` and `usePendingFilters`):
  while a filter loads, only the cards whose query depends on the changed
  filter keep their data dimmed (`stale`); the map depends only on Área and
  Ano (`PIB_CARD_DEPENDENCIES` in `pibCardState.ts`), so zooming it does not dim it, and a year
  change leaves the yearly series alone. The selection (map
  outline, chart year, filter bar) follows the requested filters at once.
  Skeletons only after a failed query ("Tentar de novo" and loading beats
  error). The map fullscreen goes in `ProtoCard`'s `overlay` slot.
- Big numbers: `buildPibBigNumbers` (`features/panels/pib/pibBigNumbers.ts`)
  says "Primeiro ano da série" only on the first year; with a zero previous
  year there is no pill. The arrow colour uses the shared `yearChangeTone`
  (was `perfilChangeTone`).
  Each of the two cells has an ⓘ (`ProtoStatCell.info`, `PIB_BIG_NUMBER_INFO`)
  with the indicator's own definition (PIB, or PIB per capita) and the shared
  "Obs.".
- Local setup: the tunnel command is not in any repository; ask the team.
  The Gamma database conventionally sits on local port 5434.

## Aridity Index Panel Demo (`/demo/aridez`)

- Same approach as the IDH, profile and PIB panels: the reference is the
  prototype's `aridez.html` (artifact "Painéis Data Nordeste · Protótipo
  navegável", November 2026), rebuilt with the shared `ProtoPanel/` pieces in
  the "aridez" tone (Meio Ambiente green `#758f21`). Cover, sticky filter bar,
  "Veja mais", two big numbers (ASD in km² and in %), the municipal map, the
  columns by class and the per-municipality 100% bars, "Saiba mais" and
  related content from the Contentful "panels" entry `aridez`.
- Data: `meio_aridez.mv_aridez_sedes`, `fonte = 'BR-DWGD'` (`ARIDEZ_SOURCE`),
  since December 2026. It is the SEDES aridity index (Earth Engine
  FeatureCollections `Estatisticas_IA_atlas_BR_DWGD_{ano}`, Xavier et al. 2022),
  loaded into `meio_aridez.tb_aridez_sedes` and reshaped to the columns of the
  old view (`cd_mun`, `ano_consolidacao`, `dn_uni`, `area_km2_classe`,
  `area_km2_territorio`, `asd_pab` and the territorial ones), so the queries
  did not change. The SEDES year is the END of a 30-year window; the panel's
  `ano_consolidacao` is that year + 1, the same convention as the old view
  (2021 = 1991–2020, 2025 = 1995–2024). Years offered: 1991, 2001, 2011, 2021
  and 2025 (the matview has every year 1991–2025). The extractor, the SQL and
  the comparison with the old data live outside this repo (local folder
  `aridez-sedes`, December 2026). In the SEDES the four classes cover the whole
  municipality: there is no "sem classe" row (`dn_uni` null). Fernando de
  Noronha has no value in the SEDES; the old view did not have it either (0
  rows, checked on gamma 09/12/2026), so the Northeast stays at 1,793
  municipalities.
- Before December 2026 the data was `meio_aridez.vw_aridez` (years 1991, 2001,
  2011 and 2021, "XAVIER et al. (2019)"), the view the Automatic-Reporting
  environment text still reads. Its territorial columns (`sigla_uf`, `uf`,
  `nm_mun`, `ne`, `semi_21`, `caat_24`, `aas_21`) were identical to
  `eco_pib.vw_pib_municipal_pbi` for every municipality (checked on
  23/11/2026), so the panel read them directly. An earlier version joined the
  PIB view for them and made a state filter 3–10× slower on a cold cache.
  `dn_uni` 2/3/4/5 are árido, semiárido, subúmido seco and úmido
  (`ARIDEZ_CLASSES`). ASD (Área Suscetível à Desertificação) is árido +
  semiárido + subúmido seco, index below 0.65 (UNCCD). Percentages use the
  classified area (sum of the four classes) as the base, as the prototype does.
- `dn_uni` 1 is ignored.
- "Veja mais" (`ProtoPanel/ProtoVejaMais.tsx`, text in
  `features/panels/aridez/aridezAnalise.ts`): the prototype's expandable bar on
  top of the panel. The prototype also offers a floating button, switched by its
  black test strip; only the bar was built. The ASD change compares the chosen
  year with 1991 (`ARIDEZ_BASE_YEAR`, the prototype says "1990" with made-up
  values). A red dot marks text that changed while the bar was closed. The
  component takes any `PanelAnalysis`, so the other panels can adopt it. It
  slides open (grid rows, 220 ms) and the text flashes in the accent colour when
  a filter changes it (`animate-proto-flash` in `globals.css`), as in the
  prototype; both respect `prefers-reduced-motion`.
- Deliberate deviations from the prototype:
  - Real values everywhere; the prototype's state and municipal figures were
    illustrative.
  - The municipal list shows every municipality of the selection (about 1,800
    for the whole area), with `content-visibility: auto`. The segment tooltip
    is the prototype's dark `ProtoTooltip`, driven by one delegated
    `pointermove` on the list, not a handler per segment.
  - No "Atualizado em" on the cards (no load date in the database, as in PIB).
  - The class card labels every column in the unit of the largest one
    (`areaUnit`); a class above zero that would round to zero shows
    "< 0,01 Mi" (`formatAreaCompact`; Árido in the Northeast in 2025 has
    1,943 km² and showed "0,00 Mi"). The tooltip keeps its own unit
    ("1,9 mil km²").
- Map card (`AridezMapCard`, "Índice de aridez", same title on the phone and
  on the downloaded poster; it was "Índice de aridez por município" until the
  content team review, PR #430): the shared
  MapLibre `PanelMap` with `indicator="aridez"` and `deepest="municipio"`, as in
  the PIB. Filters go through `usePanelMapFilters(selection, request)`, the same
  `request` as the filter bar (zoom and click set Estado and Município; the
  old click-a-state `onSelectUf` is gone). The main layer is the aridez raster
  of the window of `selection.ano` (PNG year = `ano` − 1); state and municipal
  outlines (the `vector/municipios.geojson` mesh, no values) go on top.
  Subtitle "Índice de
  aridez · área · ano" uses `selection.ano`.
  - Hover shows the municipality, one line per class with the share of its
    classified area in that class ("Percentual de área semiárida: 90,00%", in
    `ARIDEZ_CLASSES` order; a class without area, or one that rounds to
    0,00%, is left out), then "Percentual de área suscetível à desertificação"
    (its % of ASD, `formatSharePercent`, the same number as the municipalities
    card) and its rank in the area, from the `values` prop. With only the area
    of interest it shows the state, its class lines from the summed areas of
    its municipalities in the area (not the mean of the municipal %) and its %
    of ASD (`stateValues`, `aridezStateShares`; `AridezMunicipio.uf` comes from
    `sigla_uf`). The class lines are `aridezTooltipDetails`, passed as
    `tooltipDetails` (content team review, PR #430). The legend below the
    map is the raster palette (`styles.json`) with, per class, the number of
    municipalities that have any area in it, from `classCounts`. A municipality
    with two classes counts in both, so the counts add up to more than the
    municipalities (team request of 12/2026; until then each municipality
    counted only in its predominant class). Counts and chip highlight come from
    the same `aridezClassMembers`, so they always agree. With the SEDES BR-DWGD
    data the smallest class area in a municipality is 0.46 km² (0.024%, any
    year, whole Área da Sudene), so "any area" matches the class lines the
    tooltip shows (it hides only shares that round to 0.00%). All of these come from pure
    functions in `features/panels/aridez/aridezMap.ts` (`aridezMapValues`,
    `aridezClassMembers`, `aridezClassCounts`, `aridezTooltipDetails`),
    memoized on `data.mapa`. The active legend color also masks the PNG
    by exact palette RGB so mixed municipalities show only matching pixels.
    The charts include unclassified area (`dn_uni IS NULL`) in their denominator.
    ASD keeps the classified denominator. The requested editorial credit uses
    Xavier et al. (2019) even though the SEDES layer uses BR-DWGD (2022).
  - `AridezPanelData.mapa` replaces the old `estados`: every municipality of
    the Área and Ano, ignoring Estado and Município (same query as
    `porMunicipio`, reused when no state or municipality is chosen). Reading
    `porMunicipio` would shrink the ranking and the legend counts at each zoom
    and leave the map without values in the "no data" layout. So the map's
    dependencies are `["area","ano"]` (`aridezCardState.ts`): zoom never dims it,
    year or area changes dim it (`stale`, still mounted), and only a failed query
    and its retry show the skeleton (`PanelMapSkeleton`).
  - Needs `vector/municipios.geojson` and `raster/aridez_<ano>_<area>.png` in the
    geodata folder (`/opt/datane/geodata`); without them the map shows the
    "geodados indisponíveis" notice. The raster palette (`styles.json`) and the
    `ARIDEZ_CLASSES` colours of the other cards differ slightly; the values
    2 to 5 match.
  - With the SEDES data the PNGs must come from the SEDES `IA_reclass` too
    (`ColecaoImagens/IA_atlas_BR_DWGD_default_v1`, file year = end of the
    window: 1990, 2000, 2010, 2020, 2024), cut by the same `build.py`
    functions; otherwise the map shows the old raster beside the new numbers.
    `scripts/geodata/build.py` still reads the Drive TIFs (up to 2020), so
    these PNGs are built outside it for now. The SEDES grid starts at
    -48.80/-0.9999 and ends at -34.50 (no Fernando de Noronha), so
    `manifest.aridez.bounds` changes. WARNING: the Earth Engine GeoTIFF marks
    NoData as 0 while the outside is 255; without fixing it, `gdaldem` paints
    the sea with the nearest class colour.
- Texts from the content team review (PR #430):
  - The ⓘ of the map, class and municipalities cards (`AridezIndexInfo`) is
    the shared formatted index
    definition, word for word (`ARIDEZ_INDEX_DEFINITION`: IA, the UNCCD
    classes as a list, ASD, ETP and the "Obs."). The approved wording is kept
    as delivered, including "à regiões" and "sem dados" (the map says "sem
    dado"); it lists "Hiperárido", which the legend does not show (the panel
    uses classes 2 to 5). The shared `ProtoCardInfo` popover got
    a scrollable body capped at the smaller of 60vh and the available height
    on the side chosen by Radix, with 8px of viewport padding.
    On desktop the popover opens on hover and closes when the pointer leaves
    the ⓘ button, so reading it to the end needs a click (which pins it).
  - Subtitles: "<lugar> · <ano> · área por classe de índice de aridez" (class
    card) and "<lugar> · <ano> · percentual da área por classe de índice de
    aridez" (municipalities card; the request wrote "Percentual", lowercase
    here like the other segments after "·").
  - The "Veja análise" footnote says "Texto gerado conforme os filtros
    aplicados"; the demographic profile still says "conforme os filtros:".
- The class columns card stretches to the municipal list beside it
  (`#c-cls .chartbox{flex:1}` in the prototype): the SVG is absolutely
  positioned in a growing box and `useElementWidth` also reports the height.
- Shared pieces extracted for this panel: `ProtoFullscreenButton`
  (`ProtoPanel/ProtoMapControls.tsx`; the map cards use it through
  `PanelMapCardActions`), `buildZeroAxis` (`features/panels/zeroAxis.ts`, was `pib/pibAxis.ts`),
  `describeSelectedTerritory` (`territorialOptions.ts`) and the jsdom fakes
  `stubPanelBrowserApis` (`ProtoPanel/protoBrowserFakes.ts`, was in
  `idhTestFixtures.ts`).
- Headless Chrome screenshots (`--screenshot` with `--virtual-time-budget`)
  often capture the SVG charts empty because `ResizeObserver` has not fired;
  check the layout in a real browser or with Playwright waiting for the chart.

## Illiteracy Panel Demo (`/demo/analfabetismo`)

- Reference: section `#analf` of "Painéis · Protótipo navegável · Data
  Nordeste" (HTML sent by the design team, 30/11/2026). Tone `educacao`
  (`AL_THEME`: `#f99c07` / `#b75006`), icons `book` and `pages`. Texts and
  related content come from the Contentful "panels" entry `analfabetismo`.
- Data: `edu_analfabetismo.vw_analfabetismo`, only in gamma on 30/11/2026. One
  row per municipality × census × sexo × cor ou raça × faixa etária (60 per
  municipality and year); censuses 2000, 2010 and 2022 only
  (`ANALFABETISMO_YEAR_RANGE.available`); 11 UFs (Sudene area). The view also
  has the territorial flags (`ne`, `semi_21`, `caat_24`, `aas_21`, same as the
  PIB view), `porte_municipio` (8 bands) and `media_nacional` (a fraction:
  0.1294 / 0.0962 / 0.07). Rate = `nao_alfabetizadas / total`, as in the
  Automatic-Reporting; in 2000 and 2010 some rows have alfabetizadas + não
  alfabetizadas up to 3 people off `total` (IBGE rounding, no effect on the
  rate). Prototype numbers match the database for Nordeste 2022.
- Cards: big number, rate by municipal size (`ProtoHBarChart`, bar colours =
  map classes, dashed national average), the map (`indicator="valores"`, 4
  classes in multiples of the year's national average, upper limit inclusive:
  `analfabetismoMapClasses`), rate by age × cor ou raça (`ProtoColumnChart`
  with legend), literacy goal (`ProtoGauge`, 100 − rate) and the census series
  (`ProtoColumnChart`, single series; ignores the Ano filter).
- **"Veja análise" (03/12/2026):** the data team's template replaced the
  prototype's `anText` (panorama in "6,1 milhões", municipal size and
  age × cor ou raça). It cites the `alfabetizadas` column, now in
  `AnalfabetismoResumo` (it can differ from `total − nao_alfabetizadas` by up
  to 3 people in 2000/2010, see `TAXA_SQL`), and compares with the previous
  census (2022 → 2010 → 2000, dropped in 2000), whose rate comes from
  `serie[].total`. One municipality reads "de Fortaleza (CE)"; other recortes
  "do recorte selecionado (Nordeste)". Wording changes are logged in
  `~/oca/vejaanalise_mudancas.md`.
- `ProtoColumnChart`, `ProtoHBarChart` and `ProtoGauge` are generic SVG charts
  in `ProtoPanel/` (geometry in `features/panels/columnChart.ts`,
  `hbarChart.ts`, `gaugeArc.ts`), so "Baixar imagem" works on every card.
  Tests draw them in jsdom with `stubChartWidth`. PIB and Perfil still use
  their own bars and columns; moving them is a separate step.

## Literacy Panel Demos (`/demo/alfabetizacao-quilombola`, `/demo/alfabetizacao-indigena`)

- One module serves both populations (`grupo`: `quilombola` or `indigena`).
  `features/panels/alfabetizacao/alfabetizacaoGrupos.ts` holds what differs in
  the data (view, column names, Caatinga column, years, Contentful entry);
  `components/AlfabetizacaoDashboard/alfabetizacaoTexts.ts` holds the copy.
  Both routes render `AlfabetizacaoDemoPage` and `AlfabetizacaoLoading`.
- Data: `edu_alfabetizacao_quilombola.vw_alfabetizacao_quilombola` (Census
  2022 only, no Ano filter) and `edu_alfabetizacao_indigena.vw_alfabetizacao_indigena`
  (2010 and 2022; Caatinga in `caat_25`, the quilombola view uses `caat_24`).
  `cd_mun` and `ano` are text in both views; `alfabetizacaoRows` trims and
  casts them. One row per municipality, year and age band, plus `Total`.
- Rates are computed from the counts (`taxaAlfabetizacao`, one decimal). The
  numbers match the Figma for the Nordeste (indigenous 82,0% in 2022, 75,6% in
  2010, total population 85,8%; checked on 30/11/2026).
- With more than one census (`temSerieHistorica`) the panel shows the Ano
  filter and the series card ("Dinâmica temporal da taxa de alfabetização",
  formerly "Série histórica") next to the comparison card. The series
  ignores the Ano filter (every census of the selection).
- Deliberate deviations from the Figma: the age card shows the bands the
  database has (15–19 and 20–24), while the quilombola Figma splits 15–17/18–19
  and the indigenous one merges 15–24; the map legend uses tenths in the
  bounds.
- **Panel feedback (12/2026):** the quilombola legend reads "> 90%" (the
  preceding class includes 90.00%, overriding the QGIS cut at 89.90%)
  and "Sem dados" (per-panel
  `mapNoDataLabel` → `noDataLabel` of the `valores` style; other maps keep
  "Sem dado"). The big numbers no longer show the source ("Censo"); both
  panels have the "Fonte dos dados" line again, from the "Fontes dos painéis"
  tab (reverses the 30/11/2026 request). "Taxa de alfabetização por estado"
  stays on Nordeste 2022 for quilombolas. The state tooltip follows the
  selected area. The indigenous chart still follows area and year. Columns, state bars and
  age rows show a tooltip with absolute counts (`alfabetizacaoTips.ts`).
  "Saiba mais" is always open in both panels. The indigenous tab of the same
  document got its own PR: "> 90%" (exact there, since 90,00% stays in the
  class below) and "Sem dados" in the legend, "Saiba mais" title with four
  paragraphs, and the feedback wording for every ⓘ except the comparison one.
  The big-number, map, state and age ⓘ copy is now the same for both
  populations except for the group name, but it stays written out per panel
  on purpose: each panel has its own tab
  in the document and the texts have diverged before (#520). A test checks
  that no text mentions the other population.
- The map uses `indicator="valores"` (as in Analfabetismo) with the Figma
  classes in `ALFABETIZACAO_MAP_CLASSES`
  (`features/panels/alfabetizacao/alfabetizacaoMapClasses.ts`).
- The columns (comparison and series), the state bars and the age pyramid are
  still the panel's own markup, not `ProtoColumnChart`/`ProtoHBarChart`;
  moving them is a separate step.
- **"Veja análise" (02/12/2026):** the quilombola panel uses the data team's
  template (`alfabetizacaoQuilombolaAnalise.ts`): quilombolas aged 15+,
  literate and illiterate (counts and shares), literate by sex
  (`alfabetizadosPorSexo`, summed in `loadTotais`) and the general population
  rate. Shares have two decimals, like the view's `porcentagem_*` columns, and
  come from the counts. Beyond one municipality it reads "o recorte
  selecionado (Nordeste) … do recorte". The indigenous panel keeps the
  prototype text (`alfabetizacaoAnalise.ts`) until its template arrives.
  Changes from the template are logged in `~/oca/vejaanalise_mudancas.md`.

## Health Facilities Panel Demo (`/demo/estabelecimentos-de-saude`)

- Reference: section `#saude` of the same prototype HTML. Tone `saude`
  (`SA_THEME`: `#e5333f` / `#bf1621`), icons `health`, `clinic`,
  `shieldCross`, `pulse`, `medKit`. Contentful "panels" entry `estabelecimentos`
  (`/data-panel/estabelecimentos`); the prototype's `estabelecimentos_de_saude`
  does not exist.
- Data: `sau_estabelecimento_de_saude.estabelecimento_saude`, only in gamma on
  30/11/2026. **Its rows are triplicated** (ingestion bug outside this repo):
  the panel keeps one row per municipality, year and `tipo_estab` with
  `MAX(total)` before summing (`SAUDE_VIEW`). The `estabelecimento_saude_geral`
  view does the same but groups by 17 columns; the panel's dedup gives the
  same numbers in all 7 years and is ~2.8× faster (cold Nordeste load ~7 s
  instead of ~9 s). A materialized view by the data team is the real fix.
  Years: 2010 and 2020–2025. Area flags are `ne`, `semi_21`, `caat_25` (not
  `caat_24`), `aas_21`; `nm_mun` already carries the UF ("Fortaleza (CE)").
- Big numbers by `cat_estabelecimento` (`SAUDE_CATEGORIAS`, fixed SQL
  literals): total, `Hospital` (general + specialized + day hospital),
  `Centro de saúde/ Unidade básica`, `Posto de saúde`. Nordeste 2025:
  90.966 / 2.332 / 16.878 / 3.130, as in the prototype. `ProtoStatCards`
  got a `quad` variant (4 columns, 2 on tablet, carousel on phone).
- Map: `indicator="valores"` with the prototype's fixed classes
  (`SAUDE_MAP_CLASSES`); the last one is open ("Mais de 3.000") instead of the
  prototype's "3.001 a 8.000", so a municipality above 8.000 is not "sem dado".
  Counts add up, so there is no `stateValues`: the state hover sums the
  municipalities. Types card: `ProtoHBarChart` with a wider label column
  (`labelWidth`) and "…" for long names (`fitHBarLabel`), full name in the
  tooltip; the list scrolls inside the card.
- **"Veja análise" (03/12/2026):** the prototype had none; the data team sent
  a template written for one municipality (`saudeAnalise.ts`). Each
  `soma($total)` of the template is one `cat_estabelecimento`: total,
  `Hospital`, `Centro de saúde/ Unidade básica` and
  `Clínica/ Centro de especialidade`. The largest category comes from
  `categorias` (all 28 `cat_estabelecimento`, largest first, ties
  alphabetical), so it can differ from the first bar of the types card, which
  groups by `tipo_estab`. The "Em 2010 (início da série)" sentence is dropped
  when the year filter is 2010 or the series has no 2010. Other recortes read
  "no recorte selecionado (Nordeste)", as in the other panels; wording changes
  are logged in `~/oca/vejaanalise_mudancas.md`.
- Shared with the illiteracy panel (and meant for PIB/Aridez later):
  `useTerritorialPanel` (navigation, pending filters, retry, card states,
  reset), `useProtoCardMenuValue` (share link and poster context) and
  `ProtoPanelFooter` (source and catalog button), all in `ProtoPanel/`.

## Homeless Population Panel Demo (`/demo/populacao-em-situacao-de-rua`)

- Reference: section `#rua` of the same prototype HTML (`renderRua`, `RU_*`).
  Tone `perfil` (the Demografia pink; no new tone), icons `users` (title and
  people) and `houseHeart` (Centros POP, the prototype's `IC.ruhouse`).
  Contentful "panels" entry `populacaorua` (`/data-panel/populacaorua`). The
  cover h1 is the prototype's "População em situação de rua no CadÚnico"
  (`ProtoCover` `heading`); breadcrumb and filter bar use the short title.
- Data: `dem_rua.dados_brutos_pop_rua` (6-digit `cd_mun`) joined to
  `dem_rua.auxiliar` (7-digit `cd_mun`, `nm_mun` without UF, area flags `ne`,
  `semi_21`, `caat_24`, `ass_21`). **Not `dem_rua.vw_pop`:** it wraps every
  metric in `COALESCE(..., 0)`, turning "no data" into zero. The panel keeps
  the NULLs (`RUA_VIEW` in `features/panels/rua/ruaPanel.ts`), so a SUM of
  only NULLs stays NULL and the UI shows a gap or "sem dado".
- Years 2022–2026. 2022–2025 are the December snapshot of the CadÚnico;
  **2026 is March/2026 (partial year)**. The year filter labels stay plain
  years; every card's ⓘ text says 2026 is March.
- Coverage gaps (by design, not bugs): Centros POP start in 07/2023 (2022 is
  NULL → big number "—" / "sem dado neste ano"); crianças e adolescentes only
  exist for 2022 and 2025 (gaps in the line chart, isolated points are just a
  marker); PCD and idosos come from BPC records and cover 300–553
  municipalities, so their sums are partial.
- Cards and the filters they depend on (`features/panels/rua/ruaCardState.ts`):
  two big numbers, `pair` variant (pessoas "57,84 mil", Centros POP) — all
  filters; Famílias e pessoas (`ProtoColumnChart`, two series with value
  labels), Crianças/PCDs/idosos (`ProtoLineChart`) and Bolsa Família
  (single-series columns, full width) — Área/Estado/Município, every year;
  map — Área/Ano (all municipalities of the area, like Saúde); income bands
  (`ProtoDonutChart` variant `list`; bands count families and add up to total families) — all
  filters; Top 5 (semantic table, total of the recorte in `tfoot`) —
  Área/Estado/Ano, it ignores Município, so its subtitle drops the
  municipality (`dropSelectedMunicipios`). Zero is data: the CadÚnico records
  0 for a municipality with nobody registered (981 of 1,794 in 2026, e.g.
  Passira-PE), and the cards show 0. Only a recorte with no rows at all
  (`resumo === null`, null sum, like PIB) shows the no-data notice and the map
  alone. Saúde/Analfabetismo treat `<= 0` as empty, which is harmless there
  because a zero practically never happens; here it would hide most
  municipalities.
- Map: `indicator="valores"` with `RUA_MAP_CLASSES` (the prototype's `RU_CL`):
  `0` is a real class (most municipalities), then 1–10, 11–50, 51–100,
  101–500 and an open "Mais de 500". Counts add up, so no `stateValues`.
- Deviations from the prototype: column legends sit above the chart (shared
  `ProtoSeriesLegend`), not below; on phones the Famílias e pessoas labels keep
  "mil" and hide when the column is too narrow, instead of the prototype's
  "em milhares" subtitle; Centros POP without data shows the shared "—" /
  "sem dado neste ano" of `ProtoStatCards`; the map box has a fixed height
  (560 px) rather than stretching to the stacked cards.
- **"Veja análise" (02/12/2026):** the prototype had none; the data team sent
  a template built on `dem_rua.vw_pop` (`ruaAnalise.ts`). The text uses the
  numbers the panel already loads from the raw table, so a sentence without
  data in the year is dropped instead of saying 0 (children only in 2022 and
  2025, Centros POP from 2023, BPC partial). 2026 reads "Em 2026 (dados de
  março)". Beyond one municipality it reads "o recorte selecionado
  (Nordeste)". Changes from the template are logged in
  `~/oca/vejaanalise_mudancas.md`.

## Quilombola Population Panel Demo (`/demo/populacao-quilombola`)

- Reference: section `quilombola` (default panel) of the same prototype HTML.
  Tone `perfil` (the Demografia pink), icon `users`. Contentful "panels" entry
  `demografia_quilombola` (`/data-panel/demografia_quilombola`). **Its
  `macroTheme` was "População quilombola" on 01/12/2026**, not "Demografia":
  with it the cover reads "Painel de População quilombola" and the catalog
  button disappears (no macrotheme route). The fix is in Contentful.
- Data: `dem_demografia_quilombola.vw_demografia_quilombola_faixas_agrupadas`
  (one row per municipality, 2.074 in the Sudene area) and
  `vw_quilombolas_fxetaria` (5-year age groups by `ordem_idade`, 0 = total,
  21 = 100+; no `ano` column, so the panel adds `2022 AS ano`). Only the 2022
  census. Area flags `ne`, `semi_21`, `caat_24`, `aas_21`; `nm_mun` has no UF.
  Nordeste: 906.337 people, matching the prototype in every card.
- **Territory donut:** 17 Nordeste municipalities (11.233 people, e.g.
  Caetité-BA) have quilombola population but zero "em" and "fora do
  território" in the source. As in the prototype, the donut uses em + fora
  (89.395 + 805.709), not the total. Fix belongs to the data team.
- Cards: big number, all municipalities by people (including zero, ignoring the municipality filter), map of the share of the
  population (`QUILOMBOLA_MAP_CLASSES`: exact 0% is "Sem registro", then
  0–5, 5–20, 20–50, >50%), sex, age pyramid (10-year groups, the same
  `FAIXAS_DECENAIS` as Perfil), share ranking (both rankings scroll), territory donut.
  Shares do not add up, so the map gets `stateValues` (sum of quilombola /
  sum of population per UF).
- New shared pieces in `ProtoPanel/`: `ProtoPyramidCard` and `ProtoSexoCard`
  (taken out of Perfil, which now wraps them), `ProtoDonutChart` (one component for every panel donut: variant
  `center` here and in Lixo, `list` in Rua; geometry in `features/panels/donutChart.ts`) and `ProtoValuesMapCard` (map card of the
  `valores` indicator; Saúde and Analfabetismo still have their own copy).
- **"Veja análise" (02/12/2026):** the prototype had none; the data team sent
  a template written for one municipality (`quilombolaAnalise.ts`). With one
  municipality it reads "de Alcântara (MA) … da população total do
  município"; any other recorte reads "do recorte selecionado (Nordeste) …
  do recorte", to avoid guessing the article of each area and state. The
  share comes from the counts (2 decimals), and the location sentence is
  dropped when the source zeroes both "em" and "fora do território". Every
  wording change from the data team's templates is logged for them outside
  the repo (`~/oca/vejaanalise_mudancas.md`), to become a PDF.

## Municipal HDI Panel Demo (`/demo/idhm`)

- Reference: section `idhm` of the same prototype HTML. Tone `idh` (purple),
  icon `idh`. Contentful "panels" entry `idhm` (`/data-panel/idhm`,
  macroTheme "Desenvolvimento Social"); the trail says "IDHM" and the h1 the
  long name (`ProtoCover` `heading`).
- Data: `des_idhm.vw_idhm`, one row per municipality and census (1991, 2000,
  2010), 2.074 municipalities each, all in the Sudene area. The view already
  has `sigla_uf`, `uf` and the area flags; the Sudene flag is `ass_21` there
  (INC-10). Recife 2010 matches the prototype: 0,772 / 0,698 / 0,825 / 0,798,
  Gini 0,68, R$ 1.144,26.
- **Municipality-only panel.** The IDH does not aggregate to areas (PR #403),
  so every number is one municipality's. The Área filter is hidden and the
  area is fixed to the Sudene area (`YearRange.area`). Estado and Município are
  required (`requiredPlaces`): without a municipality the loader picks the
  state capital (Recife by default; the first municipality for MG and ES,
  whose capitals are outside the area). "Limpar filtros" goes back to Recife,
  2010 (`isDefaultIdhmFilters`).
- Cards: six big numbers (`ProtoStatCards` variant `trio`, "/1,00" via the
  cell `unit`), the three-census column chart coloured by band (`ColumnGroup`
  `color`/`hint`), and the municipal map in the five PNUD bands
  (`IDHM_CLASSES`). The map gets an empty `stateValues`: the state hover must
  not show a sum of indices. Zooming the map out does not clear the
  municipality; only picking another one changes the filter.
- Two decimals on screen (big numbers, column labels, tooltips), as in the
  prototype (review of PR #458); the Atlas publishes three. Only the display
  rounds: the band colour comes from the raw value, so Recife's Educação
  shows "0,70" while staying in the "Médio" band (0,698).
- No "Fonte dos dados" line above the catalog button (team decision of
  30/11/2026 for the new panels; `ProtoPanelFooter` without `source`). The
  source survives only in the downloaded images (`IDHM_CARD_SOURCE`), which
  name the Atlas do Desenvolvimento Humano (PNUD, Ipea, FJP), not only the
  IBGE as in the prototype.
- In 2010 no municipality of the area reaches "Muito alto" (max 0,788), so
  that legend chip shows 0.

## Immunization Panel Demo (`/demo/imunizacao`)

- Replaces the Power BI `imunizacao` panel (Contentful entry `imunizacao`,
  "Painel de Saúde"). Code: `features/panels/imunizacao/` (data, "Veja mais",
  card states, map classes) and `components/ImunizacaoDashboard/` (copy in
  `imunizacaoTexts.ts`). Same `saude` tone as the Health Facilities panel;
  new `hospital` icon in `ProtoPanel`.
- Data: `sau_imunizacao.vw_imunizacao_anual`, one row per municipality, year
  and vaccine. `cd_mun` is an integer (7-digit IBGE code); `categoria` is the
  age target group of the Figma columns ("Ao nascer", "Menores de 1 ano de
  idade", "1 ano de idade", "Multifaixa etária"); Caatinga in `caat_24`.
  `IMUNIZACAO_ROWS` (`imunizacaoRows.ts`) renames the columns. Checked on
  gamma on 01/12/2026.
- Years 2023–2025, the same as the Power BI. 2026 stays out: it is the current
  year and incoherent in the source (partial doses, coverages above the
  closed years; INC-5 of the chatbot's database notes). 2023 has no Influenza
  (the whole "Multifaixa etária" group) and no Hepatitis B ≤ 1/≤ 2 days, so
  its totals are not comparable (9.5 mi doses against 16.6 mi in 2025); the
  panel shows `ImunizacaoAnoAviso` (a `ProtoInlineNotice` above the cards)
  for the years listed in `vacinasAusentesNoAno`. 2024 and 2025 have 19
  vaccines each; only the oral polio booster (2024) becomes the VIP booster
  (2025).
- Compared with the Power BI on 01/12/2026 (its own query responses against
  `loadImunizacaoPanel`): 3 years × 4 areas, every state, sample
  municipalities and the whole map matched value for value. The Power BI
  shows 2023 with the same missing vaccines.
- Doses and target population in the big numbers and columns are sums over
  every vaccine (as in the Power BI); the ⓘ texts say they are not people.
  Coverage is always aggregate: summed doses ÷ summed target, never the mean
  of municipal coverages. Nordeste 2025: 16,569,868 doses, target 24,157,178.
- Vaccine card: `ProtoHBarChart` with the new opt-in props `note` ("(Meta:
  95%)", moved to the tooltip on narrow charts), `valueRoom` and
  `HBarRow.shortLabel` for phones (still trimmed by `fitHBarLabel`). Label and
  value widths were measured in the browser so the downloaded image does not
  cut the longest name or "115,18% (Meta: 95%)". Its values now carry a white halo and the
  reference line is drawn behind the bars (all hbar panels). `meta_cobertura`
  is null for Hepatitis B ≤ 1/≤ 2 days, which show no note. Since the panel
  feedback (12/2026) the card passes no `reference`: the 100% line confused
  readers. It passes `scaleFloor={100}` instead (opt-in prop of
  `ProtoHBarChart`), so the scale still reaches 100% and a selection where
  every vaccine is below it does not show a full-width bar.
- Map: `indicator="valores"` with `IMUNIZACAO_MAP_CLASSES`, in its own card
  (not `ProtoValuesMapCard`, which has no custom poster subtitle). No note
  under the legend: the ⓘ already explains coverages above 100%. Poster title "Mapa da cobertura vacinal" via the new
  optional `article` of `buildMapPoster` (also used by Alfabetização); coverage reaches
  1,400% in some municipalities, so the last class has a large finite upper
  bound. Labels close the Figma gaps ("Até 50%", "50,1% a 70%", …, "> 110%").
  Vaccine names are shown as the database spells them ("1° Dose").
- **Panel feedback (12/2026):** legend "> 110%" (was "Mais de 110%"; same
  bounds) and no note under it; "Doses aplicadas", "Meta e doses aplicadas
  por público-alvo" and "Cobertura vacinal por tipo de vacina" as titles; the
  target-group ⓘ in two paragraphs with bold terms (`ProtoInfoText`); the
  vaccine card without the 100% line, and its ⓘ without the sentence about
  it; "Saiba mais" title, five-paragraph text and always open. The "Fonte
  dos dados" line is back above the catalog button (`ProtoPanelFooter`, text
  from the "Fontes dos painéis" tab), reversing the 30/11/2026 decision for
  this panel. The mil/Mi/Bi/Tri item needed no change here: it came with
  #524.

## Cisternas Panel Demo (`/demo/cisternas`)

- Reference: Figma "Data Nordeste 2.0" → page "Novos painéis" → section
  "Cisternas" (desktop and mobile frames). Same row layout as Saúde (A: four
  big numbers, B: evolution, C: map beside the uses donut and the stacked
  municipal bars, `ProtoStackedHBarChart`). Tone `hidrica`, icon `water`,
  macrotheme "Segurança Hídrica" (`CISTERNAS_MACROTHEME`, used when Contentful
  does not answer). Texts come from the Contentful "panels" entry `cisternas`
  (`loadDemoPanelContent`); without it the page keeps the defaults and only
  the related section disappears.
- Data: `hidr_cisternas.view_cisternas_todos_anos` (checked in gamma on
  01/12/2026). One row per municipality and year: 2.074 SUDENE municipalities,
  years 2010 and 2020–2026. Area flags (`ne`, `semi_21`, `caat_24`, `aas_21`)
  and `sigla_uf` are in the view itself, so the panel does no join
  (`CISTERNAS_VIEW`).
- Schema `hidr_cisternas` (gamma, 01/12/2026): besides `view_cisternas_todos_anos`
  it has one view per year (`view_cisternas_2010` … `_2025`, no 2026),
  `view_cisternas_todos_anos_old`, `auditoria_cisternas_totais` and the load
  tables (`carga_*`, `raw_*`). Only `view_cisternas_todos_anos` has every year
  and the area flags. The demo is published only on gamma.
- Values are a cumulative stock up to the selected year, not a yearly flow.
  `tot_cisternas = i_agua_total + ii_agua + escolares`, so the three uses add
  up to the total.
- Nordeste 2026 reference totals: 1.278.849 cisternas in total, 1.108.343 for
  `i_agua_total`, 162.612 for `ii_agua` and 7.894 for `escolares`.
- Map: ignores Estado and Município, like PIB, so the legend does not change
  with each filter. It uses the standard and satellite basemaps with the same
  controls as Saúde. Ranking, evolution and uses follow the full filter.
- "Veja análise" text comes from the navigable prototype (`ciText()`), built by
  `features/panels/cisternas/cisternasAnalise.ts` from the filters: "Panorama"
  (largest use share of the total) and "Evolução" (first year, 2020 when it
  is in the series, and the selected year). Null without cisterna in the
  territory.
- Source: SESAN, shown above the catalog button and credited in downloads.
- The panel exposes 2010 and 2020–2025. A URL requesting 2026 falls back to 2025.
  The evolution series ends at the selected year.
- Zero is a real value, not missing data: the view has one row per
  municipality and year, and SESAN reports 0 explicitly (Fortaleza: rows
  "validado" with 0 from 2023 to 2026). The programme serves only rural
  families and schools, so capitals stay at 0. The empty notice says
  "nenhuma cisterna entregue", not "não há dados".
- Partial year: the load is monthly. `mesReferencia` is
  `MAX(ref_total_fonte)` of the selected year, read from
  `final_tecnologias_sociais_de_acesso_a_agua` (the view does not expose it).
  On 01/12/2026, 2010–2025 end in December and 2026 in April; a notice above
  the cards says the year goes "até abril". The Power BI shows 2026 in the
  cards but drops it from the evolution chart.

## Household Waste Panel Demo (`/demo/destino-do-lixo`)

- Replaces the Power BI `lixo` panel ("Domicílios por destino do lixo",
  Contentful entry `lixo`, post `/data-panel/lixo`, "Painel de
  Infraestrutura e Saneamento"). Code: `features/panels/lixo/` (data, "Veja
  análise", card states, map classes) and `components/LixoDashboard/` (copy in
  `lixoTexts.ts`, colours in `lixoTheme.ts`). New tone `infra` (Figma navy:
  `#0625AC` icon box, `#001A72` icon on the `#E5EEFF` chip) and icon `wrench`.
- Data: `infra_destino_lixo.destinacao_lixo_geral_view`, one row per
  municipality and census (2010 and 2022, 2.074 municipalities of the Sudene
  area in each). `cd_mun` is bigint; Caatinga in `caat_25`; `nm_mun` has no
  UF. `total` equals the sum of the six destinations in every row (checked on
  gamma on 01/12/2026). `LIXO_DESTINOS` (`lixoRows.ts`) lists them in the Figma
  order with their view column.
- Two indicators, as in the Power BI: the first big number is only
  "coletado no domicílio por serviço de limpeza" ÷ total (74,6% for the
  Nordeste in 2022); the series, the map and the "Veja análise" use "com
  coleta" = coletado + caçamba (83,3%; `domiciliosComColeta`). The ⓘ texts say
  which is which.
- Cards: two big numbers (coletado, jogado em terreno baldio), the census
  series (`ProtoColumnChart`, axis fixed at 100%, ignores the Ano filter), the
  destinations donut, the map (`ProtoValuesMapCard`, `LIXO_MAP_CLASSES`: exact
  0%, then 0–25, 25–50, 50–75, over 75%, labels closed at tenths) and every
  municipality of the selection as 100% bars, largest number of households
  first (the Power BI orders by households with collection and stops at 1.000
  rows).
- New shared pieces: `ProtoDonutChart` (variant `center`) got `legend="table"` (label and % right
  aligned, beside the donut from 520 px of chart width and below it on
  phones, no % on the arcs; geometry in `buildDonutTableLayout` and
  `wrapLegendLabel`); `ProtoStackedBarList` (generic 100% bars with axis,
  legend and delegated tooltip; `features/panels/stackedShares.ts`). The
  Aridez municipal list still has its own copy, and on phones its rows
  overlap (the `li` shrinks to 26 px in the scrolling flex column); the new
  list fixes it with `shrink-0`.
- Compared with the Power BI on 01/12/2026 (its own query responses against
  `loadLixoPanel`): 2 censuses × 4 areas, the 11 states, 8 municipalities in
  both years, the municipal list and the whole map (Nordeste and Sudene):
  94.348 values, no difference.
- The "Saiba mais" is the Contentful description, copied into
  `lixoTexts.ts` with two missing spaces ("informações,as", "anose") and a
  comma before the verb ("descartados, influencia") fixed. It is shown in full.
- IBGE is credited above the catalog button.

## Infant Mortality Panel Demo (`/demo/mortalidade-infantil`)

- Reference: Figma "Mortalidade infantil · desktop" and "· mobile" (team copy
  of "Data Nordeste 2.0"; the MCP needs a file the account's plan owns) and
  section `#mortalidade` of the prototype HTML. Tone `saude`, icon `health`.
  Contentful "panels" entry `mortalidade` (`/data-panel/mortalidade`).
- Data: `sau_mortalidade.vw_mortalidade` (DATASUS), checked in gamma on
  30/11/2026: one row per municipality and year (2010, 2020–2025), with
  `nascidos` and `obitos_infantis`; 2.074 municipalities (11 UFs, Sudene area).
  - **The view has a "Brasil" row** (`cd_mun = 0`, null area flags) in every
    year; `MORTALIDADE_VIEW` drops it explicitly (INC-1 in
    `chatbot/docs/inconsistencias-do-banco.md`).
  - The Sudene flag here is **`ass_21`**, not `aas_21` as in the other views.
    `nm_mun` has no UF; the view appends it ("Parari (PB)").
  - A municipality with no record comes with `nascidos = 0`: no rate (null),
    shown as "sem dado" on the map.
- Rate = `obitos × 1000 / nascidos` from the **summed counts** of the
  selection (`taxaMortalidadeInfantil`), never the mean of municipal rates.
  Nordeste 2025: 679.235 births, 8.907 deaths, 13,11, as in the Figma. The
  map's state hover gets `stateValues` from summed counts
  (`mortalidadeTaxaPorEstado`): without it, the shared map would add up the
  municipal rates.
- Cards: three big numbers (`ProtoStatCards` variant `trio`), the yearly rate
  series (ignores Ano), the map, deaths by state and the 5 municipalities with
  the highest rate. The rankings ignore the Município filter; the map ignores
  Estado and Município, as in PIB. Rate ties sort by name (Parari before São
  Félix do Piauí, both 111,11 in 2025), so the order does not depend on
  Postgres.
- Map classes (`MORTALIDADE_MAP_CLASSES`): < 20 Baixa, 20 to < 50 Média,
  ≥ 50 Alta deaths per 1.000 births, with the ranges in the legend chips as in
  the IDH (content review, 11/12/2026). They follow the map ⓘ text, so legend,
  ⓘ and colors agree. History: the Power BI paints < 19 / 19–50 (50 included)
  / > 50 while labelling "0 a 19", "20 a 49", "> 49" (checked 02/12/2026); on
  03/12/2026 the team followed the Drive QGIS (Alto above 49), replaced on
  11/12 because it put 49–50 in Alta against the ⓘ.
- Power BI parity (02/12/2026, every year × the 4 areas, each state in 2010,
  2022 and 2025, 7 municipalities): big numbers, series, deaths by state,
  ranking (order and ties) and every map value match. Two deliberate
  differences: with a Município selected, the Power BI ranking shows only
  that municipality, the native one keeps the state's top 5; a state outside
  the area (only reachable by editing the URL) empties the Power BI, while
  the native panel drops it and shows the whole area.
- Charts keep the standard `ProtoPanel` drawing (review of #464: where the
  Figma and the panel standard differ, the standard wins). The only extras
  are legibility options for many columns on a phone: `look` on
  `ProtoColumnChart` (`hideValueAxis`, value/group font sizes, and
  `look.narrow` below `COLUMN_NARROW_WIDTH`, 560 px) and `wrapLabels` on
  `ProtoHBarChart` (municipality names in two lines instead of cut before
  the UF). Values: `mortalidadeChartLooks.ts`. Without them, the charts draw
  as before. The map card is the shared `ProtoValuesMapCard` with
  `PROTO_MAP_FILL_CLASS`, as in the Lixo panel.
- "Veja mais" (`buildMortalidadeAnalise`): panorama of the selection with the
  first year of the series, the state with most deaths and every municipality
  tied at the top rate.
- Deliberate deviations from the Figma, all in shared components: the opening
  text comes from Contentful (longer than the Figma's); the floating button
  reads "Veja análise"; the map keeps the OSM basemap, municipal borders and
  counts in the legend; cards keep 20 px side padding (Figma 16 px); the
  big-number icon box is 28 px (Figma 40 px). Two-line names break a bit
  earlier than the Figma (character-width estimate, as `fitHBarLabel`).

## Sewage Panel Demo (`/demo/esgotamento-sanitario`)

- Replaces the Power BI `saneamento` panel ("Domicílios por tipo de
  esgotamento sanitário", Contentful entry `saneamento`, sewage only).
  Figma: "Data Nordeste 2.0 (Copy)", page "Novos painéis" (desktop
  `19412:161277`, mobile `19412:161403`). Design and decisions:
  `docs/superpowers/specs/2026-12-01-painel-esgotamento-design.md`. Code:
  `features/panels/esgotamento/` and `components/EsgotamentoDashboard/`. It
  reuses the waste panel's tone `infra`, icon `wrench` and donut
  `legend="table"`.
- Data: `infra_esgotamento_sanitario.esgotamento_sanitario_geral`, one row per
  municipality and census (2000, 2010, 2022; 1.794 Nordeste municipalities in
  2022). The seven category columns add up to `total` in every row. Area flags
  are `ne`, `semi_21`, `caat_24` (not `caat_25` as in the waste view), `aas_21`;
  `nm_mun` has no UF, so `ESGOTAMENTO_VIEW` builds "Nome (UF)". Percentages
  are always the sum of the category over the sum of `total` (`sharePct`),
  never an average of municipal shares. Nordeste 2022: 18.794.816
  households, 40,2% sewer network, 1,5% without bathroom; the Figma's "1,8%"
  for "Rio, lago…" is really 1,7%.
- **2000:** the base has zero in fossa rudimentar, vala and rio/lago and puts
  38,9% in "Outra forma". Whether that is the 2000 census or the ingestion is
  unconfirmed (outside this repo). The year stays in the filter (decision of
  01/12/2026); the donut drops zero categories (`esgotamentoSlices`) and the
  card shows a note below it in 2000 (outside the downloaded image).
- Cards: two big numbers (`pair`); the census series (`ProtoColumnChart`,
  axis floor 50%, ignores Ano); the donut (center "18,8 Mi" with one decimal,
  as in the waste panel); the map (`ProtoValuesMapCard`, `stateValues` per
  UF, classes exact 0% / 0–25 / 25–50 / 50–75 / over 75%, ignores Estado and
  Município); the municipal ranking by share of households without bathroom
  (follows Área, Estado and Ano, ignores Município; subtitle via
  `dropSelectedMunicipios`). The ranking renders more rows as the user scrolls.
- "Veja análise" is on with no text yet (decision of 01/12/2026):
  `ProtoVejaMais` got an optional `emptyText` ("A análise deste painel ainda
  está em preparação."); other panels keep the default message.
- The "Fonte dos dados" line stays above the catalog button, as in this
  panel's Figma (developer decision of 01/12/2026). INTENTIONAL: this differed
  from the team decision of 30/11/2026 for the new panels; the panel feedback
  (12/2026) brought the line back to literacy, infant mortality and
  immunization from the "Fontes dos painéis" tab, so revisit the panels still
  without it.

## Export Panel Demo (`/demo/exportacao`)

- Replaces the Power BI `exportacao` panel (Contentful entry `exportacao`,
  "Painel de Economia e Renda"). Figma CSS dump outside the repo
  (`~/datanordeste/figma/exportacao.css`). Code: `features/panels/exportacao/`
  and `components/ExportacaoDashboard/`. Tone `pib`, icon `usd`.
- Three tabs above the filter bar (Geral, Produto, Mercado; the Power BI's
  three pages), like the IDH: `ProtoViewBar` is the IDH tab bar made generic.
  Switching tabs only uses `replaceState`; one load brings all three tabs.
  Filters: Ano, **Mês** (single choice, default the latest month with data,
  as in the Power BI), Área, Estado, Município and, on Produto and Mercado
  only, **Seção** (SH section, Roman code in the URL: `?secao=V`). The Geral
  tab ignores the section, as in the Power BI. `ProtoTerritorialFilters` got
  `extraFields` (`leading`, `afterYear`) and `summaryTitle`.
- Data: `relatorios_auto.mv_comex_municipal_mensal` (1,7 M rows, 482 MB,
  the matview the Automatic-Reporting service uses), joined to
  `eco_comercio_exterior` (`areadeinteresse`, `municipios`, `estados`,
  `paises` for the ISO code of the world map, `sh4` for the section list).
  Filter by month through the expression index `idx_mv_comex_ano_mes`; the
  SQL text must match the index (`DO NOT CHANGE` in `exportacaoRows.ts`).
  Years: 2010 and 2020 onward (2011–2019 do not exist at the source, as in
  the Power BI). Months come from the database (`loadExportacaoPeriodos`).
- **Slow cold reads (02/12/2026):** each month's rows are spread over the
  whole matview (blocks 0 to 58.745; it is not ordered by date) and gamma's
  disk does ~7 ms per random read. One month reads ~600 blocks cold (a few
  seconds); the "same month in every year" queries (annual series, market
  share) read ~5.000 and took 23 s, past the 15 s `statement_timeout`. Those
  two queries are wrapped by `semDerrubarOPainel`: on failure only their
  cards show "Tentar de novo" (`withMissingExportacaoCards`) and the log has
  `exportacao_card_query_failed`. The real fix is outside this repo: order the
  matview by `co_ano, co_mes` (or `CLUSTER` it on `idx_mv_comex_ano_mes`
  after each refresh).
- Cards. Geral: two big numbers (FOB "considerando o domicílio fiscal da
  empresa" and kg), the world map (`public/maps/mundo-50m.json`, Natural
  Earth 50m via world-atlas, ISC, built by `scripts/build_world_mesh.py`; no
  Antarctica; see the world map note below), the selected month in
  each year (labels in the scale of the largest column plus a note), states
  (ignores Município) and top 6 sections by FOB and by kg. Produto: big
  numbers with the section, the months of the year (line with area), average
  value US$/kg per SH4 product (sum of FOB ÷ sum of kg, log scale: gold is
  ~40× the second), top 9 products by FOB and kg. Mercado: municipal map
  (`ProtoValuesMapCard`, whole Sudene area, follows Ano, Mês and Seção), market
  share of each state per year (`ProtoStackedHBarChart` with `normalize`;
  scrolls sideways on phones, as in the Figma) and top 10 destinations.
- World map: two forms in a switch over the map (06/12/2026, after the team
  compared three). "Mapa" was a flat lon/lat ECharts map until the panel
  feedback of 12/2026 asked for the Padrão/Satélite basemaps of the other
  panels: it is now MapLibre (`WorldBasemapMap`, `src/lib/worldMapEngine.ts`,
  `src/lib/worldMap/worldMapStyle.ts`), Web Mercator, reusing the panel
  basemaps, `BasemapSwitch`, controls, Portuguese locale and gestures; the
  basemap lives in the card (shared with fullscreen) and the downloaded image
  credits it. "Globo" stays without a basemap: MapLibre 4.2 has no globe
  projection (it arrived in v5). "Globo" is an orthographic
  globe drawn on canvas with `d3-geo` (`WorldGlobeCanvas`,
  `worldProjection.ts`): drag turns it both ways with the mouse; on touch only
  sideways, the vertical belongs to the page. An Equal Earth flat map in d3
  was dropped. d3 crashes on rings with fewer than 4 points: the
  mesh had one in North Korea ("408"), removed, and a test guards the file.
- World mesh scale (06/12/2026): the 110m mesh (~10k points, 48 KB gzip)
  looked jagged at the 8x zoom, each border a few long straight lines. The 50m
  (~94k points, ~390 KB gzip) fixes it and gives shape to 61 small countries
  (Singapore, Malta, Bahrain…); drag stayed at ~18 ms/frame on desktop. The
  script unwraps rings that cross the antimeridian past 180° (Russia, Fiji):
  the old ECharts flat lon/lat plane would streak them across the map.
  Russia and Fiji are shifted past 180° for that flat drawing; d3 works on the
  sphere and MapLibre wraps past 180°, so both accept either form.
- Map legends (panel feedback, 12/2026): both maps use
  `EXPORTACAO_MAP_CLASSES`, with "$" on every value ("≤ $ 10 mil" … "> $ 1
  Bi"); the grey of the world map reads "Sem registro". The weight big number
  and product card are titled "Peso líquido das exportações (Kg)".
- Shared pieces: `ProtoHBarChart` `scale="log"` and a `valueRoom` object
  `{ wide, narrow }` (a plain number still applies only on wide charts);
  `ProtoStackedHBarChart` `normalize` and `segmentLabel`; `ProtoLineChart`
  `area` and `formatPointLabel`; `useCanvasChart` next to `useSvgChart`;
  `MultiSelectCombobox` `emptyLabel` ("Todas" for Seção);
  `useProtoCardMenuValue` `search`/`extraChips` for the Mês and Seção chips.
- Deliberate differences from the Figma: the Mercado map is titled "Origem
  das exportações…" (it shows exporting municipalities; the Figma says
  "Destino"); no "Fonte dos dados" line above the catalog button (team rule);
  "Veja análise" added, as in the other native panels.
- Compared with the Power BI on 02/12/2026: totals, average value and market
  share match for 2010–2025. 2026 differs: the database stops at August and
  its August is an older SECEX revision (FOB Nordeste 3.010.264.161 vs
  2.938.269.285 in the Power BI, which has data up to October). That is the
  data load, not the panel.

## Trade Balance Panel Demo (`/demo/exportacao-importacao`)

- "Exportação vs. Importação": section `balanca` of the navigable prototype
  ("Painéis · Protótipo navegável · Data Nordeste", 09/11/2026). Code:
  `features/panels/balanca/` and `components/BalancaDashboard/`. Tone `pib`,
  icon `usd`. No Power BI panel to replace.
- Data: the same matview as the export panel
  (`relatorios_auto.mv_comex_municipal_mensal`, which already has
  `tipo_operacao = 'Importação'` rows), one row per group with
  `SUM(fob) FILTER (WHERE tipo = …)`. `COMEX_MATVIEW` and `COMEX_ANO_MES` are
  exported from `exportacaoRows.ts` so the index expression lives in one
  place. Year and month options come from `loadExportacaoPeriodos` (both
  operations share the load). Checked on gamma 04/12/2026: Nordeste annual
  totals match the prototype (2010: 14,41 / 17,60 bi; 2025: 24,78 / 27,28 bi).
- Filters: Ano, Mês, Área, Estado, Município (`BalancaFilters` = export
  filters without Seção and tabs; parse/URL reuse the export functions).
  `ProtoMesField` is the shared Mês field (month helpers in
  `features/panels/periodoMensal.ts`).
- Cards: saldo and corrente comercial of the month (big numbers), municipal
  map of corrente (exp + imp, whole Sudene area, export map classes), and in
  pairs saldo and corrente by month (selected year) and by year (all years,
  the last one "até <mês>"). Charts use `ProtoStackedColumnChart`
  (`stackedColumnChart.ts`): negative bars below zero, stacked series.
- The annual series scans the whole matview; cold it can pass gamma's 15 s
  `statement_timeout`, so it goes through `loadOptionalCard` (shared with the
  export panel): only the annual cards show "Tentar de novo".
- Contentful: the "panels" entry and the post both use
  `importacao_exportacao` (import first, the reverse of the panel title).
  `BALANCA_PANEL_ID` and the `EXPERIMENTAL_PANELS` link must match it; with
  the reverse order the /demo card silently disappeared and the page fell
  back to the prototype texts.
- "Veja análise": the data team's template (`impexp_completa`, 04/12/2026)
  in `balancaAnalise.ts`: exports, imports and saldo of the **selected year**
  (the template sums `co_ano`; the Mês filter does not change it), the
  current year as "Em 2026 (até agosto)", "o recorte selecionado (X)" outside
  a single municipality, and "um déficit"/"um superávit" after the saldo.
  Differences recorded in `~/oca/vejaanalise_mudancas.md` (item 18).
- "i" texts: section "17) Exportação vs. Importação" of the "Texto base (i)
  painéis 2.0" Google Doc (version of 04/12/2026), in `BALANCA_INFO`.

## Import Panel Demo (`/demo/importacao`)

- "Importação": section `importacao` of the navigable prototype (two pages).
  Code: `features/panels/importacao/` and `components/ImportacaoDashboard/`.
  Tone `pib`, icon `usd`.
- Two tabs, Geral and "Por produto", with the export filters (Ano, Mês,
  Área, Estado, Município and, on "Por produto" only, Seção).
  `ImportacaoFilters` is `ExportacaoFilters` with only those two tabs
  (`?visao=mercado` falls back to Geral), so URL, filter bar
  (`ExportacaoFilterBar` with `title`) and dashboard state
  (`useComexDashboard`, the generic core of `useExportacaoDashboard`) are
  shared.
- Data: the export matview with `tipo_operacao = 'Importação'`
  (`comexRows`/`comexMunicipios`/`comexPeriodosSql` in `exportacaoRows.ts`,
  parametrized by operation). The queries both panels use live in
  `exportacao/comexQueries.ts` and take the operation's subquery (`rows`).
  `pais` is the country of origin. The month list comes from
  `loadImportacaoPeriodos` (import rows only).
- Cards. Geral: FOB ("considerando o domicílio fiscal da empresa") and kg,
  the selected month in each year (columns labelled "$2,76 Bi" in the scale
  of the largest year, no scale note), the municipal map (whole Sudene area,
  follows Ano and Mês only), and next to it **all** origin countries and
  **all** sections by FOB in scrolling lists (`ExportacaoRankingCard`
  `scroll`). Por produto: FOB and kg with the section, average value US$/kg
  per month (sum of FOB ÷ sum of kg; months without weight left out), and in
  `IMPORTACAO_LIMITES`: average value per product, products by FOB and by kg
  (top 50 each, scrolling, `scrollMaxHeight` 450 px so each list ends with
  the card next to it) and the top 13 importing municipalities (no scroll,
  13 distinct colours; new query, names from `carac_mun.novos_nomes`). All
  ~790 products doubled the tab's HTML (400 → 738 KB, one SVG bar each);
  50 keep it at ~420 KB. Product names get a capital first letter.
- Map: the matview only has rows for municipalities that imported in the
  month, so the others showed "Sem dado" (1.514 in the Nordeste, 11/2026).
  `loadMunicipiosDaSudene` lists the area
  (`eco_comercio_exterior.areadeinteresse`) and `comZeros` fills the missing ones with $0, so they
  fall in the first class. It goes through `semDerrubarOPainel`: if it fails,
  the map shows the matview rows only and the log has
  `importacao_card_query_failed` with `card: "mapaZeros"`. Classes
  (`importacaoMapClasses.ts`): the export colours and limits with the review's
  labels ("≤ $ 10 mil" … "> $ 1 Bi"); the last class is open (top
  `MAX_SAFE_INTEGER`). A municipality with $0 still shows its rank
  ("281º de 1.794"); "sem importação no mês" needs a `PanelMap` prop and is
  pending.
- Contentful: entry id `importacao` and link `/data-panel/importacao` (the
  prototype's) are not confirmed; without the entry the page uses the
  prototype texts and shows no related panels.
- "Veja análise": data team template (item 19,
  `eco_importacao.vw_importacao_completa`) in `importacaoAnalise.ts`, from the
  panel data (no extra query): value imported, top origin country and top
  section. Follows the **selected month** like the export text (the template
  sums `co_ano`), and "do recorte selecionado (X)" outside a single
  municipality. Differences recorded in `~/oca/vejaanalise_mudancas.md`.
- "i" texts: section "19 - Importação" of the panel review Doc (December
  2026), in `IMPORTACAO_INFO` (`importacaoInfo.tsx`, JSX: bold, "Free on
  Board" in italics); the older "Texto base (i) painéis 2.0" no longer
  applies. Card titles follow the review ("Dinâmica temporal…", "Peso líquido
  das importações (kg)", "Peso do produto (kg)", with the `weight` icon).
- "Saiba mais" always open (`alwaysOpen`) with the review's text, and the
  footer shows "Fonte dos dados: Secretaria de Comércio Exterior (SECEX)."
  (`ProtoPanelFooter` `source`) above the catalog button.
- Shared pieces from the review: `ExportacaoRankingCard` `info` is a
  `ReactNode` and takes an optional `scrollMaxHeight` (px; default the 300 px
  of the class, so the export panel is unchanged); `ProtoIcon` `weight` (the
  Lucide scale); the `ProtoTooltip` value is `whitespace-nowrap`, so
  "$362,69 Mi" no longer breaks before the unit (every panel's tooltip); and
  `recorteToTerritorial` always sends `uf`/`mun` (see Panel Maps).

## CAGED Panel Demo (`/demo/caged`)

- Replaces the Power BI `caged` panel (Contentful entry `caged`, "Painel de
  Economia e Renda"). Reference: the navigable prototype (`renderCg`,
  `cgContent`, `CG_*`). Code: `features/panels/caged/` and
  `components/CagedDashboard/`, in the Exportação mold. Tone `pib`, icon
  `usd`. Source: Ministério do Trabalho e Emprego (MTE), Novo CAGED.
- Three tabs (Visão Geral, Setor, Demografia; `?visao=`). Setor and
  Demografia follow the Figma (file `ayYSD6xaYqaIzbuxmqFS8P`, node
  `19432:217624`), built on 05/12/2026. One load per filter brings every tab
  (the three tabs query in parallel); switching tabs is local state
  (`replaceState`). A selection without movement shows the same "não há
  movimentação" notice on any tab. Filters: Ano,
  **Mês** (`ProtoMesField`, shared with Exportação), Área, Estado, Município.
  Month logic lives in `features/panels/periodoMensal.ts` (`PeriodosMensais`,
  `pickMes`, `describeMeses`…), extracted from Exportação.
- Panel feedback of 12/2026 (CAGED): the filter bar shows the short name
  "CAGED" (`CAGED_SHORT_TITLE`; the cover keeps the full title); the
  "Fonte dos dados" line is back above the catalog button
  (`ProtoPanelFooter`); "Saiba mais" has the short title, the five-paragraph
  text and is always open; chart ⓘ texts come word for word from the
  document (`CAGED_CHART_TEXTS`, the two with the saldo bullet list in
  `cagedInfo.tsx`); "Evolução mensal" cards are now "Dinâmica mensal". The
  admissions/separations tooltips (line and sector columns) title the month
  or sector and name the series on the row ("Jul" / "Admissões 100"), with
  the minus sign on separations: opt-in `tooltipRowBySeries` on
  `ProtoLineChart` and `ProtoColumnChart`, so other panels are unchanged.
  "Veja análise" (`buildCagedAnalise`) follows the data team's model of
  14/12/2026: admissions, separations and saldo of the month, the sector with
  most admissions (never "Não identificado") and a fixed caveat that these
  are formal jobs only. The model counts rows of `mvw_caged_<ano>`; we sum
  `admissoes` from the aggregated views instead (same number, no timeout).
  Outside a single municipality it says "no recorte selecionado (…)", as in
  the other panels.
- Map trap: the map sends an empty selection without `uf`/`mun` keys
  (`recorteToTerritorial`), and `{ ...selection, ...next }` kept the old
  state, so clicking the sea or zooming out did not go back to the area.
  `changeTerritorial` now resets `uf`/`mun` before spreading. The shared
  adapter fix (commit c01e86c2, branch `fix/importacao-revisao`) solves it
  for every panel once merged; the CAGED reset is then redundant but harmless.
- Data: aggregated views in schema `eco_caged`, **gamma only for now**
  (decision of 03/12/2026): on beta and prod the page and its `/demo` card
  show, but the cards show the error with "Tentar de novo" until the views
  exist there. `eco_caged.vw_caged_setor` (year × month × municipality ×
  CNAE section, with `nm_setor`) feeds Visão Geral, the Setor columns and the
  Demografia map; `vw_caged_perfil` (`dimensao` sexo / escolaridade /
  faixa*etaria / raca_cor) feeds the Demografia numbers and bars;
  `vw_caged_ocupacao` (CBO) feeds the occupations ranking. Each view is a
  `UNION ALL` of one materialized view per year. Never read the microdata
  (`tb_caged_catalogo`, `mvw_caged*<ano>`): they pass the 15 s
`statement_timeout`. Warm queries take 30–300 ms.
- PERF trap (measured 05/12/2026): the gamma disk reads cold pages at ~4 MB/s.
  The occupations ranking over a **whole year** of the Nordeste read ~115 MB
  and took 31 s cold (300 ms warm), so the card queries **the month only**
  (~2 s cold). Keep any new `vw_caged_ocupacao` query to one month.
- Setor tab: "Saldo de empregos por setor econômico" (columns on desktop,
  bars on phone) — clicking or pressing Enter on a sector swaps the chart for
  its CNAE sections, with "Todos os setores" to go back (`onSelectGroup` on
  `ProtoColumnChart`, `onSelectRow` on `ProtoHBarChart`; without them the
  marks are not buttons, so other panels are unchanged). "Admissões e
  desligamentos por setor" draws separations as negative columns. Sectors are
  ordered by balance with "Não identificado" last; occupations are the top 10
  by balance (`nm_cbo` comes without accents from the source).
- Demografia tab: two numbers (balance of women and men), the municipal map
  (`CAGED_MAP_CLASSES`, six Figma classes from "< -50" to "> 500"; like the Exportação map it brings the whole Sudene area, so only year
  and month change it), and bars for education and age (highest code on top,
  as in the Figma) and race/colour (IBGE order). The view's "Não
  Identificado" is shown as "Não identificado".
- Traps: the Sudene area column is **`ass_21`** (two "s"), not the `aas_21`
  of other views; `cd_mun` is an integer in the view and is cast to text
  (`cd_mun::text`) to match `?mun=`. The areas are aliased to
  `nordeste`/`semiarido`/`caatinga`/`sudene` in a subquery
  (`CAGED_ROWS`, `CAGED_MUNICIPIOS`), and state names come from
  `eco_comercio_exterior.estados`.
- Rule for divisors ≤ 0 (decision of 03/12/2026): a percentage over a
  negative total flips the sign (in December 2025 all nine Nordeste states
  closed negative). The state percentage ranking shows a notice instead of
  bars when the area's balance is ≤ 0; "participação no acumulado do ano" is
  "—" when the year-to-date sum is ≤ 0; "variação mensal" divides by the
  absolute previous month and is "—" when it is 0 or missing (January 2025).
  January compares with December of the previous year.
- Shared pieces: `ProtoColumnChart` and `ProtoHBarChart` draw negative
  values (`buildSignedAxis`; with no negative value the geometry is the same
  as before, tests guard it); `useServerTab` in `ProtoPanel`;
  `formatEscala` moved from Exportação to `features/panels/format.ts`. The
  monthly balance columns write whole numbers; only below
  `COLUMN_NARROW_WIDTH` (phone) they switch to the scale of the largest month
  ("45,7" + "Valores sobre as colunas em milhares."), because the twelve
  whole labels of 2025 touched at 393 px. A month without movement in the
  selection is a zero, not a missing category (`GROUP BY mes` skips it).
- Checked against the prototype/Power BI on 03/12/2026 (Nordeste, August
  2026): 352.116 admissions, 292.760 separations, balance 59.356, 28,01%,
  211,09%; PE 13.428 … PI 1.883.

## Protected Areas Panel Demo (`/demo/unidades-de-conservacao`)

- Replaces the Power BI `unidades_conservacao` panel ("Unidades de
  Conservação"). Figma: file `Ampmd3oDxdLPzjWZwcEKpu`, section `22:2399`
  (overview desktop `22:2400` / mobile `22:2532`; per-area tab desktop
  `22:2718` / mobile `22:2841`).
- Delivered in three PRs (agreed 02/12/2026): this shell first, then the
  "Visão geral" tab and the "Visão por Unidade de Conservação" tab, each in
  its own PR. Until a tab lands, the page shows "Esta visão do painel está
  em preparação." (a tab can also be disabled with `ProtoVisao.disabled` in
  `ProtoViewBar`, through `CONSERVACAO_VISOES`). The per-area tab is on since
  its PR; the overview still shows the placeholder until its own PR.
- Shell: `ProtoCover` with the `ecoLeaf` icon and the `aridez` (Meio
  Ambiente) tone, the `ProtoViewBar` tabs, "Saiba mais" and related content.
  Code: `features/panels/conservacao/` and `components/ConservacaoDashboard/`
  (each tab adds its own `ConservacaoGeral*` / `ConservacaoUnidade*` files).
- URL: `?visao=unidade` opens the per-area tab; the overview is the default
  and has no parameter. Switching tabs keeps the other parameters, so each
  tab's filters survive the round trip. Agreed names: the overview uses
  `ano`, `area`, `uf`, `mun` and `esfera`; the per-area tab uses `uc`
  (`cd_cnuc`).
- The cover always uses `CONSERVACAO_LEAD` (decision of 02/12/2026), not the
  Contentful `abovePanelDescription`; Contentful (`unidades_conservacao`)
  gives only the date and related content.
- Data (for both tabs): `meio_ucs.vw_ucs` has one row per protected area ×
  municipality, so area and population repeat per municipality. Count and
  sum only after grouping by `cd_cnuc`.
- Both tabs show the line "Fonte dos dados: Cadastro Nacional de Unidades de
  Conservação - CNUC (dezembro de 2026)." (`CONSERVACAO_SOURCE`), the source
  of the "Fontes dos painéis" table of the panel review (12/2026). That
  review reversed the team decision of 30/11/2026, which had dropped the line.
  The downloaded images cite the short edition (`CONSERVACAO_CREDIT_SHORT`).
- CNUC edition: December 2026, when the data team downloaded the CNUC tables
  (confirmed by them). Long form "dezembro de 2026" in the footer; short
  form "dez/2026" in the images and the by-unit legends ("CNUC dez/2026",
  `UC_CNUC_EDICAO`). The database stores no edition: on each new load,
  update `UC_CNUC_EDICAO` and `CONSERVACAO_CREDIT`.
- "Saiba mais": title "Saiba mais" only, the four paragraphs of the review,
  always open (`ProtoSaibaMais alwaysOpen`, no "Ler mais").
- **Visão geral** (second PR). Design and decisions:
  `docs/superpowers/specs/2026-12-02-painel-unidades-conservacao-design.md`.
  Cards: two big numbers, cumulative area, the 15 largest areas, management
  plan donut and area by category of each management group.
  - Data: every count and sum filters the rows first and then deduplicates
    by `cd_cnuc` (`ucsCte` in `conservacaoSql.ts`). Rows of municipalities
    without any area have `cd_cnuc` null and stay out. `sigla_uf` comes from
    `mun_uf` ("Recife (PE)"); the place options read a `DISTINCT` view.
  - `area_ha` is the whole protected area. With Estado or Município chosen,
    an area crossing the border counts with its full size; the base has no
    area per municipality (outside this repo).
  - Filters: Ano is a checklist of the years with an area created in the
    chosen Área (read from the base, as the Power BI slider); every card
    except the cumulative one counts only the areas created in the checked
    years (`ano_uc = ANY(anos)`). The list starts all checked, with a "Todos"
    row that checks or unchecks every year (`MultiSelectCombobox`
    `allLabel`). URL: none for all, `?ano=1946&ano=2006` for some,
    `?ano=nenhum` for none (notice with "Marcar todos os anos"); years
    without a creation in the Área are dropped. Esfera is Federal /
    Estadual / Municipal or Todos.
  - The cumulative card ignores the checked years and has one point per
    creation year on a time-proportional axis, as in the Power BI and the
    Figma.
  - Shared, all opt-in: `ProtoTerritorialFilters` `extraFields.year` (the
    panel's own Ano field) and `extraFields.trailing` (after Município);
    `useTerritorialPanel` `buildSearch`/`defaults`; `MultiSelectCombobox`
    `allLabel`; `ProtoLineChart` `timeAxis` (decade ticks, `narrowTicks` on
    phones, straight segments), `dotMarkers` and `formatLastLabel`;
    `ProtoHBarChart` `wrapLabels="narrow"` and `labelsAboveNarrow` (the
    15 largest use the `size` of the by-unit tab with 24 px rows); `ProtoDonutChart` `legend="row"` (a column on
    narrow cards). The share link uses `search` and `extraChips` of
    `useProtoCardMenuValue`. From the panel review (12/2026):
    `ProtoDonutChart` `tooltipWidthClassName`, passed to `ProtoTooltip`
    `widthClassName` and then to `ProtoTooltipBox` (which already took it).
    Without it the tooltip keeps `max-w-[240px]`; only the management plan
    donut sets `max-w-[290px]`, so "Unidades de Conservação 509 (64,68%)"
    (278 px) fits on one line.
  - Nordeste, all years (02/12/2026): 738 areas, 25.058.850,15 ha; plano de
    manejo Sim 140, Não 473, Sem informação 125, matching the Figma. "Veja
    análise" says the analysis is in preparation.
  - Panel review (12/2026, section 20 of the feedback):
    - ⓘ texts come from the review, with bold, lists and paragraphs
      (`conservacaoInfo.tsx`); one-sentence ⓘ stay in `conservacaoTexts.ts`.
    - The 15 largest skip units without `area_ha` (18 on 14/12/2026):
      `WHERE area_ha IS NOT NULL`. Before, `ORDER BY area_ha DESC` put the
      nulls first (Postgres) and the card showed only zeros.
    - Cumulative axis: when the period has no round year (a municipality
      with one area, e.g. Campina Grande, 2004), `decadeTicks` falls back to
      the first and last years; the subtitle reads "2004", not "2004 a 2004".
    - The three bar cards drop "(ha)" from the title, on phones too, and the
      subtitle says "… · em hectares · …" (`hectaresSubtitle`), as in the
      cumulative card.

## Inova Cultura Panel Demo (`/demo/inova-cultura`)

- Replaces the Power BI `inova_cultura` panel (Contentful entry
  `inova_cultura`, macrotheme "Cultura"). Reference: Figma "Data Nordeste 2.0
  (cópia)" → "Novos painéis" → section "Principais resultados do edital Inova
  Cultura" (4 frames + 4 "Seleção por…" dialogs) and the `inova` prototype.
  Code: `features/panels/inovaCultura/` (data, filters, selectors, map
  classes, labels and card state in `inovaCulturaRecorte.ts`, map and funnel
  geometry) and `components/InovaCulturaDashboard/`
  (copy in `inovaCulturaTexts.ts`). New tone `cultura` and stroke icons
  `cultura`, `coinsCircle`, `handshake`, `filePlus`, `badgeCheck`, `star`
  (from lucide) in `ProtoPanel`.
- Data: schema `cult_inova`, **only on the gamma database**. Ask for the load
  on beta before publishing. It reads the base tables `cult_inova.inova` (176
  rows = 11 UFs × 16 categories: inscritos, habilitados, selecionados) and
  `cult_inova.selecionados` (11 projects, with subvenção, contrapartida and
  valor total). `vw_inova` has no category, so it is not used (developer
  decision of 03/12/2026). Checked on gamma on 03/12/2026: 260 / 74 / 11
  projects, R$ 1.998.635 = 1.893.006 + 105.629, as in the Figma; the
  `selecionados` column matches the projects table per UF and per category.
- The data is tiny, so the page loads everything once and the dashboard
  filters on the client (`useInovaCulturaDashboard`). Tabs and filters only
  call `history.replaceState`: no server round trip and no "stale" cards. URL:
  `?visao=categoria`, `?uf=BA` (estados tab only), `?cat=<name>` (categoria tab
  only). Switching tabs clears both filters, as in the prototype; "Limpar
  filtros" keeps the tab.
- Big numbers: values come from the selected projects, counts from `inova`;
  "Seleção entre habilitados" = selecionados ÷ habilitados (14,86%), "—"
  without habilitados.
- Maps: both tabs show the same pair of `PanelMap` cards
  (`InovaEstadosMapCard`, `indicator="valores"`, `featureLevel="estado"`,
  area Sudene), with the Padrão/Satélite basemap. "Inscritos por Estado" is a
  choropleth with the Figma classes (`inovaQgisClasses`). When some UF has 0,
  a "Nenhum" class (only the 0, in the neutral grey `NO_DATA_COLOR`) comes
  first, so the legend reads "Nenhum (n)" instead of counting it as "Sem
  dado"; without a 0 the class is not shown. The siglas turn white on the dark classes
  (`lightStateLabelsOnDark`). "Selecionados por Estado" shows circles with the
  number of projects inside (`bolhasSelecionados`), over a neutral fill and
  without siglas; with a UF chosen, one circle per municipality, placed by the
  project coordinates (`latitude`/`longitude` of `cult_inova.selecionados`) and
  sized by valor total. Hovering a UF with projects opens the "Detalhes do
  projeto" tooltip (`InovaProjetosTooltip` through `renderTooltip`). The panel
  SVG map (`InovaUfMap`, `ufMapGeometry`, `inovaUfMapSource`) was removed.
- Map clicks: on the estados tab a click on a UF sets the `?uf=` filter and a
  click outside clears it (`useRecorteFilters`); on the categoria tab the click
  only zooms (local state, reset when the tab changes).
- Funnel tooltip: each bar shows "Etapa" and "Quantidade" in the dark
  `ProtoTooltipBox`, on hover and on keyboard focus.
- Funnel: SVG port of the prototype (`buildInovaFunnel`), a bar list below
  700 px. "Detalhar cada categoria" (estados tab) / "cada estado" (categoria
  tab) opens a grid of the current cut, ordered by inscritos. Counts agree in
  number ("1 selecionado").
- Deliberate deviations from the Figma: 16 categories with the database names
  (the Figma shows 7 sample ones); no "valores de exemplo" captions.
- Both tabs show the "Fonte dos dados" line above the catalog button, with the
  wording Sudene sent on 15/12/2026 (`INOVA_CULTURA_SOURCE`). Downloaded images
  use the short form "Fonte: SUDENE/MinC · Data Nordeste".

## Protected Areas Panel Demo: by-unit tab (`?visao=unidade`)

- Reference: Figma "Data Nordeste 2.0 (Copy)" (`HKTmHR74U7k1oNSOoDveLy`) →
  page "Novos painéis" → section "Unidades de Conservação" (`19424:197129`).
  The panel has two tabs: "Visão geral" (a teammate's work) and "Visão por
  Unidade de Conservação" (desktop `19425:201578`, mobile `19425:201701`).
  Design and plan: `docs/superpowers/specs/2026-12-02-uc-por-unidade-design.md`.
- **Wiring:** with `?visao=unidade`, the panel page
  (`src/app/demo/unidades-de-conservacao/page.tsx`) calls
  `loadConservacaoUnidadePanel(queryDataDb, parseUcParam(params.uc), readGeodataJson)`
  and renders `ConservacaoUnidadeDashboard` with `{ data, failed, catalogHref }`;
  on failure it logs `conservacao_unidade_query_failed` and passes
  `emptyConservacaoUnidadePanel(uc)` with `failed`, like the IDHM page. Only
  the open tab queries the database. The filter bar sits above the shell's
  `ConservacaoVisaoPanel` (the `tabpanel`), which holds the cards, as in the
  IDH. Picking another unit only replaces `uc` in the URL and keeps `visao`.
  The tab reads `useSearchParams`, so the page must stay dynamic (it awaits
  `searchParams`) or wrap the tab in `<Suspense>`.
- Panel-wide names (title, `ecoLeaf` icon, `aridez` tone, macrotheme) come
  from the shell's `conservacaoTheme.ts`. Domain helpers keep the "uc" names
  (`UcUnidade`, `ucNomeCurto`, `formatUcArea`); files, components and the
  panel API use the `ConservacaoUnidade*` prefix.
- Data: `meio_ucs.vw_ucs` on gamma (checked 02/12/2026): 2.770 rows, one per
  municipality × unit; 833 units (`cd_cnuc`), all in the Sudene area.
  IMPORTANT: area and population belong to the unit and repeat on each of its
  municipalities, so the queries use `DISTINCT ON (cd_cnuc)` and never sum.
  APA Aldeia-Beberibe (`261928`, the Figma example) matches the design:
  31.661,75 ha, 2010, Uso Sustentável, Estadual, Mata Atlântica, 58.818 / 108
  / 5 inhabitants.
- Default unit: the first in pt-BR alphabetical order (the first combobox
  option); `?uc=` that is not digits or not a known code falls back to it.
  Repeated names (three "RPPN Fazenda Boa Vista") get " (CNUC <code>)" in the
  combobox.
- Short name ("Aldeia-Beberibe") and mobile label ("APA Aldeia-Beberibe") come
  from `features/panels/conservacao/conservacaoUnidadeNome.ts`: drop the category (with the spellings
  found in the view), the sphere, a repeated "Rppn" and a leading "de/da/do";
  Parque and Floresta get no abbreviation ("PE" would read as Pernambuco).
  A name whose cut would start with a lowercase word or a type adjective
  ("Marinho dos Abrolhos", "Botânico do Ceará") keeps the full name, and then
  the label skips the abbreviation too. Checked over the 833 names: 11 keep
  the full name, none repeats the category.
- Map card: a MapLibre map framed on the unit (`src/lib/ucMapEngine.ts`,
  `ConservacaoUnidadeMapa.tsx`), with the municipal borders over it, the
  Padrão/Satélite basemaps, zoom, fullscreen and "Baixar imagem" (credits the
  active basemap). The panel review of 12/2026 asked for it; it replaced the
  SVG silhouette of 02/12/2026. Colors: unit `#9db360` (review), borders
  `#666666` (the "municipios" rule of `ucs_2026.qgz`). The browser reads
  `vector/ucs/<cd_cnuc>.geojson` and `vector/divisas_municipais.geojson` from
  `/api/geodata`; the server only checks the unit's file and sends its bounds
  (`conservacaoUnidadeContorno.ts`). The map does not change the filter.
  Source: `unidades_conservacao/shapefile/ucs_2026` in "Mapas_painéis"
  (CNUC, 15/12/2026). `scripts/geodata` writes one GeoJSON per unit:
  - The layer also holds the municipalities and the states, without
    `cd_cnuc`; `ucs_select` keeps only the units.
  - Key: drop the dots and leading zeros of the shapefile's `cd_cnuc`
    ("0000.26.1928" → "261928", the database code). 900 units; 10 units of the
    data team's sheet, most of them marine (Atol das Rocas, São Pedro e São
    Paulo…), are not in the shapefile, so their card shows a notice instead
    of the map. 10 files have no unit in the database and are never read.
  - `divisas_municipais.geojson` holds the borders as single lines (union of
    `sudene_mun.shp`, then 0,0003° of tolerance, ~33 m; 7 MB, 2 MB gzipped).
    `municipios.geojson` does not fit this zoom: it simplifies each
    municipality alone (~200 m), so shared borders showed up doubled. Without
    the file the map has no borders: publish the geodata before the code.
  - No simplification in the build: the smallest unit (RPPN Aruá) has
    0,11 ha and the municipal tolerance (0,002°) would erase it. MapLibre
    simplifies by zoom.
  - Without `GEODATA_DIR` or the unit's file, or when reading fails (logged
    as `uc_contorno_unavailable`), the card shows that notice and the rest of
    the tab is unaffected. Publishing means syncing `vector/ucs/`
    (with `--delete`: 3 units of 2025 left the file) and
    `vector/divisas_municipais.geojson` to `/opt/datane/geodata` on gamma and
    beta.
  - The APA of Fernando de Noronha spans three archipelagos about 1.000 km
    apart, so its islands look tiny at first: that is the data.
- Management instruments show the view's values as they are, including
  `ppgiri` with the type repeated ("Projeto Projeto GEF Mar…", 103 units).
  That is a load bug reported to the data team; the frontend does not clean
  it (developer decision of 02/12/2026).
- Population: zero is a value (297 units have 0 inhabitants); a null
  indigenous or quilombola count drops that bar and a sentence says which is
  missing (70 units); a null total (254 units) replaces the chart with a
  notice. The bars use the Figma's thick rows (`HBarSize` 92/76).
- "Fonte dos dados" line in the footer, as in the overview (see above); the
  downloaded images add the Census (`UC_CARD_SOURCE`). The cards' phone
  subtitles show "CNUC dez/2026"; the big numbers show only the unit's short
  name (panel review, 14/12/2026). The ⓘ texts of Grupo, Categoria, Bioma(s), Delimitação,
  Instrumentos de Gestão and População come from the panel review (12/2026),
  with CNUC spelled out; Área, Ano and Esfera keep the text written from the
  SNUC law (9.985/2000), which the review did not change. The population
  card is titled "População residente na Unidade de Conservação".
- Shared pieces this tab added, all opt-in: `ProtoStatCell.wrapValue` (text
  values wrap), `ProtoFilterBar.phoneSummary` (the unit in bold on the phone)
  and `ProtoHBarChart`/`buildHBarGeometry` `size` (next to the shell's
  `scale` and `valueRoom`). The `ecoLeaf` icon is the shell's stroke leaf
  from the navigable prototype, not the Figma's filled "Nest eco leaf"
  (kept at the rebase, as agreed with the shell's author).

## Education Level Panel Demo (`/demo/nivel-de-instrucao`)

- Replaces the Power BI `niveldeinstrucao` panel (Contentful "panels" entry
  `niveldeinstrucao`; tone `educacao`, icon `book`). Until 14/12/2026 the
  demo asked for `nivel_instrucao`, which does not exist
  (`/data-panel/nivel_instrucao` is a 404 on gamma): the cover showed the
  fallback text, with no "Atualizado em" and no related section. The entry's
  `abovePanelDescription` is the cover text the content team asked for in the
  feedback; `NIVEL_INSTRUCAO_LEAD` is a copy of it (with "quatro áreas"; the
  entry still says "quatros"). The post that gives the `/demo` card its cover
  links to `/data-panel/niveldeinstrucao` too (checked 10/12/2026).
  Code: `features/panels/nivelInstrucao/` (data, tabs, card states, map
  classes, "Veja análise") and `components/NivelInstrucaoDashboard/` (copy in
  `nivelInstrucaoTexts.ts`); route `src/app/demo/nivel-de-instrucao/`.
- Tabs via `?visao=` (`nivelInstrucaoVisao.ts`), like Unidades de
  Conservação: Geral (default, kept out of the URL), `sem`, `fund`, `medio`
  and `superior`; an unknown value (even the column name `sup`) opens Geral.
  Geral and Ensino Superior shipped in PR #505; the three middle tabs came
  right after. Only the open tab is queried (`loadNivelInstrucaoTab`; only
  Superior reads the áreas de formação). Filter changes go through
  `buildNivelInstrucaoSearch`, which keeps `visao` in the URL;
  `buildTerritorialSearch` alone would drop it and send the tab back to
  Geral.
- **Etapa tabs** (Sem Instrução, Ensino Fundamental, Ensino Médio, Ensino
  Superior) are one set of cards parameterized by level (`NivelKey`): two
  numbers, census series, municipal map and the age × race chart
  (`NivelEtapaLayout.tsx`, `NivelEtapaDashboard.tsx`, data in
  `nivelInstrucaoEtapa.ts`). Superior adds the áreas card below the race
  chart (`belowCorIdade`); without it the race chart stretches to the map's
  height (Figma `19429:209565`). The tab → column map is fixed
  (`NIVEL_VISAO_ETAPA`); the SQL column never comes from the URL. Per-level
  copy in `NIVEL_ETAPA_TEXTS`; the sentence "adultos com …" in
  `NIVEL_ETAPA_ADULTOS` feeds the titles and the "Veja análise" (the
  prototype's `niText` is the same for the four etapas).
- Sem Instrução titles always say "sem instrução ou fundamental incompleto",
  even where the Figma says only "sem instrução": the column
  `sem_instrucao_fund_incomp` holds both groups (decided 08/12/2026; design
  to be told). The series title reads "Dinâmica temporal…" and the race card
  "… por faixa etária e por cor ou raça" in every etapa; the race subtitle
  says "Percentual de cada cor ou raça por idade" and the "Veja análise"
  block on earlier censuses is "Comparativo censitário" (feedback doc of
  14/12/2026).
- Map classes per level (`NIVEL_MAP_CLASSES`, prototype `NI_TAB.*.cl`):
  Fundamental 10/15/20%, Médio 15/20/30%, Superior 5/10/15%, darkest = lowest
  share (less is worse). Sem Instrução 30/45/60% **inverts** (darkest =
  highest share, more is worse), like the illiteracy panel. The edge labels
  read "≤ 5%" and "> 15%" (feedback of 14/12/2026); the middle ones keep
  "5,1% a 10%".
- ⓘ texts come from the content team's feedback doc (14/12/2026). Geral:
  `nivelGeralInfo.tsx` (JSX, because they list the four categories; the list
  has `my-1.5` since the ⓘ only spaces `p + p`). Etapas: one set per level in
  `NIVEL_ETAPA_INFO` (`nivelEtapaInfo.ts`, `ProtoInfoText`). The note on the
  nine-year ensino fundamental (`NIVEL_FUNDAMENTAL_OBS`, bold "Obs.:") closes
  the Geral, Sem Instrução and Fundamental ⓘ (not their maps) and the "Saiba
  mais"; Médio, Superior and the áreas have none, as in the doc. Calls made
  on 14/12/2026, to be confirmed with the reviewers: the doc's Superior
  series text was the Médio one pasted, so it was adapted to superior
  completo; the áreas ⓘ keeps the "may not match the superior completo total"
  sentence while the data stays duplicated (WARNING in
  `nivelInstrucaoTexts.ts`). The four map ⓘ share one shape: the doc only
  wrote Fundamental (item 19) and Médio (item 21), and Lucianna asked on
  14/12/2026 for the same text on Sem Instrução and Superior. Superior takes
  the template as is; Sem Instrução names the category ("adultos sem
  instrução ou com ensino fundamental incompleto") since "nível mais alto
  concluído" does not fit people who concluded no stage.
- "Saiba mais" is titled "Saiba mais", always open (`alwaysOpen`) and ends
  with the bold note: `ProtoSaibaMais` takes `ProtoSaibaMaisParagraph`
  (`string` or `ProtoRichParagraph`); plain strings render as before.
- Percentages keep one decimal unless it rounds to zero (`formatPctCurto`):
  the big numbers read 44,6% / 12,8% / 29,6% / 13% for Nordeste 2022 where
  the Figma shows 45% / 13% / 30% / 13%. Open question for design.
- Data: `edu_nivel_de_instrucao.niveis_instrucao_geral`, one row per
  municipality × census (2000/2010/2022) × cor ou raça × faixa etária (25+)
  × sexo. `nm_mun` already reads "Salvador (BA)". Flags `ne`, `semi_21`,
  `caat_25`, `aas_21`: Caatinga is the 2025 delimitation here, unlike
  `caat_24` in the other views. Áreas de formação come from
  `vw_area_formacao_geral` (`area_formacao`, `total`).
- **WARNING:** 2000 holds two disjoint partitions of the same people: rows by
  sexo (cor_ou_raca NULL) and rows by race (sexo NULL). Summing everything
  doubles 2000. `NIVEL_VIEW` keeps `sexo IS NOT NULL` (totals, sexo,
  municipalities, map, series); `NIVEL_RACA_VIEW` keeps
  `cor_ou_raca IS NOT NULL` (race chart).
- Nordeste checks (gamma, 07/12/2026): 2022 levels 15.410.166 / 4.415.858 /
  10.208.364 / 4.494.747 (match the Figma); superior completo 779.993 (2000)
  and 2.040.531 (2010). The middle tabs read the same columns; their 2000 and
  2010 series (Figma: 15,7/17,0, 1,9/3,5 and 2,9/6,3 mi) were checked on
  gamma on 08/12/2026 and match. "Sem declaração" race (2000/2010) is left
  out of the race chart.
- Áreas de formação: each census has its own categories (9 in 2000/2010, 11
  in 2022), and for Nordeste 2022 the areas add up to 4,78 mi against 4,49 mi
  superior completo. Two causes: the view has no age column (only sample
  municipalities), and the source tables `area_formacao_2022`/`_2000` hold
  duplicated, non-identical rows per municipality × area (124 groups in
  Nordeste 2022, 26 in 2000; Campestre (AL) shows 6 "Saúde e bem-estar" rows,
  one of 19.110, for 316 adults with superior completo; Alagoas areas reach
  114% of superior completo). Reported to the data team on 07/12/2026; the
  frontend does not deduplicate (the rows differ). The card's ⓘ says the
  numbers may not match the superior completo total.
- A place with nobody at the tab's level (e.g. nobody with superior completo
  in Roteiro (AL) in 2000) shows a notice naming the level in the race card
  (and, on Superior, the áreas card) instead of empty axes.
- Schema not yet confirmed on beta: check before publishing.
- Shared-chart opt-ins added for this panel: `HBarRow.group` (`hbarChart.ts`,
  `ProtoHBarChart`; the Homens/Mulheres groups in one SVG),
  `ProtoStackedBarList.minLabeledShare` (9%, as in the Figma) and
  `segmentDigits` (0: "23%" inside the segment; the tooltip keeps one
  decimal), `ProtoColumnChart.legendPosition="bottom"` (legend below the
  chart, centred through `ProtoSeriesLegend.centered`) and
  `ProtoDonutChart` `legend="table"` + `tableAmounts` (count via
  `formatValue`, muted share via `formatShare`, dividers, table out to the
  card's right edge; `ProtoDonutAmountTable.tsx`, layout in
  `features/panels/donutAmountTable.ts`). Side by side from 720 px of chart
  width (`DONUT_AMOUNT_SIDE_MIN_WIDTH`, wider than the 520 of the share-only
  table), else the Figma mobile form: 220 px ring above, share under the
  count. Without `tableAmounts` the lixo/esgotamento tables render unchanged.
- Grouped hbar rows get `role="group"` and an aria-label
  ("Homens · Superior completo"); ungrouped rows are unchanged.
- The series and race charts have no grid lines (`showGrid={false}`), and the
  age bands read "30 a 39" / "60 ou +" on the axis and in the tooltip at
  every width, as in the Figma (07/12/2026).
- Known gaps vs Figma: sexo bars are thin in the phone `labelsAbove` mode,
  and the áreas tooltip shows the short value.
- Has the "Fonte dos dados: … (IBGE)." line above the catalog button on every
  tab (`NIVEL_INSTRUCAO_SOURCE`), as in the Figma: an exception, requested on
  09/12/2026, to the team decision of 30/11/2026 that the other new panels
  still follow.
- Column widths and y-axis spacing follow the Figma only here: `groupShare`
  and `plotPad` on the `ProtoColumnChart` `look` (series 64% of the slot with
  no 120 px cap, 300 px tall, pad 22/24; age × race 88%, 190 px plus the
  bottom legend, pad 8/24, so the 10% ticks sit 39.5 px apart as in the
  Figma). Without them every other panel keeps 56%/120 px, 72% and
  `CATEGORY_PAD` (review of #464). `NIVEL_*_COLUMNS` in
  `nivelInstrucaoTheme.ts` hold the measures.
- The map box stretches to the height of the right column
  (`PROTO_MAP_FILL_CLASS`) instead of the fixed 480 px. So the map is only
  as tall as the Figma (747 px row) if the right column is: áreas de formação
  use 20 px bars every 30 px (`size`; the 34 px default row added 44 px), and
  the bottom legend has no `mb-1.5` (it is only for the legend on top).
