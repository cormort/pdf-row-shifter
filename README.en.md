# PDF Row Repagination

*[中文說明](README.md)*

Adjust where a PDF table's page breaks fall, straight in the browser, without re-laying out the
original. A single HTML file — open it and it works.

**What it is for**: **one continuous table** inside a PDF — deciding which rows land on which page.
**What it is not for**: a whole 10-K, annual report or other multi-section document (there is no
single table to repaginate; it flattens into thousands of meaningless "rows"). The start screen and
the drop area's tooltip both say so.

**Live version**: https://cormort.github.io/pdf-row-shifter/

The interface ships in Traditional Chinese and English; press **EN / 中文** in the toolbar to switch.
The choice is remembered in `localStorage`.

## Features

- **Start screen**: a full-page drop zone that leads with **what the tool is and is not for**
  (repaginating one continuous table; not for whole 10-Ks, annual reports or other multi-section
  documents), with the full conditions in a tooltip on the drop area. Drag a PDF in, or click to pick a file. A failed load
  returns here and says why (not a PDF, corrupt file, no data rows found), so you never have to go
  looking elsewhere for the error. Nothing is uploaded; everything runs in the local browser.

- **Original layout preserved**: text and rules are extracted with pdf.js and absolutely positioned
  at their original coordinates — top/bottom rules, column rules and headers never move.
- **Repagination**: `↓ Push last row down` / `↑ Pull first row up`, or drag any row to a new position.
- **Groups**: click a start row, Shift-click an end row, group them, and they move as one and are
  never split by a page break (for project names that wrap across lines).
- **Automatic leading**: rows on every page but the last are spread evenly down to the bottom of the
  table body, so removing or inserting rows never leaves an odd gap at the foot; when overfull they
  compress proportionally and never cross the bottom rule. With "even row height" on, the last page
  goes no wider than the page before it, so a handful of leftover rows is not stretched over a full sheet.
- **Spreads**: tick it and odd pages (left half) plus even pages (right half) are edited as one
  layout, then split back into two A4 sheets at print time, with page numbers renumbered per side.
- **Footnotes**: detected and lifted out automatically, so they never take part in pagination as data
  rows. The block on the source file's last page follows the end of the table and is drawn on the
  last page; notes on other pages stay where they are on their own page. On the last page the block is
  **anchored onto the other pages' bottom rule**: the bottom edge of the last note line lines up with
  that rule, and the rule is then pulled up from the top of the notes — i.e. *bottom rule = the other
  pages' bottom rule − the height of all the note lines*. Where the source's own last-page rule sits no
  longer decides anything, so every document's notes land in the same band; re-wrapping notes into a
  taller block only pushes the rule further up instead of running off the paper. "Note offset" is now a
  fine nudge of the whole block (default 0).
- **Re-wrap notes**: re-breaks only the footnote items whose text you edited — each item number becomes
  its own entry, continuation lines align after the number, and text reaching the right edge of a
  half-page continues on the next half-page. Untouched items are carried over from the source verbatim,
  right down to the source's line ends.
- **Sink totals to bottom rule (on by default)**: when the last page is not full, the trailing run of
  total rows sinks as a block onto the bottom rule and the gap is left in the middle; on the last page
  the rule's position comes from the footnote block, so the total row ends up right above it. How much
  clearance it keeps is set by "Gap above rule" (default: half a row height — about 9pt in these
  government tables; flush against the bottom margin is only 2pt, with the text almost touching the
  line; 0 keeps the bottom margin only). Every other row keeps its position and leading (unlike
  "even row height", which stretches the whole page).
- **In-place editing**: double-click any cell to edit, Enter to keep, Esc to discard.
- **Free edit**: no rows, no pagination — the whole document laid out flat, with text boxes and lines
  you can drag, resize and restyle. Ticking it **takes over the layout currently on screen** (page
  breaks, row heights and notes are already accounted for) rather than re-reading the source, so the
  workflow "get the pagination right → go into free edit to touch up → print" works. "Save" writes
  the result to `.json`; drop it back in to keep editing — the `.json` carries both text and lines,
  so the original PDF is not needed.
