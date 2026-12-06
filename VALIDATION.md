# Validation — Sai’s Studio

## Automated checks

- Final production build: homepage, four case-study routes, and fictional artisan profile generated successfully after the last edits. HTTP checks against the running production server returned 200 for every page and all four image assets, and 404 for an unknown project.
- TypeScript and ESLint: no errors or warnings after fixes.
- `npm test`: exercises actual portfolio logic and React components. Next navigation, Motion, and WebGL are replaced with test adapters in the DOM suite; this is component integration coverage, not a physical-device browser test.

### Shop owner

An Excel/expiry question produces evidence and the pharmacy demo link. Opening the demo closes chat and keeps the conversation. The first sale selects A and leaves `[1,3,1]`; two sales empty A; five leave `[0,0,1]`; a sixth is refused; reset restores `[2,3,1]`. The guide collects the missing intended users and outcome without losing the supplied goal/workflow. All four brief fields render editable. Copy writes the accurate assembled brief and reports success only after clipboard resolution. Email opens a `mailto:` draft containing those details, without sending anything.

### Developer

The first reply to “I’m a developer. Show me the tokenizer code.” includes the exact GitHub repository and local tokenizer action. No lead-intake questions are required. Project-context demo requests resolve the current case study.

### Mobile / no WebGL

The component suite forces WebGL unavailable and a mobile media-query/visual-viewport environment. The poster and ordinary object controls remain present. Chat opens, sizes to the visual viewport, preserves the conversation, provides contextual project links, and exposes a contact action. Real phone keyboard, touch input, and visual layout have not been physically tested.

### Other behavior

- Tokenizer forward states, reverse traversal, and reset preserve decoded input for eight words. Invalid and unsupported input is rejected. The rules were trained with the repository’s actual Python implementation and bundled corpus.
- Real QR generation is decoded with an independent decoder. Both local and public-origin tags resolve exactly to `/sample/artisan`, the same fictional profile offered by the UI.
- Pricing and availability replies defer to Sai; unknown questions disclose missing information and offer contact.
- Native browser observation confirmed the new homepage sections and controls, source links, studio canvas accessibility label, and generated imagery. Screenshots of the rendered desktop sections were inspected.

## Browser review limits

Native Safari interaction calls repeatedly returned a changed-window guard or timed out, preventing a complete end-to-end browser run. Consequently, live 3D animation appearance, physical-mobile layout/keyboard behavior, browser Back/scroll restoration, and clipboard permissions still need a manual browser pass. They are implemented, but not represented as fully browser-verified.

The generated poster and live model are coordinated in character, objects, materials, and framing. The live geometry is deliberately simpler and the crossfade is not a pixel-identical photographic match.

## Deployment checks

Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin before testing cross-device QR scanning and social previews. Localhost cannot be reached from another phone. Confirm professional email and project evidence before publication. No repository license grant was found; public-source links and setup instructions are provided without an open-source claim.

Compatible dependency patches reduced the inherited npm audit findings; remaining findings include the older Next.js stack and development tooling. A major framework upgrade is still needed before public deployment. This task does not publish the site or transmit email.

## Full-name / model update

The header and hero use Saikiran Kotichintala; headings use Space Grotesk and body text uses Manrope. All four project covers are AI-generated illustrations with explicit descriptive alt text. The real flight screenshot remains in its case study. A new GLB model replaces the raster launcher avatar and is reused in the desk. `verify-model.mjs` parses the actual file with GLTFLoader and verifies 42 meshes, materials, physical dimensions, gesture pivots, and independent rig transforms. Component checks verify the new identity, covers, launcher without an image avatar, and expandable process notes, alongside the existing visitor journeys. Motion is driven by hover, pointer movement, drag, selection, chat state, and token merges, with reduced-motion support.

A Chrome review of the updated page confirmed the actual GLB guide visibly renders beside the new compact action, without a raster-avatar pill. The guide opens the Portfolio Guide dialog with the new greeting. A context-loss lifecycle issue discovered during review was fixed by removing the listener on intentional canvas teardown; an automated regression verifies teardown does not trigger the failure path. Physical-mobile review and a full native browser journey remain separate from component-test coverage.

## Page-opening transitions

A keyed pathname shell now replays arrivals across all routes, with fades, brief content staggers, and cover reveals. A component regression verifies page-local state remounts when navigating between routes while the shared guide transcript stays intact. Hash-only navigation does not change the transition key. Reduced-motion disables the arrival effects, and the route shell does not transform viewport-fixed controls.

