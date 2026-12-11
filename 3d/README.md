# The 3D version

`index.html` is a three.js front door to the whole site. Everything readable comes from the main site itself, so nothing is retyped.

## How it works

- `build.sh` runs `build.mjs`, which reads `../index.html` and `../topology/index.html` and writes:
  - `read.html`: the full main page, showing only the section named in the address (`read.html#research`)
  - `topology.html`: the five essays
  - `src/data.json`: section names, papers, jobs, roles, boards and themes used by the 3D scenes
  - `scene.js`: the bundled 3D code
- `src/scene.js` draws the 3D scenes and opens the pages above in the side sheet (bottom sheet on a phone).

**Run `sh build.sh` after any change to the main site's text**, or the 3D version will show the old text.

## Finding your way

- Scrolling, or **Assemble the patient**, builds the figure.
- Every section has a cut-paper object tied to the figure by a string (`OBJ` and `CARDS` in `src/scene.js`). Objects only say what a section is; the strings are decoration.
- Pointing at an object, its name or that part of the figure, or reaching it with Tab, turns the object over to show what the section is. Touch screens have no pointer, so the objects turn over one at a time by themselves; tapping one opens it. The wording is in `SAY` in `src/scene.js`; it is written for the cards, not copied from the site, and never gives counts, because they change.
- In a section, **3D / Both / Text** in the bar chooses what fills the screen.
- The speaker button in the header mutes every sound the 3D page makes, and the choice is remembered on that device. It does not affect Spotify or YouTube players, which have their own volume.
- Opened sections get a tick. Clicking the name at top left returns to the start.

## The eleven stops

| Stop | What you can do | File |
| --- | --- | --- |
| About | Old TV showing the portrait, with picture filters | `src/scene.js` |
| Convergence | Pull the three spheres apart; they spring back | `src/scene.js` |
| Roles | Push a hanging mobile; tap a piece | `src/play/roles.js` |
| Career | Match DNA bases, one position per pair (A, T, G and C keys work), then cut with Cas9 or EcoRI and rejoin with ligase | `src/play/dna.js` |
| INFORMED | Hatch three eggs in an incubator, one per pillar | `src/play/informed.js` |
| Research | Flip a desk card file of every paper, by program | `src/play/research.js` |
| Finance | The valley of death, driven by the page's own sliders | `src/scene.js` |
| Music | Play piano, bass, sax or drums, alone or with a trio | `src/play/music.js`, `src/audio.js` |
| Boards | Turn a round table and pull out a chair | `src/play/boards.js` |
| Topology | A paper relief map with one peak per essay; each opens a toy. The scan, people and mutation toys are illustrations; the survival figures are RASolute 302's, as quoted in the essay | `src/play/topology.js` |
| Contact | Throw a paper plane into a mailbox; **Write a message** opens the site's form | `src/play/contact.js` |

A scene is a function returning `group`, `shot` (size and background) and any of `enter`, `leave`, `frame`, `tap`, `press`, `move`, `release`, `drag`, `hover`, `key`, `tool`. `src/kit.js` holds the shared paper materials. A new essay on the site needs its own peak and toy in `topology.js`; `dna.js` handles up to 18 positions.

## Notes

- The page is marked `noindex` while it is a preview.
- With reduced motion on, nothing drifts or spins. Without WebGL, the page links to the text site.
- The pictures in `src/img/` were made with Krea, except `portrait.webp`, cropped from `../sean-khozin-portrait.jpg`.