- **Align**: ⌥ (Option) click to select cells, then left / centre / right / distribute horizontally /
  centre between column rules.
- **Undo / Redo**: ⌘Z, ⇧⌘Z (Ctrl+Z, Ctrl+Shift+Z on Windows). The key labels in the interface switch
  by platform automatically. Table mode and free edit share the
  same toolbar buttons, each undoing its own actions.
- **Side panel**: sections collapse (remembered in `localStorage`); the rarely touched "Layout" and
  "Find & check" start collapsed, and fields that do not apply right now stay hidden.
- **Faithful reproduction**: the source file's bold, font family (Chinese in a gothic face, numbers in
  Times) and rule widths are kept; text is positioned from a measured baseline and corrected against
  the source widths, so it never runs over a column rule.
- **Mixed page sizes**: when one file mixes portrait and landscape, layout and printing use whichever
  size most pages have, and the status bar says so. (It previously used whatever the last page of the
  read loop left behind — only page 4 of Apple's FY24 Q4 statements is landscape, which put the whole
  document on landscape paper and broke printing.)
- **Text outside the clip**: a source file sometimes draws a whole sentence on the left half and
  lets the page edge clip the right part off — that is how footnotes, and column headers, that
  span the fold are made. pdf.js extracts text without honouring the clip, so those invisible
  fragments survive and land right on top of the right half's own text once the spread is
  merged. Text past the page's right edge never prints in the source, so it is dropped on
  extraction — notes and headers alike. To find files that exercise this path, run
  `python3 _fixtures/clipscan.py [-v] *.pdf`, which lists every word past the page width.
- **Copy diagnostics**: copies this file's structural stats (pages, paper size, rule counts,
  `noFrame`, row and note counts…) as one line to paste into a bug report. **Numbers only, no
  document content** — everything runs locally and nothing is uploaded, and this is what can be
  collected without changing that.
- **Output**: the browser's "Print / Save as PDF", with the paper size taken from the source PDF and
  no margins.

## Platforms

Chrome / Edge on macOS and Windows. Windows usually already has the Microsoft JhengHei and Times New
Roman these official forms were set in, so reproduction is closer; if the machine lacks the fonts, the
program measures the actual glyph widths and corrects for them — the layout (column rules,
pagination, baselines) still lines up, only the letterforms differ.

## Test material

`_fixtures/` holds the English financial-report samples and the check scripts: `selfcheck.py`
verifies the samples themselves, `clipscan.py` scans for text drawn outside the page. How to run
them and what to install (`pdfminer.six`, poppler’s `pdftotext`) is in
[`_fixtures/README.md`](_fixtures/README.md).

## Detecting the rules: what has to hold for the lines to come out right

