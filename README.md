# Pocketwave CJ-01

[Play the portfolio](https://cristian-jeffries.github.io/pocketwave/) · [Download Cristian’s résumé](https://cristian-jeffries.github.io/pocketwave/Cristian_Jeffries_Resume.pdf) · [Patch notes](CHANGELOG.md) · [GitHub Releases](https://github.com/cristian-jeffries/pocketwave/releases)

I’m Cristian Jeffries, a UI/UX designer, frontend developer and musician. I built Pocketwave as a handheld you can play in a browser. The screen is my portfolio, and the controls work all the way from the title screen to a 16-step synthesizer.

Switch on the handheld using the power switch beside the blinking red light, **P** on a keyboard or Start on a connected gamepad. The light stays red while powered on. Switching off stops playback and keeps your patterns until you reload.

PW plays in full. During CJ Studios, A or B jumps to the shooting star. Wait for the sunset title screen before pressing another button.

**Short on time?** Press **Start** (or **S**) on the sunset title screen for selected projects, my résumé and email. Press **A** to explore all six apps.

## Try a few things

- In **Projects**, open *Interactive Instrument* to see how I connected sound, LEDs and a modular synth. Use the shoulder buttons to browse other projects.
- In **Sound Lab**, press Start to hear the pattern. Choose **+** for a blank track, select a waveform and tap pads to layer notes over the loop. Use the on-screen arrows or L/R to cycle through up to eight tracks without moving the grid cursor. L/R also selects tracks in Mixer. Filter, Clear and Reset affect only the selected track. Reset restores its voice preset and filter.
- In **Mixer**, use − and + for volume, Mute to silence a track or Solo to hear just the soloed tracks. Select a track name for Edit, Duplicate or Delete. Confirm deletion with a second press. B returns to the grid. Start controls playback for all tracks. Your patterns stay available until you reload or close the page.
- In **Games** or **Projects**, open **Chill Fishing** or **SpaceDorito** and choose Play to launch the game in a new tab. **Music** links to my recordings on Spotify. **About** and **Contact / CV** cover my background and how to reach me.

## Controls

L/R wraps within the current screen. On the launcher, use A to open the highlighted app. Music has one Spotify player, so L/R is inactive there.

Click or tap the screen and hardware controls, use a keyboard, or connect a standard gamepad in a supported browser.

| Handheld | Keyboard | Action |
| --- | --- | --- |
| Power | P | Turn the handheld on or off |
| D-pad | Arrow keys | Move the selection |
| A | A, Enter or Space | Open, activate or toggle a pad |
| B | B, Escape or Backspace | Go back |
| L / R | Q / E | Highlight apps, browse projects and games, switch tracks, turn About pages or select shortcuts and contact options |
| Home | Home | Return to the menu, or open Quick Access from the title |
| Start | S | Toggle Quick Access or play and stop Sound Lab |

After a minute on the menu, the sunset screensaver fades in. Press a button or tap the screen to return to your selected app tile. A second press during the fade skips the animation. The screensaver stays off when reduced motion is enabled.

## Run locally

From the repository root, run the following command with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000/). The site uses plain HTML, CSS, Canvas and Web Audio. There’s no build step. Spotify and external demos need an internet connection.

## Where to edit

| File | Purpose |
| --- | --- |
| `index.html` | Handheld structure, display and controls |
| `console.css` | Shell materials, screen layouts, motion and responsive styles |
| `art.js` | Pixel scenery and project illustrations |
| `main.js` | Project descriptions, tools and demo links |
| `synth.js` | Sequencer, sound generation and filter |
| `game.js` | Menus, app screens, navigation, input and transitions |
| `Cristian_Jeffries_Resume.pdf` | Public résumé |

GitHub Actions publishes the site from `main` under `/pocketwave/`. Keep local asset paths relative. See [AGENTS.md](AGENTS.md) for the design decisions and checks to run before publishing.

## Publishing an update

Open a pull request against `main` and prepend one entry to [CHANGELOG.md](CHANGELOG.md). Give the patch a short title naming the main change, summarize it and group bullets under the approved headings in the [patch notes rules](AGENTS.md#patch-notes-and-releases). Include only relevant sections, even for small fixes. To check locally with Node.js, run the following after fetching the latest base branch.

```sh
git fetch origin main
node .github/patch-notes.js origin/main
node --test tests/*.test.js
```

GitHub requires **Validate patch notes** to pass before merging. After the merge, Actions publishes the same notes as a [GitHub Release](https://github.com/cristian-jeffries/pocketwave/releases). The same workflow deploys a temporary copy to GitHub Pages. It appends the release number to the CSS, script and favicon URLs so browsers fetch fresh assets when they load the updated homepage. The homepage itself can remain cached briefly. Keep new public files in the copy list in `.github/prepare-pages.js` and update `tests/pages.test.js` for new asset references.
