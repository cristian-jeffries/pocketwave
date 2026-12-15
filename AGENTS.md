# Working on Pocketwave CJ-01

Pocketwave is Cristian Jeffries’ interactive portfolio. Preserve the feeling of picking up a physical handheld, discovering Cristian’s work and making music on it. Someone reviewing an application should also be able to reach projects, contact information and the résumé in seconds.

## Source and workflow

- Edit this checkout in place. GitHub is the source of truth. Earlier standalone HTML exports are historical drafts. Avoid numbered copies, generated bundles and unrelated workspace files.
- Keep the static site runnable without a package manager. Load classic scripts in order — `art.js`, `main.js`, `synth.js`, `game.js`. They share globals. See README.md for the file map and local server command.
- Check Git status first and preserve unrelated edits. Prefer a short branch for visual experiments. Preview locally, review the diff and publish when requested. The release workflow deploys `main` through GitHub Actions to https://cristian-jeffries.github.io/pocketwave/. Use case-sensitive relative URLs throughout. Keep source URLs unversioned. Update the public file list in `.github/prepare-pages.js` and its tests when adding assets. Verify the deployed URLs include the release version.
- Keep these decisions current when Cristian changes direction. Update the README when controls or setup change. Keep private notes, credentials and unapproved work out of this public repo.

## Patch notes and releases

- Use an up-to-date pull request for every change to `main`. Direct pushes are blocked. Every merge gets exactly one new patch entry, including tiny fixes, tests and documentation changes. Include it in the same push. Do not publish a separate follow-up commit just for the notes.
- Before merging, fetch `origin/main` and tags, read recent entries in `CHANGELOG.md` and check GitHub Releases. Compare the full proposed change against the last published version. Resolve gaps or conflicting numbers and omit changes already covered or reverted.
- Start at `1.0.0`. Increment the patch for small changes and fixes, the minor for new features or substantial improvements, and the major for fundamental redesigns. Reset all lower numbers to zero. Use the largest applicable bump once per push.
- Prepend the entry below the project heading in `CHANGELOG.md`. Follow the first entry’s format exactly. Use `## Patch X.Y.Z — Month D, YYYY` with the Phoenix release date, a blank line, one short paragraph of one to three sentences, a blank line and a short hyphen list. Leave earlier entries intact.
- Write for visitors in plain language. Use one change per bullet, sentence case and a final period. Start with Added, Updated, Improved, Fixed or Removed. Include only changes shipping in this release.
- Run `node .github/patch-notes.js origin/main` and `node --test tests/*.test.js` before merging. Wait for the required “Validate patch notes” check. Keep that check name stable in the workflow and the GitHub ruleset.
- GitHub Actions creates the `vX.Y.Z` tag and GitHub Release from the new entry at the merged commit. Verify the tag, release text and live Pages deployment. If publication fails, inspect the run and retry the failed job before the next merge. Do not create duplicate releases.

## Physical design

- The handheld is the whole site. Center it in one viewport. Keep the portfolio inside the LCD, including overlays, navigation and scrolling. No external header, page sections, decorative room scene or body scroll.
- Preserve the translucent purple plastic, visible traces, screw heads, reflections, seams, recessed dark bezel, printed branding, status LED and speaker grille. Match the light direction and depth across parts. Ribbed L/R shoulders should emerge from behind the shell and follow its contours.
- Keep landscape at 1.98:1. Keep the current width limits of 93vw, 170dvh and 1460px, with about 13.5% per control rail and 73% for the center. At viewport aspect ratios up to 11/10, use a fixed 1:1.5 portrait shell with the display above the controls. Scale the shoulder keys, rails, Home and Start, menu icons and spacing from the device and LCD dimensions. Keep the selection corners attached to the grid while resizing. Check the compact landscape rules at heights up to 540px. Protect readable type and reachable controls as the device scales.
- Keep coral A upper right and rose B lower left in their existing positions. Each has its own fixed recessed socket. Depress only the cap. Use the same subtle, fixed plus-shaped D-pad recess in both orientations and CSS triangles for the four arrows to avoid emoji rendering. Highlight only the arrow in mint when pressed, without a box. Draw the D-pad as a single continuous molded cross with no seams and a shallow, subtly highlighted thumb dip. Keep the D-pad center anchored and pivot toward the pressed direction with restrained travel (about 9 degrees and 1px). Home and Start press inward through shading and inset shadows. Their labels and positions stay fixed.
- Use original pixel illustrations and crisp edges within the realistic shell. Preserve the contrast between the physical device and the pixel world. Avoid borrowed game characters, generic dashboard cards and decorative effects that compete with the selection.
- Match the portrait bezel to the landscape shadows and corner proportions. Keep an even gap between the bezel and the shell seam along the top and sides.

## Screen sequence and motion

