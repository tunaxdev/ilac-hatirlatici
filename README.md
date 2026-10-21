# İlaç Hatırlatıcısı — Medication Reminder

A lightweight, installable web app (PWA) that reminds you to take your medication on time. Add your medicines with their dosage and daily times, and the app sends a browser notification when it's time. No account, no backend: everything is stored on your device.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

**[Live demo →](https://tunaxdev.github.io/ilac-hatirlatici/)**

> The interface is in Turkish.

![Desktop view](docs/screenshots/desktop.png)

<p align="center">
  <img src="docs/screenshots/mobile-overview.png" width="260" alt="Mobile: overview and stats">
  <img src="docs/screenshots/mobile-medicines.png" width="260" alt="Mobile: medicine list">
</p>

## Features

- **Medicine list:** add a medicine with its name, dosage and 1–6 daily reminder times, and delete it when you're done.
- **Reminders:** browser notifications at each scheduled time, shown through the service worker when available (required on Android).
- **At-a-glance stats:** total medicines, daily reminders and the next upcoming reminder.
- **Installable PWA:** web app manifest and service worker; core files are cached so the app opens offline.
- **Private by design:** data lives in the browser's `localStorage` and never leaves the device.
- **Responsive:** works on phones, tablets and desktops.

## Tech Stack

| Area | Technology |
| --- | --- |
| UI | HTML5, CSS3 (custom design, responsive grid), Font Awesome icons |
| Logic | Vanilla JavaScript (no frameworks, no build step) |
| Storage | `localStorage` |
| PWA | Web App Manifest, Service Worker (Cache API), Notifications API |

## Project Structure

```
├── index.html          # App layout
├── app.css             # Styles
├── app.js              # Medicines, reminders and notifications
├── service-worker.js   # Offline caching and notification handling
├── manifest.json       # PWA metadata and icons
├── icon-192.png
└── icon-512.png
```

## Running Locally

The app is fully static, but service workers and notifications require it to be served over `http://localhost` or HTTPS (not opened as a file):

```bash
git clone https://github.com/tunaxdev/ilac-hatirlatici.git
cd ilac-hatirlatici
python -m http.server 8000
```

Then open `http://localhost:8000`, click **Bildirimleri Aç** (Enable notifications) and add your first medicine.

## Limitations

Reminders are checked once a minute while the app is open (in a browser tab or as an installed app). Because there is no push server, notifications are not delivered while the app is fully closed.

## Disclaimer

This app is a personal reminder tool, not medical software. Always follow the instructions of your doctor or pharmacist.

## License

This project is licensed under the [MIT License](LICENSE).
