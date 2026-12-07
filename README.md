# Home OS

[![Platform: Web](https://img.shields.io/badge/platform-web-8df3ff)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![License: MIT](https://img.shields.io/badge/license-MIT-c9f45f)](LICENSE)

One screen for the whole home: clock & date, weather, IoT devices, PC notifications,
family messages, and the status of every service - made to stay open on a TV or
tablet in the living room.

![Screenshot](docs/screenshot.png)

*Versi Bahasa Indonesia: [README.id.md](README.id.md)*

## What's on screen

| Section | Source |
| --- | --- |
| Clock, date | local (updates every second) |
| Home (lights/relay + sensors) | IOT Hub `:8745` (`/api/data`) |
| PC notifications | PC Toolbox (`/api/notifications`) |
| Services | checks `http://<host>:<port>/api/info` on every tool |
| Family messages | stored on the device |
| Weather | [Open-Meteo](https://open-meteo.com/) (no API key) |

## Requirements

- A modern browser (TV, tablet, phone, or PC).
- A local HTTP server - the page needs one because it fetches weather and the local APIs.
- Optional: [IOT Hub](https://github.com/ReffkiAndreaPratama/iot-hub) on port 8745 and
  PC Toolbox on port 8740 on the same network.

## Run

Serve the folder over HTTP:

```powershell
python -m http.server 8094 --directory home-os
```

Open `http://localhost:8094/` on the PC/TV, or from your phone.

## Configuration

The **⚙** button opens settings for the PC host, the PC Toolbox port, and the
weather city. Values are saved in the browser (localStorage).

## Data & privacy

Settings and family messages live only in the browser's localStorage on that
device. The page calls Open-Meteo for weather and the local services you
configure; nothing else leaves your network.

## Tested

In a browser: clock & date, Jakarta weather (27° overcast + hourly forecast),
2 devices with toggles, a sensor (room temperature 30.4 °C), 3 notifications from
PC Toolbox, 2 services online, and a saved family message.

Note: a PC Toolbox protected by a PIN shows "notifications locked" - the page
never sends the token.

## License

MIT - see [LICENSE](LICENSE).
