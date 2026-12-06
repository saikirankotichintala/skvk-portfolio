# Saikiran Kotichintala — Portfolio

A responsive freelance developer portfolio for Saikiran Kotichintala. The existing Next.js/TypeScript app is preserved, with React Three Fiber, Drei, Motion, and a local automated portfolio guide. No backend, API key, or paid service is required.

## Local setup

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. For production:

```sh
npm test
npm run lint
npm run build
npm start
```

## Deploy to Vercel

Import this repository as a Next.js project. Use the default build command and output settings. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS origin and redeploy. This configures social image URLs and the scannable artisan sample QR. A localhost QR is only reachable from the same device; use a deployed URL for phone-to-phone demonstrations.

## Editable content

- `src/lib/content.ts`: project names, evidence, repository links, descriptions, technical decisions, and the three service offerings.
- `src/lib/guide.ts`: guide knowledge, professional email, starters, intent matching, brief questions, and commitment boundaries.
- `src/components/Notebook.tsx`: homepage prose, services, experience, and about section.
- `src/lib/tokenizer-model.json`: real merge rules trained with the public repository’s `src/tokenizer.py` on its bundled `alice.txt`, using the CLI default of 50 merges. This model was generated locally during this build. No paid tokenizer API is used.
- `src/lib/inventory.ts`: fixed sample batches and the shared FIFO state reducer.
- `public/studio/`: optimized original visual assets and a genuine flight dashboard screenshot. Image prompts and provenance are in `ASSETS.md` and `PROJECT-COVERS.md`. All four project covers are AI-generated illustrations; actual software screenshots remain separately labeled evidence.

To add a project, add a unique slug to `content.ts`, add a corresponding case-study demo if needed, and extend the guide’s topic mapping. Project routes use `/work/[slug]` and are generated statically. The sample QR destination is `/sample/artisan`.

## Studio guide

The guide is clearly labeled automated and uses deterministic local matching. It handles free text within portfolio topics, connects questions to project evidence, and gathers goal, intended users, workflow, and outcome. It produces an editable brief with clipboard and reviewable `mailto:` actions. Nothing sends automatically. Prices, availability, and deadlines always require Sai’s confirmation.

The conversation and brief persist in sessionStorage during this browser session and survive route changes. `Start over` clears the conversation. There is no analytics or external conversation transmission. Typography uses the native Apple system-font stack for headings and body text (San Francisco on Apple devices, native system fallbacks elsewhere). No Apple font files are bundled or fetched. The old studio brand and raster chat badge have been replaced by the full name and a live 3D guide.

No LLM integration is configured; an unknown question gets an honest fallback and a contact action. An optional future LLM must be implemented server-side and grounded in the same knowledge file, with local mode retained on failure.

## Interaction and accessibility

The miniature desk uses geometry, and its guide is a real reusable GLB asset at `public/models/portfolio-guide.glb`. The same model powers the floating assistant and the desk, with independent head, arm, and notebook pivots. Rebuild it with `npm run model:build`. Selecting the carton, laptop, tag, or boarding pass opens its project. The bot and speech invitation share the chat launcher. The guide waves once, opens its notebook during intake, points when recommending work, and returns to its desk when chat closes. Rendering uses demand frames and pauses offscreen. Reduced-motion disables spatial transitions and easing. Object controls remain available below the studio even if WebGL fails or is switched off. The poster loads immediately and crossfades into the live model; the simplified live geometry shares its subjects and framing but is not pixel-identical to the generated poster.

Chat is a desktop side panel and full-height mobile sheet with focus trapping, Escape close, focus return, and visual-viewport resizing for mobile keyboards. Site navigation and project links never depend on WebGL. The existing inventory also offers a synchronized list view.

## Verified evidence and licensing

The four linked repositories and their READMEs were inspected during implementation. The pharmacy README documents 500 medicines, exactly 500,000 **synthetic** transactions, and chronological 80/20 validation. The tokenizer rules derive from the actual implementation. The artisan README documents Flask, Groq, and LLaMA. The flight implementation includes Random Forest and Extra Trees with a 20% test split; the reported R² = 0.9822 is attributed to the supplied project result, not a fresh model run. The flight cover is the repository’s actual `screenshots/dashboard-overview.png`.

No repository license grant was verified; repositories are labeled public, with setup links. No contribution opportunities, activity metrics, or open-source licensing are invented. Verify reuse permissions before redistributing project code. The artisan maker and profile are fictional and labeled accordingly.

## Checks