The rules are reconstructed by hand, following the CTM through pdf.js's operator list. This was
verified against 13 real official forms (rasterising each page at 4×, scanning out dark full-width bands as
ground truth, then comparing every extracted line's position / length / thickness). All of the
following must hold:

| Condition | Explanation | Measured |
|---|---|---|
| The line is a horizontal / vertical `lineTo` or a flat rectangle | Diagonals and curves are discarded | 0 diagonals across 13 files |
| The line width is read correctly | With no `setLineWidth`, use the PDF spec default of **1.0**; an explicit `w 0` is a hairline and only that counts as 0.5 | see below |
| Line width is saved and restored with `q`/`Q` | Line width is part of the graphics state; saving only the CTM leaks the inner width outward | fixed |
| Keep only lengths > 2pt | Filters out marker dots | 0 lines wrongly dropped |
| A fill brighter than 230 is not a line | Too light to see means it was never drawn | 174 dropped per page in Apple's FY24 Q4 |
| A path followed by `clip` / `endPath` is not a line | That is a clipping region and is never painted | 1,427 per page in Apple's file |
| A rectangle counts as a line only if its short side is ≤ 4pt | Both sides > 4 means a filled block, discarded | 34 filled blocks dropped (44×17, 143×16), all fills |
| Merge only when thicknesses touch / overlap and the lengths intersect | Two touching 1pt lines merge into one 2pt line | assumes the width is correct |
| A spanning line must cover 90% of the table width | Used to pin down the top/bottom rules and the header cut | held for all 13 files; the fallback was never used |
| Deciding "is this a table at all" needs a horizontal over 80% of the page width | Below that, the borderless path is taken | see below |

**A line you cannot see is not a line**: rules in these PDFs are filled flat rectangles, and a source
can paint the same spot twice — Apple's FY24 Q4 statements put 126 pairs of 3.6×14pt rectangles per
page at `239,239,239` and `255,255,255`, both invisible on white paper (rasterise the page and that
column has 0 dark pixels out of 8,869 sampled). Without reading the colour they stack row by row into
a solid black bar that is not in the original. Tracking `setFillRGBColor` (saved and restored with
`q`/`Q`) and rejecting fills at 230 or brighter takes that page from 248 extracted lines to 74, and
from 126 verticals to 0, matching the source. Only 78 of the file's filled paths are actually black.
The 13 Chinese files draw in black and are unchanged file by file.

**The "is this a table" threshold is 80% of the page width, not 50%**: measured across the corpus,
genuine top/bottom rules run 85–92% of the page width (91.9% across the 13 Chinese files, 90.2% in
the English fixtures, 85.3% in NVIDIA's release), while a US filing's "underline beneath the totals"
is 60.4% (Apple FY24 Q4). The threshold used to be 50%, which was only ever meant to reject a body
page's single short underline (24% when measured); once page size became a majority vote, `pageW`
dropped from 792 to 612 and those 60% total-underlines cleared the 50% bar, so Apple's file was
misread as a table — `topY` landed on a totals rule and real data rows ("iPad", "Total net sales")
were classified as footnotes. At 80% both sides have margin.

**The rule baseline comes from the first page that actually has rules**, not from page one: a cover
or contents page without rules made the whole file count as borderless, which switches footnote
detection off entirely (it is gated on `!noFrame`). When page one does have rules, that is still what
gets picked, and all 13 Chinese files are unchanged.

**Rules are per page, not one set for the whole document**: originally only the first page's set was
read and the same coordinates drawn on every page. Open a spread in single-page mode and the two
halves' column rules are simply different (`OF-08-基金`: left half 254/368/473/577, right half
135/240/345/450), so all of the right half's text landed in the wrong cells. Rules are now grouped by
the "x positions of the long verticals crossing the table body"; pages in the same group share one
set and each page takes its own:

- An ordinary continuous table has only one fingerprint → everything shares the first page's set →
  behaviour completely unchanged
- The fingerprint takes only long verticals, deduplicated and sorted: `固資成本效益` has short
  in-cell separators on every row and a different count per page, so using every vertical as the
  fingerprint would produce one set per page and the source's 783–788 jitter in the bottom rule would
  hop across all 28 pages
- With an odd page count in spread mode (`長債`, 3 pages), the last spread only has source
  rules on its left half; a half with no rules falls back to the first spread, otherwise that sheet
  would come out blank

"Centre between column rules" now uses that page's rules too. 13 files × single-page/spread = 26
page-by-page comparisons (a full coordinate fingerprint per line): in spread mode 12/13 files
identical; in single-page mode the even pages of 6 spreads were corrected and 4 files were identical.

**A trap we walked into**: some files (e.g. `03-參考-OF-01-主要營運`) contain no
`setLineWidth` at all. Treating the default width as 0.5 means the thickness ranges never touch during
merging, so a 2pt top/bottom rule splits into two 1pt lines, `spanning()` emits duplicate y values
(89 and 90, 800 and 801), and the table body's lower bound ends up 1pt off. With the default at 1.0,
line positions and thicknesses for all 13 files match the rasterised ground truth.

## Row splitting: Chinese and numeric baselines in one row are not level

In a PDF, the Chinese (JhengHei) and the numbers (Times) in one row are often several points apart;
`03-參考-OF-03-用人費用` measures **3.26pt** with the Chinese lower. The original fixed
3pt split threshold cut one row into two on such files: the median row height collapsed from 22pt to
3.3pt and the whole table was crushed against the top of the page with rows overprinting each other.

The threshold became **`max(3pt, 0.5 × font size)`**: half a font size is far less than the leading
(which is at least one font size), so it still separates real line breaks while re-joining the Chinese
and numbers of one row. The original baseline offset within a row is preserved and scales
proportionally as rows compress. Measured across 13 files:

- `用人費用`: 58 rows / 3.3pt leading → **29 rows / 22pt leading**
- `OF-08-基金`: 42 rows → **25 rows / 25pt leading**
- Scattered mis-splits in `長債`, `綜計-OF-01` and `員工人數` were fixed too; all other
  files were unchanged.

What was verified (13 files × single-page/spread): row counts and leading, **text-overlap detection**
(text blocks on different rows must not overlap vertically where they intersect horizontally), and
**font reproduction** (the bold and serif glyph counts must exactly match the source's embedded
fonts). Bold / serif matched 10/10 exactly; overlap was zero in 18/20 — the two non-zero cases come from
forcing "spread" on a continuation-style PDF, where it does not apply in the first place.

## Footnotes: the bottom rule cannot separate them

Footnotes often **straddle the bottom rule** — the first line or two above it, the continuation below.
Judging by the rule alone leaves the lines above it in the table body as data rows while the ones
below move to the last page, tearing a large gap in between (`03-參考-OF-05-固資來源`
shows it most clearly).

The heuristic became content-anchored: on a given page, a line starting with 註／附註／說明 ("note",
"footnote", "explanation") — restricted to the lower part of the page, `y > page height × 0.6` — starts
a footnote block that runs to the foot of the page. Across all 13 files such a line is always that
page's last block with no data rows after it, so no data is swallowed.

English documents use a second set of anchors, enabled **only when the file contains no Chinese at
all** — with any Chinese present the original rule above applies unchanged, so Chinese files take the
identical code path they did before this existed.

The English anchors are only `Note:`, `Notes:`, `Source:` and `See/The accompanying notes…`.

**`(1)`, `(a)`, a bare `*` and `†` are deliberately not anchors, and there is no upward extension from
the anchor** — both were built and then withdrawn when a real file broke them. "Everything below the
anchor is a note" is a property of Chinese official forms (it holds across all 13), but a US earnings
release can run "table 1 → table 1's footnote → table 2" down one page. Measured on NVIDIA's FY26 Q3
release: with `(A)`/`(B)` accepted as anchors, the whole table following them on page 8, plus page 9's
Q4 outlook table and the About NVIDIA section, were all swallowed as notes (376 rows → 344). Supporting
that layout means being able to tell where a note block *ends*, and there is not enough real material
to draw that line yet — better to under-detect than to eat data.

For `Note:`, `Notes:` and `Source:` the **colon or full stop is required**: `Notes payable to …` is a genuine data row in plenty of
financial tables, and without that constraint everything from it down would be swallowed as a note.
The Chinese 註 is rare enough as a row opener that it needs no such guard.

Verified against 7 English fixtures: 6 of them (10-K primary statement, sell-side research table,
earnings deck, symbol footnotes, mixed, and a no-footnote control) matched word for word on note text
and exactly on data row counts, with none of the trap rows swallowed. The 7th (a 10-K lookalike whose
note block opens with `(1)`) picks up only the closing `See accompanying…` line — a known, deliberate
trade-off, see above. The 13 Chinese files show zero change in either mode, and NVIDIA's FY26 Q3
release is byte-identical to before English support existed (376 rows / 0 notes).

**Why not a global y band**: the notes' y positions look fixed, but the note bands of
`OF-06-固資成本效益` (notes start at 712.8) and `OF-07-長債` (690) contain hundreds
of genuine data rows, and a global cut would delete them too. The anchor has to be judged per page.

**The bottom rule must be measured per page**: when the last page is not full, source files often pull
the bottom rule up to make room for the notes below it (`03-參考表-01-OF-08-基金-1150812`: 736.5 on
the last page, 800.5 on the first). Judging by the first page's rule alone puts the whole note block
"above" the bottom rule, recoverable only through the 註 anchor — and in single-page mode the half
without the word 註 stays in the data rows entirely. Each page now measures its own bottom rule (only
accepting one higher than the first page's; pages with no full-width line keep the first page's value,
so it is never worse than before). The layout still uses the first page's `bottomY` throughout and
draws the same coordinates on every page. 26 comparisons (13 files × single-page/spread): 24
identical; in `OF-06-固資成本效益` (single-page 839→834 rows) and both versions of
`OF-08-基金` (single-page 97→94 rows), 8 note continuation lines moved from data rows back into the
notes, and no data row was swallowed.

**Notes stay on their own page**: opening a spread in single-page mode leaves the two halves' notes as
the left and right halves of the same sentences, with different content, so collecting them all into
one block on the last page piles them on top of each other (`用人費用`,
`固資來源`, `固資成本效益` and `OF-08-基金` all do this). Notes now follow their own
page; only the block on the source's last page is the table's footnote and follows the end of the
table, and "note offset" moves only that block. The layout's lower bound on a page with notes is
pulled up above them too (previously only on the last page), so rows cannot ride over them. Across 26
comparisons the row counts were entirely unchanged with no text overlap anywhere, and 6 corrections
(all in single-page mode): the front-half notes of `用人費用`, `固資來源`,
`固資成本效益` ×2 and `OF-08-基金` ×2 are no longer moved to the last page. One behaviour
change: `綜計-OF-01`'s note is on page 1 of the source (9 pages total) and now stays on page 1
instead of moving to the last page.

**The last page's bottom rule comes from the footnote block; other pages keep the source's own raised
rule.** The rule is raised to make room for the notes below it, so drawing the first page's rule on
every page boxes the notes inside the table (`固資成本效益`: notes 82pt above the bottom rule,
`OF-08-基金`: 62pt).

The last page (and the last spread in spread mode) is now computed from the notes themselves: the whole
block is anchored onto the other pages' bottom rule (`bottomY`, the first page's rule), the bottom edge
of the last note line flush with it, and the rule lands at `bottomY − block height` (= the height of all
the note lines). Every document's notes therefore sit in the same band, their bottom edge flush with the
other pages' rule, so a printed or flipped spread no longer runs high on one version and low on the next.
Where the source's own last-page rule sat is no longer the deciding factor — raised too far and the notes
float in mid-air, misaligned with the other pages; raised too little (or the notes grew after an edit or
a re-wrap) and they run off the paper. Computing from the notes means a taller re-wrapped block simply
pushes the rule further up. "Note offset" nudges the whole block a few points (default 0) and the rule
follows it, so the two never separate.

