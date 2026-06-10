# PaddleFlow | Premium Pickleball Court Booking System

PaddleFlow is a high-fidelity, visually stunning client-side Single Page Application (SPA) designed to manage court reservations and operations for premium sports clubs.

## 🚀 Key Features

*   **Interactive Reservation Calendar**: A monthly date picker showing current & future dates. Handles past date blocking.
*   **Time Slot Scheduling Grid**: Displays 1-hour bookable slot elements (7:00 AM to 10:00 PM) color-coded by state: *Available*, *Booked*, *Selected*, and *Maintenance*.
*   **Dynamic Price Calculator**: Adjusts booking rates automatically based on peak periods (weekdays 5:00 PM–10:00 PM and all day on weekends).
*   **Multiple Court Management**: Select and monitor status for 4 distinct courts:
    1.  *Championship Court 1* (Indoor Pro • Cushion)
    2.  *Grand Glass Arena 2* (Indoor Pro • Glass Walls)
    3.  *Sunset Vista 3* (Outdoor Standard • LED Lights)
    4.  *Canyon Breeze 4* (Outdoor Premium • Wind Screen)
*   **Gear Rental & Add-ons**: Add paddles, shoes, or balls during checkout with live itemized receipts.
*   **Simulated Secure Checkout Modal**: Visual credit card simulator that formats inputs, detects card brands (Visa, MasterCard, Amex), simulates network payment latency, and prints confirmation tickets with custom SVGs and QR codes.
*   **Comprehensive Club Admin Dashboard**:
    *   *Real-time KPIs*: Revenue counts, active booking quantities, occupancy rates, and maintenance tallies.
    *   *Analytics charts*: Responsive SVG-rendered bar charts visualizing revenue/booking ratios per court.
    *   *Interactive Log Table*: Query and search bookings by customer name/ID, filter by court, and cancel active reservations instantly.
    *   *Court Controls*: Toggle court online states (Active vs Maintenance) to dynamically block booking grids for players.
*   **Mobile-Responsive Design**: Grid system collapses smoothly into touch-friendly stacks on phones and tablets.

---

## 🛠️ Technology Stack

*   **Core**: HTML5, Vanilla ES6 JavaScript (zero dependencies)
*   **Styling**: Vanilla CSS3 (Custom design system with dark-mode, glassmorphism filters, animations, and HSL palettes)
*   **Dev Server**: Vite (hot module reloading)

---

## 💻 Quick Start

### Option A: Immediate Preview (No Install Required)
Since this is a client-side SPA, you can run it instantly:
1. Double-click the `index.html` file in your explorer to open it directly in any modern web browser.
2. The system will load and seed standard mock bookings automatically!

### Option B: Local Developer Mode (Recommended)
Launch a local development server with Vite:
1. Open your terminal in the `pickleball-booking` directory.
2. Run `npm install` to install dev server dependencies.
3. Run `npm run dev` to start the local server on `http://localhost:3000`.

---

## 📁 File Structure

*   [index.html](file:///C:/Users/janla/.gemini/antigravity/scratch/pickleball-booking/index.html) - Structural markup and modal panels.
*   [style.css](file:///C:/Users/janla/.gemini/antigravity/scratch/pickleball-booking/style.css) - Global layout, typography, visual glass design tokens, animations, and responsive queries.
*   [app.js](file:///C:/Users/janla/.gemini/antigravity/scratch/pickleball-booking/app.js) - App state engine, database syncs, mock data generation, checkout validation, and admin chart modules.
*   [package.json](file:///C:/Users/janla/.gemini/antigravity/scratch/pickleball-booking/package.json) - Vite configuration.