`npm test` runs the real guide engine, inventory reducer, and tokenizer implementation through the shop-owner and developer journeys, intake completion, expiry exclusion, depletion/reset, context handling, commitment boundaries, and merge reversibility. UI and QR checks are recorded in `VALIDATION.md` after browser review.

## Before publication

Confirm the professional email and any project claims you want public. Configure the public site origin, verify cross-device QR access there, and confirm repository licenses before presenting projects as open source. Review dependency audit findings and update the inherited Next.js stack before public deployment. No live deployment or email transmission is performed by this project.

## Updated interaction checks

The test suite now verifies the full-name homepage identity, four AI-generated cover assets, absence of a raster avatar in the launcher, expandable process notes, and a real GLB round trip through Three.js GLTFLoader. The GLB test checks all gesture pivots, physical dimensions, materials, and independent cloned rigs. The body and project pages remain usable without WebGL.

## Page-opening motion

`PageTransition.tsx` replays a short route arrival whenever the pathname changes, including direct entry, project-to-project navigation, and browser Back. A quick fade, restrained content stagger, and cover reveal apply to every page. The global guide remains outside the keyed page shell, so its conversation survives navigation. Hash links stay instant, fixed controls retain viewport positioning, and reduced-motion skips all arrivals. Timing and keyframes are grouped at the end of `globals.css`.

## Scroll motion

Sections, project rows, services, and repository entries reveal once as they enter the viewport. Project images move gently within a clipped cover while retaining pointer tilt. A reading-progress line works on every route. Native scrolling is preserved, above-fold content remains visible, keyboard focus reveals a target immediately, and reduced-motion disables the reveals and parallax. The observer and its animations are cleaned up on route changes.

## Expressive scroll scenes

`ScrollScenes.tsx` provides scroll-driven project depth, independently moving heading lines, a two-track skills ribbon, and a scaling contact close. These follow native scroll in both directions rather than relying only on one-shot entrances. Project links remain ordinary anchors; focused cards stop moving. Reduced-motion shows all content in its resting position, and the previous chat shortcut cleanup is preserved.

## Current homepage revision

The public homepage now follows: hero, selected work, services, experience/about, contact. The repeated developer repository list, process accordion, skills ribbon, generic taglines, and Meet Saikiran control are removed from the homepage. Every project has a demo/case-study action and a separate source link; its image and title open the full case study. Setup instructions are linked from each case study. The original generated poster, portrait, artisan cover, and other project illustrations are retained, along with the shared live GLB guide. The three interactive desk objects are the carton, QR tag, and laptop; other props are decorative. The compact tokenizer is also available on the homepage.

The revised guide starters are What can Sai build?, I have a project idea, Show me a demo, and Show me the code. Generic code requests lead to the work index; an explicit tokenizer-code request returns its repository immediately. Old unwanted generic GitHub/tokenizer shortcuts remain removed from saved chats.

## Shared workbench choreography

`src/lib/choreography.ts` defines deterministic, reversible guide poses for the entrance, pharmacy landing, artisan tag, tokenizer walk/sit, boarding pass, and contact notebook. One persistent main canvas is positioned over reserved hero, sticky work, or contact viewports; the dock is a separate small UI preview. Scroll position selects poses directly, without queued scroll timers. The desk camera stays fixed while chat is open. Rendering uses demand frames and stops when the scene is idle or outside the viewport.

The Selected Work column includes an independent FIFO reducer, stationary QR preview, and immediately reversible tokenizer controls. The tokenizer highlights the next matching pair and uses Motion layout transitions for token replacement; data updates never wait for animation. Phones omit the sticky canvas and use shorter hero/contact movements. Reduced motion resolves to static final poses, and a failed WebGL scene leaves the poster, static dock portrait, demo controls, and conversation available. Existing generated assets and Apple system typography are retained.

## Current presentation

The homepage uses a balanced two-column project grid (one column on phones). Interactive demos live on the existing case-study pages. Project descriptions, images, evidence, results, and source links are preserved. A single 3D hero scene stays within its reserved viewport with a fixed camera; Contact uses a small guide card, and the floating launcher uses the original live brick-built rig, with a static portrait fallback. The earlier sticky workbench presentation is no longer mounted.

Reading text does not glow on hover; interactive controls retain subtle feedback. Mobile object controls and chat actions have larger tap targets, the composer uses a 16px font, and the panel follows visual viewport changes when the keyboard appears. Rink’s starters include Explore projects, Discuss my idea, Contact Saikiran, and Show me the code. Focus returns to the correct opener when the conversation closes.