Other pages that carry notes (only possible when a spread file is opened in single-page mode) keep the
rule the source raised for them. Three conditions must all hold, otherwise nothing changes:

| Condition | What it blocks |
|---|---|
| The rule moves up by more than half a row height | `長債`'s last-page rule is only 1pt above the first page's (a line merged from two 1pt strokes, whose centre drifts), and its notes were already inside the frame |
| The whole note block falls below the new rule | With notes above it, raising the rule only runs the rule through the middle of them |
| The page's rows still fit at the minimum row height | The user has pushed rows in — `OF-08-基金`'s last page at 43 rows sends the rule back to 801, and undo pulls it back to 737 |

Raising the rule is **all or nothing** — half-raised looks worse than not raised. The decision uses a
trial re-layout after raising, not "how much is left after laying out at the original leading": the
notes push rows up anyway, so judging at the original leading falsely reports that they do not fit
(pages 27 and 28 of `固資成本效益` in single-page mode did exactly this, one raised and one
not, which read as two different tables).

26 page-by-page comparisons (line positions / row text bottoms / note tops): 22 entirely unchanged, 4
expected changes, all in single-page mode — page 3 of both `OF-08-基金` versions (799.5 → 735.8) and
pages 27–28 of both `固資成本效益` files (786 → 702), with the notes fully below the rule and
the rows fully above it. Zero differences in spread mode.

