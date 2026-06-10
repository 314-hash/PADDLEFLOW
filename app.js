/**
 * PaddleFlow - Premium Pickleball Court Booking System
 * Core Application Logic & State Machine
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  
  // Set current base date (dynamically adapt to user's local system time)
  const systemDate = new Date();
  
  let state = {
    currentDate: systemDate, // Date object currently displayed in calendar
    selectedDateStr: formatDateString(systemDate), // YYYY-MM-DD string of selected booking date
    activeCourtId: 1, // Court ID currently active in booking view
    selectedSlots: [], // Array of time strings currently selected (e.g. ["09:00 AM", "10:00 AM"])
    
    // Rental Equipment Add-on quantities
    rentals: {
      'carbon-paddle': 0,
      'std-paddle': 0,
      'balls': 0,
      'shoes': 0
    },
    
    // User role: 'customer' or 'admin'
    role: 'customer',
    
    // Courts definitions
    courts: [
      { id: 1, name: "Championship Court 1", type: "Indoor Pro • Cushion Surface", baseRate: 40, peakRate: 50, status: "open" },
      { id: 2, name: "Grand Glass Arena 2", type: "Indoor Pro • Glass Walls", baseRate: 45, peakRate: 55, status: "open" },
      { id: 3, name: "Sunset Vista 3", type: "Outdoor Standard • LED Lights", baseRate: 30, peakRate: 35, status: "open" },
      { id: 4, name: "Canyon Breeze 4", type: "Outdoor Premium • Wind Screen", baseRate: 30, peakRate: 35, status: "open" }
    ],
    
    // Master bookings array
    bookings: []
  };

  // Add-on item definitions
  const ADDON_DEFS = {
    'carbon-paddle': { name: "Pro Carbon Fiber Paddle", price: 10, type: "rental" },
    'std-paddle': { name: "Standard Paddle", price: 5, type: "rental" },
    'balls': { name: "Pickleballs (Can of 3)", price: 6, type: "purchase" },
    'shoes': { name: "Court Shoes Rental", price: 8, type: "rental" }
  };

  // Time slots config (7 AM to 10 PM)
  const TIME_SLOTS = [
    { start: "07:00 AM", end: "08:00 AM", isPeak: false },
    { start: "08:00 AM", end: "09:00 AM", isPeak: false },
    { start: "09:00 AM", end: "10:00 AM", isPeak: false },
    { start: "10:00 AM", end: "11:00 AM", isPeak: false },
    { start: "11:00 AM", end: "12:00 PM", isPeak: false },
    { start: "12:00 PM", end: "01:00 PM", isPeak: false },
    { start: "01:00 PM", end: "02:00 PM", isPeak: false },
    { start: "02:00 PM", end: "03:00 PM", isPeak: false },
    { start: "03:00 PM", end: "04:00 PM", isPeak: false },
    { start: "04:00 PM", end: "05:00 PM", isPeak: false },
    { start: "05:00 PM", end: "06:00 PM", isPeak: true },
    { start: "06:00 PM", end: "07:00 PM", isPeak: true },
    { start: "07:00 PM", end: "08:00 PM", isPeak: true },
    { start: "08:00 PM", end: "09:00 PM", isPeak: true },
    { start: "09:00 PM", end: "10:00 PM", isPeak: true }
  ];

  // ==========================================================================
  // INITIALIZATION & MOCK SEED DATA
  // ==========================================================================
  
  function initApp() {
    loadStateFromStorage();
    
    // Seed standard mock bookings if storage is completely empty
    if (state.bookings.length === 0) {
      seedMockBookings();
    }
    
    // Set initial visual items
    updateSelectedDateDisplay();
    renderCalendar();
    renderCourtsList();
    renderSlotsGrid();
    setupEventListeners();
    refreshAdminDashboard();
  }

  function loadStateFromStorage() {
    const stored = localStorage.getItem('paddleflow_state');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.bookings) state.bookings = parsed.bookings;
        if (parsed.courts) state.courts = parsed.courts;
      } catch (e) {
        console.error("Error loading localStorage state", e);
      }
    }
  }

  function saveStateToStorage() {
    const dataToSave = {
      bookings: state.bookings,
      courts: state.courts
    };
    localStorage.setItem('paddleflow_state', JSON.stringify(dataToSave));
  }

  function seedMockBookings() {
    const today = new Date();
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
    
    const todayStr = formatDateString(today);
    const yesterdayStr = formatDateString(yesterday);
    const tomorrowStr = formatDateString(tomorrow);

    state.bookings = [
      // Bookings for Yesterday (contribute to revenue metrics)
      {
        id: "BK-84729",
        customerName: "Alex Morgan",
        courtId: 1,
        dateStr: yesterdayStr,
        slots: ["09:00 AM", "10:00 AM"],
        rentals: { 'carbon-paddle': 2, 'balls': 1 },
        totalPrice: 106,
        timestamp: yesterday.getTime()
      },
      {
        id: "BK-12948",
        customerName: "Sarah Chen",
        courtId: 3,
        dateStr: yesterdayStr,
        slots: ["05:00 PM", "06:00 PM"],
        rentals: { 'std-paddle': 1 },
        totalPrice: 40,
        timestamp: yesterday.getTime()
      },
      // Bookings for Today (shows booked blocks on calendar)
      {
        id: "BK-58291",
        customerName: "David Miller",
        courtId: 1,
        dateStr: todayStr,
        slots: ["11:00 AM", "12:00 PM"],
        rentals: { 'shoes': 1 },
        totalPrice: 48,
        timestamp: today.getTime()
      },
      {
        id: "BK-90312",
        customerName: "Jessica Taylor",
        courtId: 2,
        dateStr: todayStr,
        slots: ["06:00 PM", "07:00 PM", "07:00 PM"],
        rentals: { 'carbon-paddle': 4, 'balls': 2 },
        totalPrice: 162,
        timestamp: today.getTime()
      },
      {
        id: "BK-38291",
        customerName: "Robert Kowalski",
        courtId: 4,
        dateStr: todayStr,
        slots: ["08:00 AM", "09:00 AM"],
        rentals: {},
        totalPrice: 30,
        timestamp: today.getTime()
      },
      // Bookings for Tomorrow
      {
        id: "BK-77492",
        customerName: "Elena Rostova",
        courtId: 3,
        dateStr: tomorrowStr,
        slots: ["04:00 PM", "05:00 PM"],
        rentals: { 'std-paddle': 2 },
        totalPrice: 40,
        timestamp: tomorrow.getTime()
      }
    ];
    saveStateToStorage();
  }

  // ==========================================================================
  // HELPERS
  // ==========================================================================
  
  function formatDateString(date) {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function getReadableDate(dateStr) {
    const parts = dateStr.split('-');
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  }

  function getShortReadableDate(dateStr) {
    const parts = dateStr.split('-');
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // Check if slot is booked
  function isSlotBooked(courtId, dateStr, timeStr) {
    return state.bookings.some(booking => 
      booking.courtId === parseInt(courtId) && 
      booking.dateStr === dateStr && 
      booking.slots.includes(timeStr)
    );
  }

  // Dynamic slot price calculation
  function calculateSlotPrice(court, timeStr, dateStr) {
    const parts = dateStr.split('-');
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 6 = Saturday
    const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
    
    const slot = TIME_SLOTS.find(s => s.start === timeStr);
    const isPeakTime = slot ? slot.isPeak : false;

    // Peak rate applies on evenings (5pm onwards) or all day weekends
    const isPeak = isPeakTime || isWeekend;
    return isPeak ? court.peakRate : court.baseRate;
  }

  // Calculate totals for active selections
  function getCheckoutTotals() {
    const activeCourt = state.courts.find(c => c.id === state.activeCourtId);
    let courtFee = 0;
    
    state.selectedSlots.forEach(slot => {
      courtFee += calculateSlotPrice(activeCourt, slot, state.selectedDateStr);
    });

    let rentalFee = 0;
    Object.keys(state.rentals).forEach(addonKey => {
      const qty = state.rentals[addonKey];
      if (qty > 0) {
        const itemPrice = ADDON_DEFS[addonKey].price;
        rentalFee += itemPrice * qty;
      }
    });

    return {
      courtFee: courtFee,
      rentalFee: rentalFee,
      total: courtFee + rentalFee
    };
  }

  // ==========================================================================
  // RENDER CALENDAR
  // ==========================================================================
  
  function renderCalendar() {
    const grid = document.getElementById('calendar-days-grid');
    const monthYearTitle = document.getElementById('cal-month-year');
    grid.innerHTML = '';
    
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth();
    
    // Set Calendar Title Header
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthYearTitle.textContent = `${monthNames[month]} ${year}`;

    // Get first day of month and total days
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    
    // Render blank empty days for week alignment
    for (let i = 0; i < firstDayIndex; i++) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'calendar-day empty';
      grid.appendChild(emptyDiv);
    }
    
    // Render days of the month
    const today = new Date();
    const todayCompare = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

    for (let day = 1; day <= totalDays; day++) {
      const cellDate = new Date(year, month, day);
      const cellDateCompare = cellDate.getTime();
      const dateStr = formatDateString(cellDate);
      
      const dayDiv = document.createElement('div');
      dayDiv.className = 'calendar-day';
      dayDiv.textContent = day;
      
      // Mark past dates as disabled
      if (cellDateCompare < todayCompare) {
        dayDiv.classList.add('disabled');
      } else {
        // Today indicator
        if (cellDateCompare === todayCompare) {
          dayDiv.classList.add('today');
        }
        
        // Active Selection indicator
        if (dateStr === state.selectedDateStr) {
          dayDiv.classList.add('selected');
        }
        
        // Click action
        dayDiv.addEventListener('click', () => {
          state.selectedDateStr = dateStr;
          state.selectedSlots = []; // reset slot picks
          
          // Re-render components
          updateSelectedDateDisplay();
          renderCalendar();
          renderSlotsGrid();
          updateBookingSummary();
        });
      }
      grid.appendChild(dayDiv);
    }
  }

  function updateSelectedDateDisplay() {
    const lbl = document.getElementById('current-selected-date-text');
    if (lbl) {
      lbl.textContent = getReadableDate(state.selectedDateStr);
    }
  }

  // ==========================================================================
  // RENDER COURTS LIST
  // ==========================================================================
  
  function renderCourtsList() {
    const container = document.getElementById('courts-list-container');
    if (!container) return;
    container.innerHTML = '';

    state.courts.forEach(court => {
      const item = document.createElement('div');
      item.className = `court-item ${court.id === state.activeCourtId ? 'active' : ''}`;
      
      // Determine court status labels
      let statusClass = 'open';
      let statusText = 'Available';
      
      if (court.status === 'maintenance') {
        statusClass = 'maintenance';
        statusText = 'Maint.';
      }

      // Generate HTML
      item.innerHTML = `
        <div class="court-info">
          <div class="court-name">
            ${court.id === state.activeCourtId ? '<span class="court-pulse"></span>' : ''}
            ${court.name}
          </div>
          <div class="court-type">${court.type}</div>
          <div class="court-rate font-xs">
            Standard: <span class="color-primary">$${court.baseRate}</span> • Weekend/Peak: <span class="color-primary">$${court.peakRate}</span>
          </div>
        </div>
        <span class="court-status-pill ${statusClass}">${statusText}</span>
      `;

      // Click to change active court
      if (court.status !== 'maintenance') {
        item.addEventListener('click', () => {
          state.activeCourtId = court.id;
          state.selectedSlots = []; // Reset selected slots
          
          renderCourtsList();
          renderSlotsGrid();
          updateBookingSummary();
        });
      }

      container.appendChild(item);
    });
  }

  // ==========================================================================
  // RENDER TIME SLOTS GRID
  // ==========================================================================
  
  function renderSlotsGrid() {
    const container = document.getElementById('slots-grid-container');
    if (!container) return;
    container.innerHTML = '';
    
    // Fetch active court
    const activeCourt = state.courts.find(c => c.id === state.activeCourtId);
    
    // Display name on active badge
    const activeBadge = document.getElementById('active-court-badge');
    if (activeBadge) {
      activeBadge.textContent = activeCourt ? activeCourt.name : "Select a Court";
    }

    TIME_SLOTS.forEach(slot => {
      const slotBtn = document.createElement('button');
      slotBtn.type = 'button';
      slotBtn.className = 'slot-button';
      
      const price = activeCourt ? calculateSlotPrice(activeCourt, slot.start, state.selectedDateStr) : 0;
      
      // Determine Slot Status
      let isBooked = isSlotBooked(state.activeCourtId, state.selectedDateStr, slot.start);
      let isMaintenance = activeCourt ? activeCourt.status === 'maintenance' : false;
      let isSelected = state.selectedSlots.includes(slot.start);

      // Apply styling and classes based on status
      if (isMaintenance) {
        slotBtn.classList.add('status-maintenance');
        slotBtn.disabled = true;
        slotBtn.innerHTML = `
          <span class="slot-time">${slot.start}</span>
          <span class="slot-status-lbl">Offline</span>
        `;
      } else if (isBooked) {
        slotBtn.classList.add('status-booked');
        slotBtn.disabled = true;
        slotBtn.innerHTML = `
          <span class="slot-time">${slot.start}</span>
          <span class="slot-status-lbl">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            Booked
          </span>
        `;
      } else if (isSelected) {
        slotBtn.classList.add('status-selected');
        slotBtn.innerHTML = `
          <span class="slot-time">${slot.start}</span>
          <span class="slot-status-lbl">$${price} Selected</span>
        `;
      } else {
        slotBtn.classList.add('status-available');
        slotBtn.innerHTML = `
          <span class="slot-time">${slot.start}</span>
          <span class="slot-status-lbl">$${price}</span>
        `;
      }

      // Slot Click Handler
      if (!isBooked && !isMaintenance) {
        slotBtn.addEventListener('click', () => {
          if (isSelected) {
            // Remove selection
            state.selectedSlots = state.selectedSlots.filter(s => s !== slot.start);
          } else {
            // Add to selections
            state.selectedSlots.push(slot.start);
            // Sort selections chronologically based on start time index
            state.selectedSlots.sort((a, b) => {
              return TIME_SLOTS.findIndex(x => x.start === a) - TIME_SLOTS.findIndex(x => x.start === b);
            });
          }
          renderSlotsGrid();
          updateBookingSummary();
        });
      }

      container.appendChild(slotBtn);
    });
  }

  function updateBookingSummary() {
    const activeCourt = state.courts.find(c => c.id === state.activeCourtId);
    
    // Update summary bar details
    const courtNameLabel = document.getElementById('summary-court-name');
    const slotsCountLabel = document.getElementById('summary-slots-count');
    const priceLabel = document.getElementById('summary-court-price');
    const btnProceed = document.getElementById('btn-proceed');

    if (activeCourt) {
      courtNameLabel.textContent = activeCourt.name;
    }
    
    const count = state.selectedSlots.length;
    slotsCountLabel.textContent = `${count} hour${count === 1 ? '' : 's'} selected`;
    
    // Calculate total price for slots
    const totals = getCheckoutTotals();
    priceLabel.textContent = `$${totals.courtFee}`;

    // Enable/Disable Proceed Button
    if (count > 0 && activeCourt && activeCourt.status !== 'maintenance') {
      btnProceed.removeAttribute('disabled');
    } else {
      btnProceed.setAttribute('disabled', 'true');
    }
  }

  // ==========================================================================
  // CHECKOUT MODAL LOGIC & QUANTITIES
  // ==========================================================================
  
  function openCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) return;

    // Reset rental values to 0
    Object.keys(state.rentals).forEach(k => state.rentals[k] = 0);
    resetQuantityCounters();
    
    // Initialize Modal invoice
    renderInvoiceSummary();
    resetPaymentForm();

    // Show modal panel 1 (form) and hide success panel
    document.getElementById('checkout-form-panel').classList.add('active');
    document.getElementById('checkout-success-panel').classList.remove('active');

    modal.classList.add('active');
  }

  function closeCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (modal) modal.classList.remove('active');
  }

  function resetQuantityCounters() {
    Object.keys(state.rentals).forEach(k => {
      const qtyEl = document.getElementById(`qty-${k}`);
      if (qtyEl) qtyEl.textContent = '0';
    });
  }

  function renderInvoiceSummary() {
    const activeCourt = state.courts.find(c => c.id === state.activeCourtId);
    const totals = getCheckoutTotals();

    // Set labels
    document.getElementById('invoice-court-label').textContent = activeCourt ? activeCourt.name : '';
    document.getElementById('invoice-court-cost').textContent = `$${totals.courtFee.toFixed(2)}`;
    document.getElementById('invoice-date-label').textContent = getShortReadableDate(state.selectedDateStr);
    
    // Format hours list
    const hoursText = state.selectedSlots.join(', ');
    document.getElementById('invoice-hours-label').textContent = `${hoursText} (${state.selectedSlots.length} hour${state.selectedSlots.length === 1 ? '' : 's'})`;

    // Render addon rows
    const addonsContainer = document.getElementById('invoice-addons-container');
    addonsContainer.innerHTML = '';

    let hasAddons = false;
    Object.keys(state.rentals).forEach(addonKey => {
      const qty = state.rentals[addonKey];
      if (qty > 0) {
        hasAddons = true;
        const itemDef = ADDON_DEFS[addonKey];
        const rowTotal = itemDef.price * qty;

        const row = document.createElement('div');
        row.className = 'invoice-item';
        row.innerHTML = `
          <span class="label">${itemDef.name} (x${qty})</span>
          <span class="value">$${rowTotal.toFixed(2)}</span>
        `;
        addonsContainer.appendChild(row);
      }
    });

    if (!hasAddons) {
      const row = document.createElement('div');
      row.className = 'invoice-item sub-details';
      row.innerHTML = `<span class="label">No equipment rentals selected</span>`;
      addonsContainer.appendChild(row);
    }

    // Set totals
    document.getElementById('invoice-total').textContent = `$${totals.total.toFixed(2)}`;
    document.getElementById('btn-pay-price').textContent = `$${totals.total.toFixed(2)}`;
  }

  function changeAddonQty(addonKey, delta) {
    const newQty = Math.max(0, state.rentals[addonKey] + delta);
    state.rentals[addonKey] = newQty;
    
    // Update quantity counter visually
    const qtyEl = document.getElementById(`qty-${addonKey}`);
    if (qtyEl) qtyEl.textContent = newQty;

    // Refresh invoice
    renderInvoiceSummary();
  }

  // Card details validation/visualizer helpers
  function resetPaymentForm() {
    const form = document.getElementById('payment-form');
    if (form) form.reset();

    document.getElementById('cc-visual-num').textContent = '•••• •••• •••• ••••';
    document.getElementById('cc-visual-name').textContent = 'CARDHOLDER NAME';
    document.getElementById('cc-visual-expiry').textContent = 'MM/YY';
    
    // Reset brand badge
    const badge = document.getElementById('card-brand-badge');
    badge.innerHTML = `<svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg>`;
  }

  function handleCardInputFormatting(e) {
    const input = e.target;
    let val = input.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formatted = '';
    
    for (let i = 0; i < val.length; i++) {
      if (i > 0 && i % 4 === 0) formatted += ' ';
      formatted += val[i];
    }
    input.value = formatted;
    
    // Update credit card visual display
    const visual = document.getElementById('cc-visual-num');
    visual.textContent = formatted.padEnd(19, '•');

    // Detect card brand dynamically
    const badge = document.getElementById('card-brand-badge');
    if (val.startsWith('4')) {
      // Visa
      badge.innerHTML = `<strong style="color: #60a5fa; font-size: 0.75rem; font-weight:800;">VISA</strong>`;
    } else if (val.startsWith('5') || val.startsWith('2')) {
      // Mastercard
      badge.innerHTML = `<strong style="color: #fca5a5; font-size: 0.75rem; font-weight:800;">MC</strong>`;
    } else if (val.startsWith('3')) {
      // AMEX
      badge.innerHTML = `<strong style="color: #6ee7b7; font-size: 0.75rem; font-weight:800;">AMEX</strong>`;
    } else {
      badge.innerHTML = `<svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg>`;
    }
  }

  function handleExpiryInputFormatting(e) {
    const input = e.target;
    let val = input.value.replace(/\D/g, '');
    if (val.length > 2) {
      val = val.substring(0, 2) + '/' + val.substring(2, 4);
    }
    input.value = val;
    
    // Update CC visual
    document.getElementById('cc-visual-expiry').textContent = val.padEnd(5, '•');
  }

  function handleNameInputFormatting(e) {
    const name = e.target.value.toUpperCase();
    document.getElementById('cc-visual-name').textContent = name || 'CARDHOLDER NAME';
  }

  // ==========================================================================
  // TRANSACTION CONFIRMATION & SUBMIT
  // ==========================================================================
  
  function processPaymentSubmit(e) {
    e.preventDefault();

    const btnSubmit = document.getElementById('btn-pay-submit');
    const spinner = document.getElementById('pay-spinner');
    const btnText = btnSubmit.querySelector('.btn-text');

    // Show loading state and delay confirmation for network simulation
    btnSubmit.setAttribute('disabled', 'true');
    spinner.style.display = 'inline-block';
    if (btnText) btnText.style.display = 'none';

    setTimeout(() => {
      // Generate unique booking record
      const activeCourt = state.courts.find(c => c.id === state.activeCourtId);
      const totals = getCheckoutTotals();
      const bookingId = "BK-" + Math.floor(10000 + Math.random() * 90000);
      const cardholderName = document.getElementById('card-holder').value;

      // Filter non-zero rentals
      const finalRentals = {};
      Object.keys(state.rentals).forEach(k => {
        if (state.rentals[k] > 0) finalRentals[k] = state.rentals[k];
      });

      const newBooking = {
        id: bookingId,
        customerName: cardholderName || "Anonymous Player",
        courtId: state.activeCourtId,
        dateStr: state.selectedDateStr,
        slots: [...state.selectedSlots],
        rentals: finalRentals,
        totalPrice: totals.total,
        timestamp: new Date().getTime()
      };

      // Push to state database and sync
      state.bookings.push(newBooking);
      saveStateToStorage();

      // Clear layout selection states
      state.selectedSlots = [];
      
      // Update receipt UI
      document.getElementById('receipt-booking-id').textContent = newBooking.id;
      document.getElementById('receipt-court-name').textContent = activeCourt ? activeCourt.name : '';
      document.getElementById('receipt-booking-date').textContent = getShortReadableDate(newBooking.dateStr);
      document.getElementById('receipt-booking-hours').textContent = newBooking.slots.join(', ');
      
      // Render equipment receipt details
      const receiptAddons = document.getElementById('receipt-booking-addons');
      const addonListStrings = [];
      Object.keys(newBooking.rentals).forEach(k => {
        addonListStrings.push(`${ADDON_DEFS[k].name} (x${newBooking.rentals[k]})`);
      });
      receiptAddons.textContent = addonListStrings.join(', ') || 'No rentals selected';
      
      document.getElementById('receipt-booking-total').textContent = `$${newBooking.totalPrice.toFixed(2)}`;

      // Complete spinner load state
      btnSubmit.removeAttribute('disabled');
      spinner.style.display = 'none';
      if (btnText) btnText.style.display = 'inline';

      // Switch panels in Modal
      document.getElementById('checkout-form-panel').classList.remove('active');
      document.getElementById('checkout-success-panel').classList.add('active');

      // Refresh schedule grids
      renderSlotsGrid();
      updateBookingSummary();
      refreshAdminDashboard();
      
    }, 1500); // 1.5 seconds payment latency simulator
  }

  // ==========================================================================
  // ADMIN DASHBOARD CORE ENGINE
  // ==========================================================================
  
  function refreshAdminDashboard() {
    computeKpis();
    renderBookingTable();
    renderCourtAdminControls();
    renderSvgCharts();
  }

  function computeKpis() {
    // 1. Total Revenue
    const revenue = state.bookings.reduce((sum, b) => sum + b.totalPrice, 0);
    document.getElementById('kpi-revenue').textContent = `$${revenue.toFixed(2)}`;
    
    // 2. Active Bookings count
    document.getElementById('kpi-bookings-count').textContent = state.bookings.length;

    // 3. Occupancy Rate calculation
    // Total slot capacity = 15 hours * 4 courts = 60 slots per day. Let's look at today's stats.
    const todayStr = formatDateString(new Date());
    const todayBookings = state.bookings.filter(b => b.dateStr === todayStr);
    
    let activeCourtsCount = state.courts.filter(c => c.status === 'open').length;
    let totalCapacity = activeCourtsCount * TIME_SLOTS.length; // Max bookable hours today for active courts
    
    let bookedHoursToday = 0;
    todayBookings.forEach(b => {
      const court = state.courts.find(c => c.id === b.courtId);
      // Only count booking capacity towards open courts
      if (court && court.status === 'open') {
        bookedHoursToday += b.slots.length;
      }
    });

    let occupancyPercent = totalCapacity > 0 ? Math.round((bookedHoursToday / totalCapacity) * 100) : 0;
    document.getElementById('kpi-occupancy').textContent = `${occupancyPercent}%`;

    // 4. Courts status Available vs Maintenance count
    const maintCount = state.courts.filter(c => c.status === 'maintenance').length;
    document.getElementById('kpi-courts-status').textContent = `${4 - maintCount} / 4`;
    
    const maintText = document.getElementById('kpi-maintenance-text');
    maintText.textContent = `${maintCount} court${maintCount === 1 ? '' : 's'} under maintenance`;
    if (maintCount > 0) {
      maintText.className = 'kpi-sub color-rose';
    } else {
      maintText.className = 'kpi-sub';
    }
  }

  function renderBookingTable() {
    const tbody = document.getElementById('bookings-table-body');
    const emptyState = document.getElementById('empty-table-message');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // Filters
    const searchQuery = document.getElementById('admin-search-input').value.toLowerCase();
    const courtFilter = document.getElementById('admin-court-filter').value;

    let filtered = state.bookings.filter(b => {
      const matchesSearch = b.customerName.toLowerCase().includes(searchQuery) || b.id.toLowerCase().includes(searchQuery);
      const matchesCourt = courtFilter === 'all' || b.courtId === parseInt(courtFilter);
      return matchesSearch && matchesCourt;
    });

    // Sort bookings descending by date/time order
    filtered.sort((a,b) => b.timestamp - a.timestamp);

    if (filtered.length === 0) {
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
      
      filtered.forEach(booking => {
        const court = state.courts.find(c => c.id === booking.courtId);
        const tr = document.createElement('tr');
        
        // Format rentals text
        const rentalList = [];
        Object.keys(booking.rentals).forEach(k => {
          const itemDef = ADDON_DEFS[k];
          if (itemDef) {
            rentalList.push(`${itemDef.name} (x${booking.rentals[k]})`);
          }
        });
        const rentalsStr = rentalList.join(', ') || '—';

        // Format time chips
        const timeChips = booking.slots.map(s => `<span class="bk-time-chip">${s}</span>`).join('');

        tr.innerHTML = `
          <td><span class="bk-id">${booking.id}</span></td>
          <td><span class="bk-cust-name">${booking.customerName}</span></td>
          <td><strong>${court ? court.name : 'Unknown'}</strong></td>
          <td>${getShortReadableDate(booking.dateStr)}</td>
          <td><div class="bk-time-slots">${timeChips}</div></td>
          <td style="color: var(--clr-text-muted); font-size: 0.8rem;">${rentalsStr}</td>
          <td><strong class="color-primary">$${booking.totalPrice.toFixed(2)}</strong></td>
          <td>
            <button type="button" class="btn-cancel" data-id="${booking.id}">Cancel</button>
          </td>
        `;

        // Event listener for cancelling bookings
        tr.querySelector('.btn-cancel').addEventListener('click', (e) => {
          const idToCancel = e.target.dataset.id;
          cancelBooking(idToCancel);
        });

        tbody.appendChild(tr);
      });
    }
  }

  function cancelBooking(id) {
    if (confirm(`Are you sure you want to cancel booking ${id}?`)) {
      state.bookings = state.bookings.filter(b => b.id !== id);
      saveStateToStorage();
      
      // Re-render UI
      refreshAdminDashboard();
      renderSlotsGrid();
      updateBookingSummary();
    }
  }

  function renderCourtAdminControls() {
    const container = document.getElementById('court-admin-list-container');
    if (!container) return;
    container.innerHTML = '';

    state.courts.forEach(court => {
      const item = document.createElement('div');
      item.className = 'court-admin-item';
      
      const isMaint = court.status === 'maintenance';

      item.innerHTML = `
        <div class="court-admin-info">
          <div class="court-admin-name">${court.name}</div>
          <div class="court-admin-rate">Base: $${court.baseRate} • Peak: $${court.peakRate}</div>
        </div>
        <div class="court-toggle-wrapper">
          <span class="court-toggle-lbl ${isMaint ? 'inactive' : 'active'}">
            ${isMaint ? 'Maintenance' : 'Active'}
          </span>
          <label class="switch-toggle" for="court-toggle-${court.id}">
            <input type="checkbox" id="court-toggle-${court.id}" ${!isMaint ? 'checked' : ''} data-id="${court.id}">
            <span class="slider-round"></span>
          </label>
        </div>
      `;

      // Event listener for toggling court status
      item.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
        const id = parseInt(e.target.dataset.id);
        const isChecked = e.target.checked;
        const courtToUpdate = state.courts.find(c => c.id === id);
        
        if (courtToUpdate) {
          courtToUpdate.status = isChecked ? 'open' : 'maintenance';
          
          // If a court is put under maintenance, automatically cancel any selections
          if (state.activeCourtId === id) {
            state.selectedSlots = [];
          }
          
          saveStateToStorage();
          
          // Re-render UI components
          refreshAdminDashboard();
          renderCourtsList();
          renderSlotsGrid();
          updateBookingSummary();
        }
      });

      container.appendChild(item);
    });
  }

  // Generate a beautiful, modern interactive SVG Bar Chart
  function renderSvgCharts() {
    const container = document.getElementById('admin-chart-container');
    if (!container) return;
    container.innerHTML = '';

    // Calculate revenue per court for chart representation
    const courtData = [
      { id: 1, name: "Court 1", revenue: 0, bookings: 0 },
      { id: 2, name: "Court 2", revenue: 0, bookings: 0 },
      { id: 3, name: "Court 3", revenue: 0, bookings: 0 },
      { id: 4, name: "Court 4", revenue: 0, bookings: 0 }
    ];

    state.bookings.forEach(b => {
      const idx = b.courtId - 1;
      if (courtData[idx]) {
        courtData[idx].revenue += b.totalPrice;
        courtData[idx].bookings += b.slots.length;
      }
    });

    // Find max value to scale heights
    const maxRev = Math.max(...courtData.map(d => d.revenue), 100);

    // Render SVG
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "svg-chart");
    svg.setAttribute("viewBox", "0 0 500 240");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "240");

    // Grid lines & labels
    for (let i = 0; i <= 4; i++) {
      const y = 30 + i * 40;
      const gridVal = Math.round(maxRev - (i * (maxRev / 4)));

      // Line
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", "50");
      line.setAttribute("y1", y);
      line.setAttribute("x2", "450");
      line.setAttribute("y2", y);
      line.setAttribute("stroke", "rgba(255,255,255,0.05)");
      line.setAttribute("stroke-width", "1");
      svg.appendChild(line);

      // Label
      const text = document.createElementNS(svgNS, "text");
      text.setAttribute("x", "40");
      text.setAttribute("y", y + 4);
      text.setAttribute("fill", "#9ca3af");
      text.setAttribute("font-size", "10");
      text.setAttribute("text-anchor", "end");
      text.textContent = `$${gridVal}`;
      svg.appendChild(text);
    }

    // Render columns
    const colWidth = 50;
    const spacing = 45;
    const startX = 85;

    courtData.forEach((d, idx) => {
      const x = startX + idx * (colWidth + spacing);
      const height = (d.revenue / maxRev) * 160;
      const y = 190 - height;

      // Group for interactions
      const g = document.createElementNS(svgNS, "g");
      g.style.cursor = "pointer";

      // Linear Gradient for bar
      const defs = document.createElementNS(svgNS, "defs");
      const grad = document.createElementNS(svgNS, "linearGradient");
      grad.setAttribute("id", `bar-grad-${d.id}`);
      grad.setAttribute("x1", "0");
      grad.setAttribute("y1", "0");
      grad.setAttribute("x2", "0");
      grad.setAttribute("y2", "1");
      
      const stop1 = document.createElementNS(svgNS, "stop");
      stop1.setAttribute("offset", "0%");
      stop1.setAttribute("stop-color", d.id % 2 === 0 ? "#8b5cf6" : "#ccff00");
      
      const stop2 = document.createElementNS(svgNS, "stop");
      stop2.setAttribute("offset", "100%");
      stop2.setAttribute("stop-color", "rgba(0,0,0,0.1)");

      grad.appendChild(stop1);
      grad.appendChild(stop2);
      defs.appendChild(grad);
      g.appendChild(defs);

      // Column Bar Rect
      const rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", x);
      rect.setAttribute("y", y);
      rect.setAttribute("width", colWidth);
      rect.setAttribute("height", Math.max(height, 5)); // ensure at least 5px height
      rect.setAttribute("fill", `url(#bar-grad-${d.id})`);
      rect.setAttribute("rx", "4");
      
      // Drop Shadow Filter/glow style
      rect.style.filter = `drop-shadow(0px 0px 4px ${d.id % 2 === 0 ? 'rgba(139, 92, 246, 0.2)' : 'rgba(204, 255, 0, 0.2)'})`;
      g.appendChild(rect);

      // Value label on top
      const valLabel = document.createElementNS(svgNS, "text");
      valLabel.setAttribute("x", x + colWidth / 2);
      valLabel.setAttribute("y", y - 8);
      valLabel.setAttribute("fill", "#ffffff");
      valLabel.setAttribute("font-size", "11");
      valLabel.setAttribute("font-weight", "600");
      valLabel.setAttribute("text-anchor", "middle");
      valLabel.textContent = `$${Math.round(d.revenue)}`;
      g.appendChild(valLabel);

      // X Axis Label
      const xAxisLabel = document.createElementNS(svgNS, "text");
      xAxisLabel.setAttribute("x", x + colWidth / 2);
      xAxisLabel.setAttribute("y", "215");
      xAxisLabel.setAttribute("fill", "#ffffff");
      xAxisLabel.setAttribute("font-size", "11");
      xAxisLabel.setAttribute("font-weight", "500");
      xAxisLabel.setAttribute("text-anchor", "middle");
      xAxisLabel.textContent = d.name;
      g.appendChild(xAxisLabel);

      // Sub description label (bookings count)
      const subLabel = document.createElementNS(svgNS, "text");
      subLabel.setAttribute("x", x + colWidth / 2);
      subLabel.setAttribute("y", "230");
      subLabel.setAttribute("fill", "#9ca3af");
      subLabel.setAttribute("font-size", "9");
      subLabel.setAttribute("text-anchor", "middle");
      subLabel.textContent = `${d.bookings} hrs booked`;
      g.appendChild(subLabel);

      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  // ==========================================================================
  // EVENT LISTENERS BINDING
  // ==========================================================================
  
  function setupEventListeners() {
    
    // View Panel Toggles (Customer vs Admin Mode)
    const roleToggle = document.getElementById('role-toggle');
    const customerSection = document.getElementById('customer-section');
    const adminSection = document.getElementById('admin-section');
    const customerLabel = document.querySelector('.customer-label');
    const adminLabel = document.querySelector('.admin-label');

    roleToggle.addEventListener('change', (e) => {
      const isAdmin = e.target.checked;
      state.role = isAdmin ? 'admin' : 'customer';
      document.body.dataset.view = state.role;

      if (isAdmin) {
        customerSection.classList.remove('active');
        adminSection.classList.add('active');
        customerLabel.classList.remove('active');
        adminLabel.classList.add('active');
        
        // Refresh admin statistics log & graphs
        refreshAdminDashboard();
      } else {
        adminSection.classList.remove('active');
        customerSection.classList.add('active');
        adminLabel.classList.remove('active');
        customerLabel.classList.add('active');
        
        // Re-render user side grid for any potential changes
        renderCourtsList();
        renderSlotsGrid();
        updateBookingSummary();
      }
    });

    // Logo Click -> Scroll/Refreshes Page
    document.getElementById('header-logo').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Custom links click animations/simulations
    document.getElementById('nav-book').addEventListener('click', (e) => {
      e.preventDefault();
      roleToggle.checked = false;
      roleToggle.dispatchEvent(new Event('change'));
      document.getElementById('customer-section').scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('nav-about').addEventListener('click', (e) => {
      e.preventDefault();
      // Scroll to footer mock details
      document.querySelector('.app-footer').scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('nav-admin-link').addEventListener('click', (e) => {
      e.preventDefault();
      roleToggle.checked = true;
      roleToggle.dispatchEvent(new Event('change'));
      document.getElementById('admin-section').scrollIntoView({ behavior: 'smooth' });
    });

    // Month Navigation Controls
    document.getElementById('cal-prev').addEventListener('click', () => {
      state.currentDate.setMonth(state.currentDate.getMonth() - 1);
      renderCalendar();
    });

    document.getElementById('cal-next').addEventListener('click', () => {
      state.currentDate.setMonth(state.currentDate.getMonth() + 1);
      renderCalendar();
    });

    // Booking Proceed Button
    document.getElementById('btn-proceed').addEventListener('click', openCheckoutModal);

    // Modal Dismiss Close
    document.getElementById('modal-close').addEventListener('click', closeCheckoutModal);
    
    // Addon counters increments & decrements
    document.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const addonKey = e.target.dataset.addon;
        const isInc = e.target.classList.contains('inc');
        changeAddonQty(addonKey, isInc ? 1 : -1);
      });
    });

    // Payment Form fields autoformatters
    document.getElementById('card-number').addEventListener('input', handleCardInputFormatting);
    document.getElementById('card-expiry').addEventListener('input', handleExpiryInputFormatting);
    document.getElementById('card-holder').addEventListener('input', handleNameInputFormatting);

    // Form Submit
    document.getElementById('payment-form').addEventListener('submit', processPaymentSubmit);

    // Success Close Actions
    document.getElementById('btn-success-close').addEventListener('click', () => {
      closeCheckoutModal();
    });

    document.getElementById('btn-success-view-bookings').addEventListener('click', () => {
      closeCheckoutModal();
      roleToggle.checked = true;
      roleToggle.dispatchEvent(new Event('change'));
      
      // Delay scrolling slightly to let DOM render
      setTimeout(() => {
        document.querySelector('.table-card').scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });

    // Admin searches and filters
    document.getElementById('admin-search-input').addEventListener('input', renderBookingTable);
    document.getElementById('admin-court-filter').addEventListener('change', renderBookingTable);
  }

  // ==========================================================================
  // INITIALIZE START
  // ==========================================================================
  initApp();

});
