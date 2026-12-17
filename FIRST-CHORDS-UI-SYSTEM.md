# First Chords UI System

This file is the formatting reference for every First Chords objective, Practice, and Strumming screen. New content should use these layers instead of adding one-off card or breakpoint styles.

## Page hierarchy

1. **White tab canvas:** The content area remains white and visually connects to the navy First Chords header with the orange outline.
2. **Tab eyebrow:** Small uppercase orange text names the category, such as `STRUMMING` or `PRACTICE`.
3. **Tab title:** Large navy text names the specific page, such as `Strumming patterns` or `Practice patterns`.
4. **Information disclosure:** The notes row follows the title and uses the shared circular plus/minus control.
5. **Section cards:** Each major concept uses one beige card with an orange top border. Examples are Core Strumming Patterns, 3/4 Strumming Patterns, Sixteenth-Note Patterns, Common Progression Patterns, Custom Patterns, and Requested Patterns.

## Section card hierarchy

Each section card contains:

1. A small uppercase orange section label.
2. A large navy section title.
3. Optional concise supporting text.
4. A section-level plus/minus control when the section can collapse.
5. Numbered expandable rows separated by the standard light beige divider.

## Numbered exercise rows

- Reset numbering inside each major section.
- Use a filled orange number circle at the left.
- Use small uppercase orange text for the exercise group or type.
- Use larger navy text for the exercise-specific name or rhythm.
- Make the entire row clickable.
- Place the plus/minus indicator at the right.
- Use a single horizontal divider between rows. Do not wrap each closed row in its own outlined card.
- Give only the open numbered exercise row a secondary cream tint and soft drop shadow. Keep orange on the small category label and number badge; do not turn the item title orange. Keep section-card headers visually unchanged when their cards expand.
- Place every open numbered exercise panel immediately beneath its row across Objectives, Strumming, Practice, Requested Songs, and Custom Patterns. Inset its left edge, align its right edge with the row, and use a white reading surface to show that it is nested detail.

## Responsive and theme rules

- Keep the desktop chord card two-up, capped at 800px (740px in shorter windows). Below 961px in portrait or 741px in landscape, switch to the existing single-chord view with chord tabs rather than squeezing two columns. Keep normal scrolling. At 1440px and wider, put the chord grid and Practice the Chords Together side by side with matching card heights. The practice section opens when entering the wide layout, without opening an exercise. Keep diagram and row sizes natural. Below that breakpoint, stack the cards and restore the previous practice disclosure state. Keep chord shape notes above the diagram; place the Practice Notes disclosure inside the practice card, before the exercises, at every width.

- Preserve this hierarchy on phone, tablet, and desktop in portrait and landscape orientations.
- Allow type and spacing to scale, but do not change component order or visual meaning at a breakpoint.
- Use theme variables for surface, border, accent, ink, and muted colors. Do not hard-code a theme-specific replacement for these components.
- A section card may become narrower or taller, but its number, label, title, and disclosure control must never overlap or clip.

## Content decisions