The last page's layout lower bound comes from a single `botLimit`: the bottom rule by default. On the
last page the notes are anchored below the rule, so nothing backs off; on other pages the bound backs
off by one original row height if the notes ride above the rule. Even row height, last-page original
leading and sink-totals-to-bottom-rule all share that one bound and cannot fight each other.

26 verifications: no 註 line left among the data, both halves of every spread carrying the same rows,
and the last row within bounds under all three layout modes; files without notes are entirely
unchanged in row count and layout.

## Re-wrapping notes: the line breaks are baked into the source

A note is a run of absolutely positioned fragments whose line breaks came from the source file, so
after you double-click and edit the text, the following text does not reflow — it overlaps the next
fragment or leaves a hole. `Re-wrap notes` re-breaks **only the item whose text you edited**:

- **Untouched items are left alone**: the whole item is carried over from the source, including its
  segment widths (`data-w`, which compresses each line back to the width the source printed) and each
  fragment's own baseline. The reason is that re-wrapping measures widths with the local font, not the
  one the source used to set that line, so re-wrapping everything drags the untouched line ends along
  with it. Measured on `OF-05 固資來源` (spread mode), changing one number (`889,563` → `890,123`):
  the old version re-wrapped the whole block and moved the 「 that starts line 4 of the source onto the
  end of line 3, with all four lines losing their source widths; re-wrapping only item 1 leaves item 2
  (two lines, including that 「) byte-identical to the source.