1. Show the short loading sequence on the device for about 1.1 seconds. The animated pixel sunset title reads “Cristian Jeffries”, “INTERACTIVE PORTFOLIO” and “PRESS ANY BUTTON”. Fade in the sunset and stagger the name, subtitle and prompt. Use warm ivory and apricot pixel lettering, plum shadows, two wisps that fade in with the sky and drift independently of the lettering and a pulsing text prompt with pixel arrows. Keep the landscape artwork unchanged. Keep the starter choice and on-screen Quick Access shortcut removed. On the title and screensaver keep the seated robot’s lap and feet planted. Keep the head and chest still between flower cycles while the eyes blink and look around. Reuse the same original pixel sprite for both hands in every pose. Let the flower drift into the short reach. Every 15–30 seconds, animate it picking a dandelion on the viewer’s right, closing its eyes to blow the seeds away and dropping the stem.
2. A normal input enters the launcher. Start or Home on the title opens Quick Access directly. Keep selected projects, résumé download, email, all apps and return to title available there.
3. Dissolve the title into the menu in roughly one second, staggering the icons. A second input can finish the transition. Reserve the landscape for the title and the menu screensaver. After 60 seconds idle on the menu, crossfade into the sunset over 1.25 seconds. Wake on input with a 500ms fade, staggered tiles and the cursor last. A second input finishes the wake without launching an app or losing selection.
4. Give the menu a quiet indigo gradient (#211D3B to #121125), subtle pixel texture and particles. Use #302B52 for active surfaces, mint #78FFD2 and warm white #F4F1FF for contrast. Keep the sliding four-corner cursor, gently dimmed inactive items, short contextual captions and distinct animated icons (folder, keyboard, record, controller, robot and envelope).
5. Reveal sections from the selected tile in about 285ms. Return toward that tile in about 210ms. Slide between project details and use the same short upward slide and fade when entering or leaving Quick Access. Skip the section pixel effect for those transitions. Cancel stale animations on rapid navigation. Respect reduced motion, keep focus visible and leave the final frame usable without animation.

## Navigation and content

- Keep the order Projects, Sound Lab, Music, Games, About, Contact / CV. Use three columns by two rows in landscape and two columns by three rows in portrait. Match directional movement and wrapping to the visible grid.
- Support direct touch, mouse, keyboard, on-device controls and standard gamepads. Keep mappings in sync with README.md. D-pad hold repeats after 350ms at 125ms intervals. Release and cancellation must stop repeat. Keep Tab and native link activation usable. Avoid double actions.
- A activates. B backs out one level and stays put at home. Home returns to the launcher. Start toggles Quick Access except in Sound Lab, where it toggles transport. L/R cycle apps or projects within a detail view. Preserve the selected app, project and action when returning, including after Quick Access and the instrument shortcut to Sound Lab.
- Keep long text reachable inside the LCD. Allow panels to shrink and scroll. Scope detail layout to the correct container. Keep the inner `.projectIntro` distinct from `#app.detail`. Test Pool Cleaner Simulator specifically for text disappearing above the right pane in short landscape.
- Use one project catalog in `main.js`. Games filters that catalog. Keep project art, labels, tools, short summaries, first-person contributions and real media links consistent. Clearly label pending media. Illustrations are concept art. Never imply a playable build is available until linked and tested.
- GenZAI covers the vacation rental calendar, owner app prototypes and gamification spec. Use approved assets and verify launch status before revising claims. Divine Decisions is a six-person ASU GameMaker Studio RPG. Credit Cristian for music, voices and effects. Pool Cleaner Simulator is a Godot prototype. Fishing Game uses HTML and Space Shooter uses PICO-8.
- Give the Circuit Playground Express project room to demonstrate microphone-driven LED hue and brightness and MIDI-to-CV control in VCV Rack. Preserve the KJZZ interview and demo links. Distinguish this instrument from the browser synth.
- Keep the Spotify embed and direct link, working email link and exact résumé filename `Cristian_Jeffries_Resume.pdf`. Avoid autoplay. Start sound on user interaction.

## Sound Lab

- Preserve 16 eighth-note steps at 104 BPM (two bars of 4/4) and ten rows in C major. Top to bottom use C5, B4, A4, G4, F4, E4, D4, C4, B3, A3. Keep the B–C and E–F semitones. Fit all 160 pads within the existing sequencer footprint.
- Light the empty pad backgrounds in the current column. Preserve filled note colors and a separate focus indicator. Avoid playhead underlines. Expose pitch and step labels and pressed state.
- Keep Triangle, Sine, Saw, filter, Clear, Reset and Play/Stop. Switching voices preserves the pattern. Clear empties it. Reset restores the selected preset and filter. Stop playback on exit and when the page is hidden. Avoid duplicate timers and overlapping playback with Spotify.

## Checks before shipping

- Run `node --check` on each changed script. For robot changes run `node --test tests/robot.test.js` to compare against the approved sprite and check both hands and feet through the loop. Keep the reference unchanged unless Cristian approves a redesign. Serve the root locally and inspect the console and asset requests. Check desktop, laptop, phone portrait, short phone landscape, browser zoom and reduced motion.
- Try boot, skip, Quick Access, all six apps, list to detail and back, rapid shoulder changes and waking the idle menu. Check pointer, touch, keyboard and gamepad when available. Verify no stuck button states or clipped content.
- Play and edit a pattern, change voice and filter, clear, reset, switch sections and hide the tab. Confirm silence on exit. Check external demos, Spotify, email destination and résumé download. After publishing, verify the live Pages URL and any changed assets.
