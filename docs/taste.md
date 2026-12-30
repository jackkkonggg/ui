# Taste

How to choose when an interface could be built several reasonable ways. This is the owner's taste for any product.
A product's own look, such as its colours, corners and type, lives in its own guide. For Vega that is
[Vega taste](vega-taste.md).

## One look for one thing

- The same control looks and behaves the same everywhere in a product. Two versions of one thing are a fault, even
  when each is fine alone.
- Where versions differ, keep the one used in most places unless the other has a real reason.
- Never restyle a shared control in one place. If its default is wrong, change the default, so every place gets the fix.
- A fault in one place is a fault in its family. Check its siblings, and every platform.
  Fix all of them in the same change. A list of the places you left is not a fix.
- Question every older copy that a clean-up leaves behind.
- Refine what already works. When a layout is liked, fix the details inside it and leave the rest.

## Leave things out

Show what helps someone decide or act. Leave the rest out, or put it one step away in a menu, a tab or a tooltip.

- Leave out counts, sizes and technical details that change nothing for the reader.
- Leave out a fact that isn't known, with its label.
- Answer the question asked, not everything nearby.
- Offer a choice only when it applies. A feature that is off has no place in the navigation.
- Give one action one place on a screen. Never write a name twice.
- Skip small labels over headings, decorative numbers, and paragraphs that explain the screen.
- Choose for people when the answer is known, and let them change it.
- Mark less. Let what is done fade before adding a badge to what is new.
- Comparing is the exception. In a list made for comparison, show every known fact and let it wrap.

## Space and alignment

- Give a page one biggest thing. Show rank with size, tone and space before adding a line.
- Use one gap for one job on every page: under a heading, between sections, from a title to its tabs. No gap may be
  there that nobody can explain.
- Let content start on one edge, and line a floating panel up with what it belongs to.
- Align what the eye sees, not the boxes. Centre icons and logos on their line at equal visible height. Centre what
  stands in a row.
- Fit a control to its content. When an optional mark is absent, its slot and gap are absent too.
- When space runs out, keep the layout and the words. Move a secondary action into a menu, then show fewer columns.
  A label never wraps inside its button.
- On a phone, make the row the action: a tap does the main thing, a hold opens the rest.
- A button never moves because another one appears.
- Keep words clear of pictures. Anything that must sit on a picture has to survive a white one, a grey one and a dark one.
- Blend a picture into the page with no visible edge.

## Movement and state

- Everything that can be clicked answers: it grows slightly under a mouse and draws in on a press, whole and smoothly.
  The change must be seen to move, not jump.
- Only the part under the pointer answers. What it opened, and structural things such as tabs, keep still.
- Keyboard focus is one ring, whole on every side, in the control's own tone.
- When something is dismissed, it fades, then what was under it slides up into its place.
- Hold the finished layout while data loads, then fade the content in where its placeholder stood, the same way everywhere.
- Never show one thing and swap it for another: text for a logo, an image that appears, goes and appears again.
- Numbers that change while someone watches keep their width, so nothing beside them moves.
- Give one wait one loading mark, the same size in the same place through all its stages.
- What is already on screen stays when a refresh fails.
- Going back returns to the same place.
- Rest the pointer on a name that is cut short and it shows in full. A name that fits has no tooltip.

## Words

- Short labels in sentence case. Name the state or the action, not how to use it.
- An error says what did not happen, in plain words, then the one thing to do about it. Say what is still safe when
  someone might worry. Leave out “please”, blame, and the names of internal services.
- Technical details go in a report that can be copied, and only appear when something failed.
- Never write “Loading…”. Never put a U+2022 bullet in UI text, even as a placeholder,
  a mask or a list marker. Use semantic lists and let password fields mask typed values.
- Separate facts with space or a thin line. In plain text, use a comma or “ | ”.
  Never use a middle dot (U+00B7) as a separator.
- The rule on dots has no exempt places. It covers everything we write: screens, tooltips, window titles, dashboards,
  legends, alerts and messages, sample data, prototypes, retired apps, code comments and documents. Only text we quote, such as a log
  line or a person's own words, stays as it was.
- Round numbers to what matters, and mark a guess as a guess.
- Words are in the sans font. Measurements and codes may be mono on the same line; their capitals must be as tall as the
  words beside them.

## Working with the owner

- Show before building or replacing. Offer a few real options side by side, with realistic content and every state.
- Number the options, say which one you would pick and what it costs. Ask about a look with its picture, and show where
  on the screen it is.
- Take before and after pictures from the running product, on every platform the change touches. Show motion as a recording.
- Build the chosen option exactly, and compare the two before showing it.
- Look at it first: hovered, pressed, focused and disabled, in a narrow window and a wide one, with facts missing and
  work half done. A passing test does not say that two things look alike.
- When a request seems to reverse an earlier decision, say in one sentence what would change and show it first.
- Fix an obvious mismatch without asking, and say so. Ask when two looks are both defensible.
- A settled correction gets a check, so a later clean-up cannot bring the fault back.
- Say plainly what was checked and what nobody has looked at.
- Keep test windows out of the way: silent, unfocused and never over the owner's screen.