- Core 4/4 strumming, 3/4 strumming, and sixteenth-note strumming are separate section cards because they teach different counting systems. Numbering restarts in each card.
- Practice lists First Songs by objective, two common progression patterns, the Custom Chord Progressions builder, and a separate student-request section. First Songs use original practice accompaniments for public-domain tunes and only chords introduced through that objective, including alternate keys.
- Every objective uses one Practice the Chords Together card. Use matching small, muted Chord Pairs and Four-Chord Progressions subheads beneath the main card title. Teach the pairs first, then add the progression section with a muted divider instead of another orange card rule only when a loop applies those changes. Objective 4 has no required loop. Standard and baritone ukulele use one path each.
- Supporting note disclosures use one orange uppercase label only, such as Objective Notes, Practice Notes, Strumming Notes, or How These Patterns Work. Do not add a second title to the collapsed row.
- Objective chord cards retain the same page-level title and notes hierarchy, while their chord diagrams remain the primary card content.
- When a chord has other shapes or variations, place one forward arrow in a fixed-width slot on the chord-title row, immediately before Play. The arrow cycles through the available options without moving; the first chord shown remains the primary chord to learn.
- Continuous down-up strumming is a chord-pair training option. Exclude it from four-chord progressions, first songs, fully customizable progressions, and requested songs.
- Objective 1 Practice Notes contain the compact beat-grid legend: down arrow, up arrow, movement dot, numbered beats, and the `&` subdivision.
- Fully Customizable progressions let each chord last 1–6 beats while the selected strumming pattern continues across chord changes.
- Guitar Objective 3 teaches A, Dm, and F-Alternative. It introduces the manageable F alternative before the full barre lesson.
- Guitar Objective 4 mirrors the existing objective hierarchy and teaches the two movable shape families at fret 2: B/Bm from A/Am and F♯/F♯m from E/Em. It also introduces open B7 next to B. Higher positions and additional chord names are reserved for a future chord library.
- Chord diagrams stay anchored to the real white nut and use a faint fret-3 position marker. Strings receive a tight black depth shadow that runs continuously across the white nut and fretboard, from the same start to the same end as each string. Do not mask or trim the shadow at the nut.
- Chord-card titles contain only the chord name. Full names, shape families, and starting-fret guidance use the smaller subheader row directly below the title.
- Requested songs use a numbered song row followed by indented, numbered part rows. Every part retains its badge, disclosure control, and active-panel treatment, including long chorus progressions.
- Fully Customizable defaults to four short, equal-width ruler-style chord tiles that fill one horizontal row, with a slim add tile at the end. Narrow screens scroll this row instead of wrapping it. Dark gray beat ticks divide the full width of each tile evenly and connect to its equally dark gray outline; there is no horizontal line above the ruler ticks.
- Chord tiles use a navy root name and a small superscript quality. Tapping a tile opens a focused editor with the chromatic root list, the common Major, minor, 7, maj7, add9, and m7 qualities available for that instrument, and the 1–6 beat duration. Include visible Cancel, green Save, and red Delete actions.
- The advanced control row has no enclosing panel: green icon-only Play aligns left, the labeled Strumming button centers, and the labeled Settings button aligns right. Settings contains time signature, count-in, drums, and BPM; drums default on. Strumming defaults to D D-u — u-D-u and contains the optional detailed rhythm-grid toggle.
- Every Follow Along button uses a green outline at rest and fills solid green only while playback is active.
- The detailed rhythm grid stays hidden until the user chooses to show it. Opting into strumming may use additional rows because the user has requested the extra detail. Follow Along actions and active cues use green throughout the app.
- Objective 4 is guitar-specific. Baritone and standard ukulele keep the existing Objective 1–3, Strumming, and Practice navigation.


## Chord-card layout

- Chord cards reuse the existing cream surface, thin dividers, orange chord names, forward variation control, Play/Stop control, and theme colors. They are content-sized rather than height-capped.
- Use one shared header across objectives and instruments. Chord names scale from 29 to 36px with the card's width. Spoken chord-name supporting text is 13px/1.4, bold navy, and normal case. It stays subordinate to the chord name and diagram. The variation control stays 12px after the title, centered with the speaker on the title row. Both controls and chord tabs have a 44px minimum target.
- Let the diagram fill the card's usable width without side columns or arbitrary height limits. Trim only unused SVG margins. At the narrowest card widths, enlarge SVG labels enough to remain readable. Preserve string order, fingering, nut, and frets.
- Objective 1 places TOP/HIGH and BOTTOM/LOW in the existing orange eyebrow treatment (shared `chords-kicker` weight, tracking and color, with its 11px objective-heading size) above and below the diagram, aligned right. Show these on the first row in the two-column view and on the selected card in the single-card view. Later objectives omit this introductory guidance. Standard ukulele labels the A and high-G strings instead of calling its re-entrant G string low.
- The finger key and open/muted key use small, separate theme-colored boxes with one shared left anchor aligned to the nut. On very narrow cards the inset reduces to preserve room for all four finger labels. Keep both keys below the diagram, only in Objective 1. Prefer one row; wrap whole boxes on narrow cards rather than shrinking text. Use 11px legends only on condensed phone views; otherwise keep 12px. Never shrink the legend further or break the four finger labels apart to force a single line.
- The fret-3 position dot sits halfway between its two fret wires and halfway across the strings. Its diameter is approximately one quarter of the fret's length; it stays subordinate to fingering circles.
- Divider placement follows a chord family's visual slot, including alternate shapes, rather than hidden DOM siblings. Selected variations persist when resizing. Portrait phones/tablets use the existing tabbed card view; landscape widths of at least 741px and wider desktops reuse the two-column view.

