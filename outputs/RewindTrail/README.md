# RewindTrail

Open **Open RewindTrail.command** on this Mac to run the local website. The review desk uses fictional records. The pilot, contact and guided-demo forms save valid submissions in a local SQLite database. The sign-in page opens a simulated workspace.

## Run and edit

Node 24 or later runs the included build with `npm start`. Visit http://127.0.0.1:4173/. The server binds to loopback. Set `PORT` and `REWINDTRAIL_DATA` to override the port and database folder. The default database lives outside the served directory at `.data/intake.sqlite`. No email delivery or external CRM is configured.

Eleventy 3 generates 23 pages from the templates under `src`. Public media, fonts, JavaScript and styles live under `public/assets`. Run `npm ci` and `npm run build` to rebuild `_site`. The generated HTML also opens directly from disk. Direct-file forms clearly identify preview-only submission.

## Design and motion

The opening moves from a close three-quarter view of the parent roll to a tracking view across both guides, then a wider registered wireframe. One clock controls the seam, camera and copy. Scroll, play or use the three chapter controls. Reduced motion uses separate stills. The homepage passes from the film into a scroll-driven source ruler and a horizontal product gallery on wide screens. Each product has a distinct camera sequence: a plan-view survey, a lateral reel traverse, a side-elevation reversal, and an oblique evidence folio. The camera follows native scroll. Each product’s source controls also work independently. The source-record heading has a live rotating wireframe. Photographic backgrounds carry registered inspection passes, winding motion or projected paper outlines. A shared pause preference persists for the current tab. Hidden scenes stop rendering and reduced motion shows a single frame. The source screenshots on the product pages come from the implemented workbench.

Graphite `#242029` anchors navigation and evidence text. Paper stock `#F4F0E7` carries long reading. Mulberry `#432C3C` marks commercial actions, and its pale tint `#D4C6CF` separates reconciliation. Patina `#B6C6BA` marks reviewed material. Oxide `#A23832` identifies the splice. These are original design choices. The film supplies the metallic range through its lighting. Text, interval marks and solid or dashed lines distinguish rule states.

The industrial research connected aluminum roll surfaces with a red, optically detectable splice. The visual references informed material contrast. [RAL White aluminium](https://www.ral-farben.de/en/colour/ral-classic/ral-9006/9288) · [tesa 4200 product information](https://www.tesa.com/en-sg/files/download/11240369,4,medium-11240369.pdf)

The workbench uses neutral layers for evidence and separate semantic action colors. Status labels supplement color. [IBM Carbon color guidance](https://www.carbondesignsystem.com/building-blocks/foundations/color/overview) · [W3C use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)

## Data and handoff

Decisions persist in the current browser tab. Review a revision again after a ticket changes. Export includes the simulation label, reviewer, versions, confirmed findings, history and the separate open-items list. RT-018 stays unresolved. Session analytics are aggregate counts for fixed event names. Intake data is stored separately. Commercial pricing is a hypothesis. Scoring thresholds, sample permissions and pilot fees require agreement with the buyer.

The photographic material and moving rig were created for RewindTrail. Font license notices accompany the locally served typefaces. Public hosting, live identity, authorized pilot records and email routing require separate configuration.
