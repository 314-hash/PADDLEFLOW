# PaddleFlow | User & Administration Manual

Welcome to **PaddleFlow**, the premium reservation system for our elite Pickleball Club. This guide provides step-by-step instructions on how to use the booking portal as a player or manage club operations as an administrator.

---

## 📅 Player Booking Guide (How to Reserve a Court)

PaddleFlow makes booking your next pickleball match seamless. Follow these 5 steps to secure your court:

### Step 1: Select Your Play Date
*   Navigate to the **Select Date** calendar card on the left panel.
*   Today's date is highlighted with a green border. Future dates are fully active.
*   Past dates are disabled and locked out to prevent accidental historical bookings.
*   Use the `<` (Previous Month) and `>` (Next Month) buttons to browse schedules.

### Step 2: Choose Your Court
*   Select one of our 4 professional courts:
    1.  **Championship Court 1** *(Indoor Pro • Cushion Surface)* — Perfect for professional-tier tournament plays.
    2.  **Grand Glass Arena 2** *(Indoor Pro • Glass Walls)* — Modern arena with glass surrounds for spectator matches.
    3.  **Sunset Vista 3** *(Outdoor Standard • LED Lights)* — Ideal for open-air afternoon and evening games under high-lumen lighting.
    4.  **Canyon Breeze 4** *(Outdoor Premium • Wind Screen)* — Outdoor court protected by pro windbreaks for consistent play.
*   The active court will show a glowing border and a pulsing animation.

### Step 3: Select Time Slots
*   Browse the **Time Slots Grid** (hours range from 7:00 AM to 10:00 PM).
*   Slot buttons are color-coded:
    *   🟢 **Available (Green text)**: Free to book. Click to select.
    *   🔴 **Booked (Red lock icon)**: Locked by another player.
    *   🟡 **Selected (Yellow background)**: Currently chosen in your cart.
    *   🟠 **Offline (Amber text)**: Court is offline for maintenance or repairs.
*   **Peak Pricing Details**: Rates automatically adjust based on peak demand. 
    *   *Standard Rate*: Applies weekdays between 7:00 AM and 5:00 PM.
    *   *Peak Rate*: Applies weekdays from 5:00 PM to 10:00 PM, and all day on Saturdays and Sundays.

### Step 4: Rentals & Equipment Add-ons
*   Once you choose your slots, click the bottom bar labeled **Book Selected Slots** to open the checkout form.
*   You can rent or purchase equipment on-the-fly:
    *   *Pro Carbon Fiber Paddle*: $10.00 / session
    *   *Standard Wooden Paddle*: $5.00 / session
    *   *Pickleballs (Can of 3)*: $6.00 / can to buy
    *   *Court Shoes Rental*: $8.00 / session
*   Adjust quantities using the `+` and `-` buttons; your invoice totals will calculate dynamically.

### Step 5: Secure Checkout & Check-In
*   Fill in your payment details. The animated credit card visualizes your input digits and auto-identifies card networks (Visa, Mastercard, AMEX).
*   Click **Confirm & Pay**. The loader runs a brief authorization, then outputs a **Receipt Ticket**.
*   **Check-In**: Save or screen-cap the custom QR code printed on the ticket. Scan this at the front desk when you arrive.

---

## 📊 Administrator Guide (Club Operations & Controls)

PaddleFlow contains a integrated administration control center. To access it:
1. Locate the **Role Selector Toggle** in the top right header.
2. Toggle the switch to **Club Admin** mode.

### 1. KPI Panel Tracking
*   **Total Revenue**: A real-time aggregate of all court bookings and equipment rentals.
*   **Occupancy Rate**: Displays the percentage of booked court hours relative to total active slots today. Helps identify empty hours.
*   **Total Bookings**: A live count of active reservations in the log database.
*   **Courts Available**: Monitors operational courts. Alerts are triggered if any court goes offline.

### 2. SVG Revenue Analytics Chart
*   Under the metrics cards, the system plots a bar chart representing revenue and booking totals.
*   Check the hover details and bar scales to evaluate popularity trends and revenue generation between courts.

### 3. Court Status Controls (Maintenance Flags)
*   In the **Court Availability & Rates** panel, toggle any court's switch to off.
*   This places the court under **Maintenance** status. 
*   *Effect*: All time slots for that court are locked in the customer schedule and display as "Offline" to prevent users from booking during maintenance windows.

### 4. Booking Log Registry & Cancellations
*   The **Active Reservations Log** lists all bookings in reverse-chronological order.
*   **Search**: Filter listings instantly by typing the customer name or Booking ID.
*   **Filters**: Sort listings by selecting specific courts.
*   **Cancellations**: Click the red **Cancel** button on any record row. Stating confirmation deletes the booking from the system, updates the customer calendar immediately, and recalculates all admin dashboard stats.
