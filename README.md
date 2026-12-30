# button-and-broom

![Button & Broom — GRIS Watercolor cover with Ori Spirit, P5 Pop-Noir and Celeste Summit editions below](screenshots/1-cover.jpg)

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/xi-builds/button-and-broom/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/xi-builds/button-and-broom/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Button & Broom** is a complete one-end curling game in the browser: eight stones each, you throw red with the hammer against a rival skip that rehearses every candidate shot with the same physics you face.

- Top-down pebbled sheet with the house, hog line, back line and free-guard-zone rule
- Mouse aim with a predicted curl path, hold-to-charge weight, Q/E handle (in-turn / out-turn)
- Sweeping with visible brush trails and sweepers: the stone runs farther and straighter
- Real scoring: closest stone to the button counts, every stone that beats the opponent's best
- Synthesised WebAudio sound (granite rumble, takeout clack, brush swishes), no files, no network

The HUD runs along the top of the sheet: end and edition at top-left, stones remaining for YOU and RIVAL, the score in the centre, and the hammer marker beside "YOU" showing last-stone advantage.

![Aiming in the Ori Spirit edition](screenshots/2-aim.jpg)
![Takeout in the P5 Pop-Noir edition](screenshots/3-takeout.jpg)
![Final score in the Celeste Summit edition](screenshots/4-score.jpg)

## How to play

Aim with the mouse, hold to charge weight (the white tick is draw weight), release to deliver. While your stone runs, hold the mouse or SPACE to sweep. Closest to the button scores.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