## Scrolling animations

The viewport-observer regression covers one-shot reveals, above-fold readability, focus-triggered reveal, cleanup, and reduced-motion bypass. Existing component, QR, inventory, guide, and GLB checks continue to pass. Project-cover parallax uses a separate inner image layer so it does not replace the cover’s pointer tilt. Reading progress now runs on every page.

The chat welcome now offers brief preparation instead of a generic code shortcut. Generic code queries and saved conversations no longer show the old GitHub-profile / tokenizer-code pair. The tokenizer project, playground, repository index, and responses to explicit developer questions are preserved.

The scroll presentation now uses distinct project-card rise/scale entrances, heading staggers, service-card cascades, repository slides, and contact/image reveals. Dividers draw as sections arrive. Artwork parallax spans 56 pixels inside an overscanned frame; the hero workbench receives a restrained scroll-linked lift and tilt. The regression suite verifies the stronger project entrance while preserving one-shot, focus, cleanup, and reduced-motion behavior.

The expressive-scroll update preserves the existing project URLs, guide flows, generated covers, and no-WebGL access. All component/logic/model checks and the production build pass with the new ScrollHeading, ScrollProject, SkillsRibbon, and ScrollContact components rendered on the homepage. Physical-device animation timing still benefits from a manual visual pass.

## Revised brief and Apple system typography

The homepage component regression now verifies the five-section order, exact requested hero copy, three service titles, three keyboard-accessible desk controls, absence of the duplicate developer list and process accordion, four separate source/demo action pairs, no nested anchors, and the compact tokenizer. The tokenizer model has 50 verified merge rules; unsupported inputs are rejected. The guide has the four revised starters and continues to pass the shop-owner brief and one-reply developer-source journeys, mobile/no-WebGL fallback, clipboard, email, context, and conversation-preservation checks. Typography uses -apple-system/BlinkMacSystemFont with native SF fallbacks on Apple devices and system fallbacks elsewhere; the Google Font imports have been removed. Existing generated visual assets are reused.

## Shared scroll workbench update

The production build, TypeScript/lint checks, and complete `npm test` suite pass. Added assertions cover finite deterministic poses, forward/reverse evaluation, direct fast-scroll row selection, frozen chat pose, reduced-motion endpoints, skipped entrance, rapid double token merge followed by Previous/Reset, inline FIFO sale/reset, and the actual GLB leg pivots. Existing browser-Back restoration and conversation code are retained; component checks cover conversation preservation and mobile visual viewport sizing with WebGL unavailable.

A native Chrome review visibly confirmed the shared live guide in its artisan tag pose alongside a crisp stationary QR preview, and that opening chat focuses the message input. This is not a complete manual motion acceptance pass: slow/fast/reversed physical scrolling, browser Back during a transition, OS reduced motion, real WebGL-disabled rendering, and a physical phone with its keyboard open still need visual device review. The poster/avatar and live rig share the requested orange overshirt, headphones, notebook, and palette; the generated poster is not a pixel-identical render of the GLB scene.

## Image framing correction

Project covers now use their native 4:3 proportions with a centered, contained image. The oversized parallax inset and scroll zoom have been removed; hovering no longer zooms into project images. Hero/contact/workbench placeholders use the poster's 350:219 proportions with contained positioning. This corrects the fixed-height cropping and preserves reserved space. Full tests and the production build pass; the live Vercel deployment has not been changed.

## Interactive lamp and motion settling

The lamp now has an exposed bulb, a warm halo, and local light spilling onto the desk. Mouse hover is temporary; clicking/tapping the lamp or activating the HTML light button toggles a persistent light. Touch pointer entry does not simulate hover. Brightness eases to its target and respects reduced motion.

The main world computes one interpolated rendered pose before the guide and props update, and continues demand frames until it settles. This fixes body jumps combined with unfinished head/arm turns after idle scrolling. Reversals blend from the current visible pose, without queued transitions. Landing feet stay above the desktop, exaggerated body squashing is reduced, the artisan tag is held forward, and opening chat retains the active workbench slot. Automated convergence/reversal/reduced-motion tests and the production build pass. Browser reloads during this pass returned a blank native Chrome surface despite HTTP 200 from the preview, so visual hover and physical-phone tap acceptance remain unverified.