- **Split on item numbers**: `1.` `2.` are separate fragments in the source, used both to split the
  items and to pick up the two indents ("number column" and "body column"); an item number glued to its
  text (`2.本年度…`) derives the body column from the width of the number itself, not from the
  continuation fragment that happens to sit to its right on the same line
- **Flow across pages**: a spread's note is one line running across both sheets by design, so text
  reaching the right edge of a half-page continues on the next half-page
- **CJK line-break rules**: a closing mark (`,` `。` `、` `）` `】` …) never starts a line — if it does
  not fit it hangs at the end of the previous one; an opening mark (`「` `（` `【` …) never ends a line —
  it is carried to the next line with the following text. Tested on a synthetic string repeated 30
  times: zero violations at the breaks
- **Numbers are not split**: a run like `235,229` is one token; only Chinese breaks per character
- **Width measurement**: measured with a hidden `.seg` whose font and fallback match the screen, and
  removed from the DOM immediately after — an element parked outside the layout still counts toward
  the page width, and Chrome would then shrink the whole document at print time to fit it
- **Height changes push downwards**: when an item grows or shrinks, the items below it shift as whole
  blocks, and the last page's bottom rule (= the footnote block's height) is recomputed with them

Two traps found in testing: **not every note spans both pages** (`長債`'s note occupies only
the left half, and spreading it to two page widths crushes 8 lines into 4), so the source is inspected to
see how many half-pages the note actually reaches; and **some notes are wider than the table**
(`固資成本效益` reaches 604 while the rules stop at 577), so the right edge is the greater of
the rule position and the original note width, otherwise the text is squeezed and gains a line for
nothing.

8 files with notes × single-page/spread = 16 runs: text identical character for character, line counts
unchanged, no overflow past the right edge, and "0 glyphs clipped by rules" after re-wrapping. Opening
a spread in single-page mode is blocked — each note there is only the left or right half of a
sentence, and joining them is gibberish.

**The cost, now confined to the item you edited**: re-wrapped text uses local font widths rather than
the source's `data-w`, so its line ends sit slightly differently from the source (`註：1.` measured
about 1.3pt out) and results differ slightly between operating systems. Items you did not edit, and
notes you never re-wrapped, are entirely unaffected — the source's widths and coordinates stay.