- Named First Songs live only in the instrument Practice tab, grouped by objective and closed by default. Objectives retain skill and chord-change drills. Active song/exercise sections remain open until Stop so their only transport cannot disappear.

- The finger key and open/muted key form an evenly spaced, centered footnote beneath the chord diagram; both boxes have the same height. Orientation labels use the existing orange eyebrow type above/below the full-width diagram, aligned right.
- Compact chord names share custom-pattern notation: major roots full size; minor `m` ordinary on the baseline with no special quality styling; extensions/qualities such as `7`, `maj7`, and `add9` smaller and raised. Apply to objective chord lists, diagram headings, selector tabs and preview labels. Spoken names remain normal text. Guitar Objective 1 explicitly names Cadd9 rather than C in its heading.

### Transport and practice surfaces
- Shared chord samples and exercise transports use solid green Play and muted-red Stop, with matching icons, captions, accessible names, and pressed states. A chord sample ends automatically; progression and strumming playback loops until Stop or navigation.
- Keep interactive measure grids and inputs white, separate from the warm disclosure header/body palette. Drum switches are soft neutral when off and green when on; the thumb position and accessible state communicate the state without relying only on color.
- Navigating chord selectors/variations, objectives, instrument paths, modules, or closing an active chord preview must stop the outgoing sound so its Stop control cannot disappear while audio continues.

### Compact control alignment review
- Reserve an 86px chord-title column before the variation arrow; changing names does not shift that arrow. Retain the separate right-aligned Play control.
- Place both Objective 1 legend boxes along the bottom with their original inline numbers and names. Both have the same height. Prefer one row; wrap whole boxes when needed on narrow screens, never stack numbers over names. The open-string label is Open.
- Center SVGs within their button bounds and center captions over their individual controls. Drum switch thumbs are vertically centered in both positions.
- Chord-card Play and alternate-shape controls retain 44px hit areas and their fixed columns, with centered 36px rounded-square faces and unchanged centered icons.
- Place exercise controls below their pattern. Keep Tempo, Drums, and Play together as an unbroken cluster. The strumming selector and count-in share the row on wider cards and wrap together above the cluster on narrow cards. Custom progression settings retain their existing builder workflow.
- Chord Play and variation controls are softly rounded squares (10px radius), preserving their existing touch targets and centered glyphs. Card-bottom padding is 6px with no extra footnote-bottom padding.

- Guitar Objective 3: keep the reserved caption row stable and limit visible navy copy to the F introduction and explicitly named barred forms. Keep technical fingering explanations in Notes. F cycles Original, Alt 1, Alt 2, Full; labels describe the next option. In Objectives 2–4, use larger chord-quality superscripts and leave the minor m on the baseline (Bm⁷). Preserve the shared arrow and Play controls.

- Spoken labels name specific chords as E seven, G seven, or B minor seven. Use seventh when discussing the chord type or interval, not when reading the chord symbol aloud.

- Keep one chord-symbol quick-reference table per instrument path, inside the existing collapsed Objective 1 Notes. Use the Quick Definitions style and avoid repeating it in later objectives.