## Camera flash and laptop display

The camera now provides one short, local flash on mouse hover or tap/click, with a 900 ms cooldown rather than repeated flashing. Reduced motion bypasses the flash and shutter movement. A native HTML camera button provides keyboard access. Pure timing checks cover pulse boundaries, cooldown, and reduced-motion bypass.

The laptop gently lifts and tilts on mouse hover, and its display lights up. Leaving turns the display off unless the visitor pinned it with a click or the HTML display toggle. On touch devices, tapping toggles the display without a persistent simulated hover. The separate Tokenizer action still opens the demo. These changes pass the component/logic/model checks and production build; physical hover/touch visual acceptance remains unverified.

## Portfolio polish pass (current presentation)

Completed the requested layout, motion, mobile, guide, and interaction improvements while leaving project evidence/content untouched. Homepage demos moved to their existing case-study views; a two-column project grid replaces the sticky workbench column. Only the hero mounts a 3D workbench, anchored inside its own viewport with a fixed camera. Contact and the floating launcher use compact guide portraits. Reading text no longer glows. Mobile object controls, project actions, chat actions, and close/send controls have larger touch areas.

Checks pass for four project source/demo links, absence of duplicate workbenches/inline homepage demos, compact guide/card structure, updated chat shortcuts, FIFO/QR/tokenizer behavior, no-WebGL access, reduced-motion paths, deterministic motion convergence/reversal, restored project scroll/focus, dialog keyboard containment, Escape, focus restoration to the remounted launcher, mobile keyboard viewport resizing, and conversation preservation. `npm run build` passes lint/type checking and generates every route. The production HTTP preview is available locally.

Native visual review was attempted in Chrome and Safari, but both returned `cgWindowNotFound` from the computer-use service. No fresh desktop screenshot or physical-device visual acceptance is claimed. OS-level reduced motion, slow-device rendering, and actual touch/keyboard animation appearance still need manual visual review. Changes have not been pushed or deployed by the agent.

## Restored Rink’s live model

The floating bot launcher again uses the original GLB rig through the lazy-loaded `GuideDockCanvas`. Its compact desktop/mobile frame reserves stable space, supports pointer interaction and the existing keyboard chat button, and preserves Rink’s identity. The portrait is only a loading/no-WebGL fallback. Intentional canvas teardown keeps the existing context-loss cleanup, and reopening after chat waits for a new rendered frame. Full component, logic, and GLB checks pass; production build passes. Fresh visual acceptance remains limited by the native browser window-access failure documented above.

## Softer section transitions

Removed overlapping heading motion, project depth transforms, and contact scaling. Scroll reveals now use one 12–16px lift per block, near-full starting opacity, a 440–480ms duration, and an earlier viewport trigger. Services keep a brief stagger with smaller horizontal movement. Pending content stays fully readable. Section spacing uses one responsive scale, Services blends gradually into the page, and divider lines no longer animate independently. Tests verify the shorter reveal, no scaling, readable starting opacity, keyboard-focus bypass, one-shot behavior, cleanup, and reduced motion; the production build passes. Visual acceptance remains subject to the browser-access limitation above.

## Continuous scroll flow (latest)

A new `ScrollFlow` presentation follows native scroll progress with a spring-smoothed vertical lift, a stationary middle reading zone, and a subtle exit. The outer frame retains its layout geometry; only inner contents move. It is applied to the hero copy, section headings, project cards, services, about/experience, and contact. It reverses naturally with upward scrolling. It does not use the earlier sideways heading split, card tilt, or scale entrances. Observer-based reveals skip these blocks to avoid layered animation. Keyboard focus and reduced motion force static, fully opaque content. Component/logic/model tests and the production build pass; fresh physical-device visual motion acceptance is still unverified.

## Expanded workbench view

The scene uses tighter, lower-centered camera framing, fitting back for narrow full-screen windows so the desk stays visible. Expand reuses the existing viewport/canvas and opens native fullscreen when supported, with a viewport-filling fallback otherwise. Close/Escape restores the page; keyboard focus is contained while expanded and returns to its trigger. The lamp, camera, laptop, and project controls remain available. Component tests verify expansion, viewport identity, body scroll locking, Escape, and focus restoration. Build checks pass; native visual fullscreen acceptance remains unverified. Included in the v10.2 release.