## Free edit: the two modes have different data structures

Normal mode is `rows` / `units` / `breaks` (rows split, pages split); free edit is `fpages[]` (text
boxes and lines flattened per page). Neither can reuse the other, so switching modes used to re-read
the source file — and the pagination and row heights you had set were thrown away.

It now **takes over the layout already drawn on screen** when entering free edit: it reads the DOM,
where every `.seg`'s `left` / `top` is already in points — what you see is what you get, with no need to
redo `render()`'s arithmetic (row height, translation, centring). Table-body text is nested in a
`.row` with a `top` relative to the row, so the row's own position is added; `top` is the top of the
glyph box, so `baseOff` is added back to make it a baseline when writing to `fpages`. In spread mode a
half-page is one sheet, so flattening gives exactly what prints.

Measured (same file, with pagination and note offset changed): after entering free edit **every text
segment matches in position and content, segment by segment**; 2 of 36 lines differ by 1px in end
extension — a line's thickness axis snaps to whole pixels, and a half-page's coordinates restart from
`x+595` (595pt = 793.33px, not an integer), so rounding lands one step apart. Normal mode is entirely
unchanged across 26 page-by-page comparisons.

**Leaving free edit still re-reads the source** (with the existing confirmation) — free edit is meant
to be the last step before printing. A document restored from `.json` has no original PDF, so it is
blocked with a message.

## Limitations

- Needs a network connection (pdf.js loads from a CDN).
- After free editing you cannot switch back to normal mode and keep pushing rows (it re-reads the
  source). Use "Save" to keep the work as `.json`.
- Text-based PDFs only; scans have no text layer.
- Editing works on the PDF's own text fragments; a title with letter-spacing is one fragment per
  character in the source and has to be edited character by character.
- Rule detection assumes the table has full-width top and bottom rules (the threshold is over 80% of
  the page width); unusual layouts may need adjustment.
- Documents mixing Chinese and English take the Chinese footnote rules. The English-only anchors are
  gated on "no Chinese anywhere in the file", which is what keeps Chinese files byte-identical to
  before that code existed.
- A page laid out as "table 1 → table 1's footnote → table 2" (common in US earnings releases) does
  not get its notes detected. Only `Note:`, `Notes:`, `Source:` and `See accompanying notes…` are
  anchors, and a note block always runs to the foot of the page — see item 1 under *Where the
  diagnosis went wrong*.
- A note block opening with `(1)`, `(a)` or a bare `*` (common in real 10-Ks) only picks up the
  closing `See accompanying…` line; the rows above it stay data. Deliberately not widened, same
  reason.
- **Most US financial documents have no full-width rules at all, so they take the "borderless" path.**
  Measured on four official files (Apple's FY24 Q4 consolidated statements, NVIDIA's FY26 10-K,
  NVIDIA's FY26 Q3 release, and the US Treasury's FRUSG 2024): **three** of them have 0–1 full-width
  horizontals — US tables use short underlines beneath column groups and totals rather than a box.
  Footnote detection is gated on `!noFrame`, so those three never reach the note logic at all, and the
  93-page 10-K flattens into 3,632 meaningless "rows". Such documents are outside what this tool is
  for (a single continuous table); it now at least says so in the status bar.
- When one file holds several tables with different columns (e.g. `綜計-OF-01` contains 4), rules
  are drawn per page, but **rows cannot be pushed across tables** — text x positions do not follow the
  new table, so a pushed row lands in the wrong columns. Split out a single table first.
- Outside spread mode, a footnote continuation landing on the half without the anchor word (註 /
  `Note:`) (e.g. the right
  half of `OF-05-固資來源`) stays among the data rows. Spread mode does not have this
  problem — the halves merge by y, so the continuation and "註：" are on the same row.

## Where the diagnosis went wrong

A few wrong turns while fixing the above, recorded so they are not repeated. The common thread is
**reading a number instead of looking at the output**.

