# Golf meets Guy

A daily doodle golf game for friends, narrated by a manic, over-the-top movie star. Sister game to Homerun Bad Mamajama Slammers. Plain HTML, CSS and JavaScript, no framework, no server.

**Status:** hole 1 of 5 is playable. Holes 2 to 5, the Midnight Hole bonus round and the full-day share card come next.

## Play
Open `index.html` in a browser. Everyone gets the same hole each day (seeded by date). Easy is the default.

- Move the mouse (or arrow keys) to place the landing circle. Gold is a pure strike, the dashed halo is decent.
- Hold Space for the backswing (it freezes at the top), let go to swing down, then click or press Space when the marker is in the green window. Early hooks left, late slices right.
- `R` toggles Rip It: 15% farther but wilder. On the green the same swing is a putt and timing sets the pace.
- A hole ends at par + 3 strokes. Points: ace 6, eagle 5, birdie 3, par 2, bogey 1, worse 0.
- On phones: tap the big button to wind up, tap again to swing down, tap again to hit.

## Edit
- **Voice lines:** the `V` object at the top of `src/ui.js`. Add more strings to any array.
- **Holes:** `makeHole` in `src/sim.js` (par, length, water, bunkers, trees, wind, Kacper).
- **Difficulty:** `setDiff` in `src/sim.js` (circle size, timing error, wind).
- **Look:** `src/head.html` (CSS) and the draw functions in `src/ui.js`.

## Rebuild
`sh build.sh` glues `src/head.html`, `src/sim.js` and `src/ui.js` into one `index.html`.

## Balance test
`node test/balance.js 60` simulates 2000 holes per level with a bot whose timing error has a 60 ms spread, and prints par-or-better rate and average points. Easy should stay near 70 to 85 percent par or better.

## Hosting
GitHub Pages, from the `main` branch of a public repo, folder `/ (root)`.
