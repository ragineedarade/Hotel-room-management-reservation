# 🏨 Grand Palace Hotel | Luxury Room Reservation System

A beautiful, high-end web application for managing luxury hotel room reservations. This project features dynamic room rendering, an interactive client booking workflow, real-time administrative dashboards, data persistence via LocalStorage, dynamic location-based weather tracking, and one-click master booking record exports to clean Excel sheets.

Built purely using **HTML5, CSS3, Vanilla JavaScript**, and styled with custom luxurious dark-mode accents.

---

## ✨ Features

### 💎 Guest Experience & Interface
- **Dynamic 39-Room Grid:** Rooms are rendered dynamically through JavaScript with tailored category assignments (`Standard`, `Deluxe`, `Premium`, `Suite`), dynamic custom images, and structural pricing tiers.
- **Intelligent Check-Out Validation:** Automated input verification that restricts bookings unless all profile details are declared. Includes strict chronological date validation checks (prevents check-out dates scheduled prior to or matching check-in dates).
- **Automated Price Architecture:** Real-time billing calculators assessing the exact number of booked nights multiplied by base room tier costs, plus optional daily catering package scales.
- **Interactive Receipt Layout:** Displays an atomic transactional overview summary popup modal upon successfully securing room allocations.

### 📊 Administrative & Dynamic Control Engine
- **Real-Time Analytical Dashboard:** Live statistics tracking metrics like `Available Rooms`, `Booked Rooms`, and progressive generated `Revenue (INR)`.
- **Master Excel Reporting Database:** Powered by the **SheetJS (XLSX)** library via a CDN. Administrators can instantly export all accumulated historical customer transaction logs into a clean Excel spreadsheet directly from the dashboard header.
- **Live Local Weather Automation:** Uses the browser's native Geolocation API to request device coordinates to fetch and render actual local temperature readings (or falls back automatically to Indore, MP coordinates if denied).
- **Persistent Local Database:** All active states survive manual browser resets or tab closures seamlessly using `localStorage` caching logic.
- **Master System Reset:** Includes a hard-reset switch block allowing system operators to clear administrative records instantly.

---

## 🛠️ Tech Stack & Dependencies

- **Frontend Core:** HTML5, CSS3 (Modern Flexbox/Grid structures, Custom Glassmorphism UI properties)
- **Engine Logic:** Vanilla JavaScript (ES6 Modules, Geolocation API, Async Fetch API)
- **Icon Typographies:** [Font Awesome v6.7.1](https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.1/css/all.min.css)
- **Typography:** [Google Fonts (Poppins Stack)](https://fonts.google.com/specimen/Poppins)
- **Data Export Compilations:** [SheetJS / XLSX v0.18.5](https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js)

---

## 📂 Project Architecture

Ensure your workspace contains the following files structured in the same directory:
```bash
├── index.html       # Structural layout, amenities grid, modals, and dynamic footer
├── style.css        # Responsive styling sheets, structural variables, animations
├── script.js        # Reservation logic, pricing, dashboard states, and excel generation
└── README.md        # Documentation profile file