**1. Synthetic fixtures lure you into over-widening a rule; a real file is the judge.**
To make one synthetic 10-K lookalike pass, `(1)`, `(a)`, `*` and `†` were all added as footnote
anchors, along with "extend the block upward from the anchor". The fixtures went 7/7. Run against the
real NVIDIA FY26 Q3 release: 376 rows → 344, with the whole table following `(A)`/`(B)` on page 8 and
page 9's Q4 outlook table and About NVIDIA section all swallowed as notes. The root cause was
treating a property of Chinese official forms as universal — "everything below the anchor is a note"
holds for all 13 Chinese files, but a US release can run "table 1 → its footnote → table 2" down one
page. Withdrawn.

**2. A relative threshold moves with whatever it is relative to.**
Taking the page size from a majority vote instead of "whatever the read loop's last page left behind"
was correct (only page 4 of Apple's FY24 Q4 statements is landscape, which put the whole document on
landscape paper and broke printing). But once `pageW` was corrected from 792 to 612, the *absolute*
bar in the `pageW × 0.5` "is this a table" test fell from 396 to 306, so Apple's 370pt (60%-wide)
total-underlines cleared it and the file was misread as a table: `topY` landed on a totals rule and
real data rows ("iPad", "Total net sales") were classified as footnotes. Change a quantity others
depend on, and re-verify every judgement that depends on it.

**3. A number moving the way you hoped is not correctness.**
The first signal from the above was `noFrame` flipping from true to false, which nearly got taken as
progress. Only a screenshot showed data rows being filed as notes. When classification logic changes,
look at the output, not just the counts.

**4. Reading the operator list is cheaper than guessing.**
Apple's file rendered two heavy black bars that are not in the original. First guess: white strokes —
that file never emits `setStrokeRGBColor` at all. Second guess: clip paths counted as lines — those
1,427 were already rejected by the existing size test. The real source was fills: the same spot
painted twice, once `239,239,239` and once `255,255,255`, as 3.6×14pt rectangles, 126 pairs per page.
Both guesses cost more time than printing the operator list would have.

## Considered and not done

The following three were evaluated and deliberately left alone; they are recorded here so the
reasoning does not have to be derived again.

**Page height cannot be locked, because height is not a per-page variable.** Every page but the last
ends on the same `fillY` — pages with more rows get smaller row heights, pages with fewer get larger,
but the bottoms align. And `fillY` is computed globally: `bodyTop + (rows on the fullest page - 1) ×
original leading`. Push any page fuller than before and `fillY` moves down, taking **every**
non-final page's row height with it, locked pages included. 🔒 locks page breaks only, not heights.
Making it stable means moving `fillY` out of `relayout()` and computing it once at load (2–3 lines,
remembering to shift it when `padT`/`padB` change), at the cost that a page later packed fuller than
any page in the source compresses to the minimum row height and crosses the rule on its own, instead
of the whole document giving way together as it does now. Recording a separate `fillY` per page would
break the "all pages end level" property of the layout.

**Dragging reorders; it does not move between pages.** `breaks` stores unit indices, and dragging only
changes the order of the `units` array, so a cross-page drag always squeezes one row back. "Push it
across without the next page sending one back" = reorder, then move that break by ±1 (the existing
`move(pi,±1)` logic, about 3 lines; better hung off a modifier key than baked into the default feel).
For now the row tooltip explains the behaviour and points at the push/pull buttons between pages.

**The last page's bottom rule (done: it now comes from the footnote block).** Originally the rule only
followed the `frame` line read from the source, so where the last page's rule ended up was entirely up
to the source — the notes misaligned with the other pages, or ran off the paper once the user edited
the text and re-wrapped. The last page's rule is now always computed from the notes themselves: the
block is anchored on the other pages' bottom rule and the rule lands at `bottomY − block height` (see
above), with "note offset" as a whole-block nudge (default 0). The other half of that request — "the
last page is not full and there is too much white space below", i.e. pulling the rule down to the last
row plus the bottom margin — is still open, and it is mutually exclusive with "sink totals to bottom
rule"; it wants a checkbox rather than a point spinner.

MIT
