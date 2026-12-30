# When to Run

An iPhone Home Screen widget that reads the hourly weather forecast and suggests the best time to go for a run today. The widget speaks Polish or English.

## Language

Touch and hold the widget, tap **Edit Widget** and pick **Język / Language**:

- **Auto** (default): Polish on a phone set to Polish, English otherwise.
- **Polski** or **English**: always that language.

All on-screen text, dates, number formats and VoiceOver labels follow the choice. The strings live in the `TEXT` object in `widget.js` (`pl` and `en`), so adding another language means one more entry there, one more choice in `settings.option`, and a line in `textOf` that maps the choice to the entry.

## What it looks like

Preview renders of the widget for Gdynia, Poland, using the MET Norway forecast of 30 December 2026 at about 17:30. On the phone the text uses the system rounded font.

| | Before the run | Marked as run |
| --- | --- | --- |
| Small | <img src="screenshots/small.png" width="180"> | <img src="screenshots/small-done.png" width="180"> |
| Medium | <img src="screenshots/medium.png" width="380"> | <img src="screenshots/medium-done.png" width="380"> |
| Large | <img src="screenshots/large.png" width="380"> | <img src="screenshots/large-done.png" width="380"> |

The widget runs in the widget engine of the Claude app (iOS 26.4+). The code does not run on its own in a browser or in Node. It relies on globals that only this engine provides: `Canvas`, `ZStack`, `Button`, `Icon`, `location`, `fetch` limited to allowed hosts, and the `widget` object.

## Fill in before use

`widget.js` has one spot marked `<fill-me>`: the fallback location, used when the phone does not provide its own.

```js
// <fill-me>: the fallback place, used when the phone gives no location (see README, "Fill in before use")
const HOME = { name: "<fill-me>", lat: <fill-me>, lon: <fill-me> };
```

Replace the three values:

| Field | What to enter | Example |
| --- | --- | --- |
| `name` | place name shown in the header, in quotes | `"Gdynia"` |
| `lat` | latitude, a number without quotes | `54.52` |
| `lon` | longitude, a number without quotes | `18.53` |

Filled in:

```js
const HOME = { name: "Gdynia", lat: 54.52, lon: 18.53 };
```

The easiest source of coordinates is Google Maps: right-click a spot on the map, and the first menu item is `latitude, longitude`. Two decimal places (about 1 km) are plenty for a weather forecast. In a public repository, prefer a city centre over your own neighbourhood.

While `<fill-me>` is still there, the file is not valid JavaScript and the widget will not load.

## Files

- `widget.js`: the whole widget. Fetching the weather, choosing the run windows, drawing and button actions.
- `widget.json`: name, look, allowed hosts (`api.met.no`, `api.open-meteo.com`) and location use.

## How it works

**Weather.** The main source is MET Norway (yr.no), with an hourly forecast. When it does not respond, the widget falls back to Open-Meteo, which also fills in the hours of today that have already passed. Data refreshes about every hour, and right away with the refresh button.

**Run windows.**

- Weekdays: 8:00, 17:00 and 20:00.
- Weekends and Polish public holidays (Easter computed for the current year): windows every 2 hours from 8:00 to 18:00.

Each window gets a score. Precipitation and its probability lower it the most. Wind only counts once gusts exceed 50 km/h. Feels-like temperature (wind chill), icing after rain around 0°C, thunderstorms and darkness also count. The window with the highest score is recommended and highlighted in amber.

**Buttons** (medium and large sizes, one shared bar in the header):

- **Runner / tick:** marks the day as run. The widget then stops suggesting an hour and shows the weather for the rest of the day until 22:00: temperature range, total precipitation and gusts. The background turns green. Tapping again undoes the mark. Marks live in `ctx.state.ran`, keyed by date, and expire once the day has passed.
- **Refresh:** fetches the forecast right away. The arrow spins once when new data arrives.
- **Arrow:** switches to the next day and back. The date and tiles slide sideways (0.35 s), while the sky and the buttons stay in place.

**Sizes.**

| Size | What it shows |
| --- | --- |
| Small | recommended hour, temperature, precipitation |
| Medium | three tiles with the day's windows |
| Large | main panel, the two other windows, a precipitation chart from 7:00 to 22:00 (bars: mm/h, light line: chance of precipitation, amber band: recommended hour), clothing hint, sunrise and sunset |

There are also Lock Screen widgets: circular, rectangular and an inline line above the clock.

## Notes

- The picture is drawn on two `Canvas` layers. The background (sky and button bar) stays still. The foreground (date and glass tiles) gets a `move` transition when the day changes.
- The `__parts()` function and the `// PARTS` section at the end of the file are helper functions of the widget engine, such as `midnights`.
