# Golf meets Guy

A daily doodle golf game for friends, narrated by a manic, over-the-top movie star. Sister game to Homerun Bad Mamajama Slammers. Plain HTML, CSS and JavaScript, no framework, no server.

**Status:** hole 1 of 5 is playable. Holes 2 to 5, the Midnight Hole bonus round and the full-day share card come next.

## Play
Open `index.html` in a browser. Everyone gets the same hole each day (seeded by date). Easy is the default.

- The camera sits behind the golfer while you aim and swing, then follows the ball through the air over the landscape.
- Move the mouse (or arrow keys) to aim. Pick a club (tap it, or Q and E). Each club has its own distance, launch height, run-out and accuracy: low woods run far but clip trees, high wedges stop fast. Set power with the plus and minus buttons or up and down arrows.
- Safe is a normal swing. Rip It (R) adds 15% distance but sprays wider.
- Hold Space for the backswing (it freezes at the top), let go to swing down, then click or press Space when the marker is in the green window. Early hooks left, late slices right.
- On the green you putt; if the ball lands within a few yards of the pin it auto-putts for one more stroke.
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
