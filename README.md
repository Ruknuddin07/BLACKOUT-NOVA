# BLACKOUT · The Final Protocol

**Khuzaima Ruknuddin** · NOVA, Anjuman Institute of Technology and Management, Bhatkal

A shared-screen browser game for up to 14 teams. One host runs the event on a laptop or projector. Teams take turns at the same device, and the scoreboard updates as they play.

![BLACKOUT radar showing the gate and lab](radar.svg)

**[Play BLACKOUT now ↗](https://ruknuddin07.github.io/BLACKOUT-NOVA/)**

## Play locally

Download the repository as a ZIP, extract the folder and open **index.html** in a modern browser. All artwork, scripts and styles are included. No sign-in, build step or server is required.

For a local web server, run `python -m http.server 8000 --bind 127.0.0.1` from this directory and open [localhost](http://127.0.0.1:8000).

## Run an event

1. Open **Teams** and enter one team name per line. For a quick practice session, use the four default teams.
2. Choose a team in the standings. Press **Play sequence**, then repeat the five flashes. Switch teams using **Next team**.
3. Send volunteers to the gate, library, workshop and auditorium. Start the shared 90-minute hunt timer and mark visits as volunteers verify them.
4. Give each team one chance to identify the missing suspect from three clues. Open **Standings** to announce the result and download a text scorecard.

| Round | Scoring | Maximum |
| --- | --- | ---: |
| Signal recall | 4 points per correct position | 20 |
| Campus hunt | 10 points per checkpoint | 40 |
| Final case | One correct accusation | 40 |

Equal scores share a rank. The clock is advisory so the host can record visits reported late.

## How it works

Vanilla JavaScript handles play, timing and rankings. Completed turns and scores are stored in local storage when available. Use one host tab and download the standings before clearing browser data. Storage may behave differently when opening files directly. There is no device sync, player login or backend.

The game is intended for supervised play. Keep the host device with the organiser during the hunt. The case answers are stored locally.

## Tests

With Node.js 22 or later installed, run `node --test test.js`. The rules suite covers team validation, one-attempt scoring, checkpoint corrections, timing, ties and all eight possible cases.

[GitHub profile](https://github.com/Ruknuddin07)
