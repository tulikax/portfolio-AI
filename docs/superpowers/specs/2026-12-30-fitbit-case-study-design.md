# Rep counter case study: design

**Refocused 2026-12-30.** The Fitbit app became Google Health on 19 May 2026, so the phone redesign no longer leads. The case study is now the watch rep counter. The phone screens sit on one card at the end, marked out of date. The page is still at `/studio/fitbit`.

**Why.** A personal side project whose screens are the point. The page has to show them large, with little text around them, and never imply client work.

**Where.** `/studio/fitbit`, plus a tile on the bento board. Branch `feature/fitbit-case-study`, from `feature/studio-bento`.

## Approaches

- **A. Existing card deck, screens fill the card (chosen).** Same navigation as the other case studies. Screens are smaller at rest, so each one enlarges on click.
- **B. Scrolling bento wall.** Bigger screens, but a new template that behaves unlike its siblings.

## Cards

Overview, The gap, Set up, Count, Leg day, Review, Edge cases, What I'd test, Earlier work.

## Behaviour

- `CaseSlide.screens` lays a card out as one line of text above a row of screens. With `stats` as well, the card keeps the usual text-left split.
- Screens size themselves to the card, by height or by width, whichever runs out first. Below 900px the row scrolls sideways.
- Clicking a screen opens it large with its design notes. Arrow keys move between screens, Escape closes.

## Live watches

- The nine watch faces run as components (`case/watch/`), not images. Each opens on its own state, loops until touched, then carries the workout on: pick, set weight, count, celebrate, correct, set summary, vitals, rest, log, summary, PR badge.
- Review is one guided watch too: sets, summary, PR badge.
- Edge cases have their own card, picked from a list of problems: strap slips, half rep, phone out of range, low battery. All but the first are new designs. Each keeps the set and offers one way out; saving power really does drop heart rate from the faces that follow.
- The Count card is one watch that plays through a whole set, with four numbered directions beside it. Picking a step jumps there; touching the watch takes over from the loop.
- Leg day covers lifts the wrist can't feel. Squats count as normal. On a leg press or leg curl the watch says so and offers "Pace me" (one buzz per rep, so the buzzes are the count) or "I'll count" (it times the set, fills in the target and waits to be confirmed).
- Counting from a phone in the pocket was tried first and dropped: it depends on having a phone, a pocket and the right clothes. Lifting to a buzz is untested, and "What I'd test" says so.
- Every screen but the first has a Back button under the watch. It undoes what the screen had done: leaving rest takes the logged set out again, and going back to a set restarts it.
- Screens sit in a drawn watch (strap, body, crown), generic on purpose. It is CSS, so the screen inside stays live. On wide screens a guided watch takes the card's full height, with the title and steps beside it.
- Set up is one guided watch too: session, exercise, weight.
- Every other watch has a one-line direction underneath that changes with its state.
- Numbers roll and fade. Faces slide forward and back, and flip for the set summary to vitals and for the PR.
- A finished set buzzes (a shake, with marks either side of the watch) and celebrates for two seconds. The count can then be corrected before a summary of the set (reps against target, weight, total lifted), which flips to pulse and breathing (brpm, breaths per minute). Correcting the count stops it moving on by itself.
- Wrist lost plays from rep 0 to the freeze at 3, then loops until confirmed.
- Lists scroll and shrink at the edges. The weight and rep dials turn with the wheel, the arrow keys or a tap. Neither moves the deck.
- Moving faces have a pause button, and reduced motion starts them paused.
- "New session" opens an exercise picker. That, the set summary, the vitals face and the PR badge are not in the original designs.
- Watches enlarge from the control beneath them, since a tap belongs to the watch.

## Content rules

- Copy comes from Tulika's own draft: casual, still taken seriously.
- Says "side project" and "not affiliated with Fitbit or Google". No outcome metrics, because nothing shipped.
- The only outside claims are the Google Health change (Google's help centre) and Garmin's warning that leg exercises may not be counted (Lily 2 manual). Neither says what Pixel Watch can do today: the one source found was a third-party guide.
- Screens are exports of the "Fitbit redesign canvas" with small data errors corrected. They live in the repo as WebP, not on Cloudinary.

## Page layout: story, not deck

The card deck was dropped for this page because paging through slides got in the way. `layout: 'story'` in `fitbit.ts` renders `CaseStory.tsx` instead: one normally scrolling page of scenes. Each scene (`WatchScene.tsx`) has its own live watch pinned beside the text (above it on phones), on the right in one scene and on the left in the next. `scenes` counts the slides in each. Only the watch being read runs, and each chapter starts it from its first step. What I'd test and the earlier phone screens come after.

The section scroller moves between themes (Context, Problem, Design, Reflection). The chapter tabs above the watch were removed: with a watch per scene, they no longer controlled anything the page didn't show.

The earlier work shows four phone screens, not eight, since they are out of date and shouldn't outweigh the watch.
