// Coco Villa Unawatuna - Official Document Logic & Calculations

(function () {
  const DOC_TYPES = {
    stay_invoice: {
      title: "STAY INVOICE",
      breakfastOnlyTitle: "BREAKFAST INVOICE",
      badgeText: "UNPAID — DUE AT CHECK-IN",
      badgeClass: "unpaid",
      prefix: "INV",
      defaultChannel: "Booking.com",
      showOta: true,
      showAdvancePct: false,
      showAdvancePaid: false,
      convertibleTo: "payment_receipt"
    },
    payment_receipt: {
      title: "PAYMENT RECEIPT",
      breakfastOnlyTitle: "BREAKFAST PAYMENT RECEIPT",
      badgeText: "PAID IN FULL",
      badgeClass: "paid",
      prefix: "REC",
      defaultChannel: "Booking.com",
      showOta: true,
      showAdvancePct: false,
      showAdvancePaid: false,
      convertibleTo: null
    },
    advance_request: {
      title: "ADVANCE PAYMENT REQUEST",
      breakfastOnlyTitle: "ADVANCE PAYMENT REQUEST",
      badgeText: "PRO-FORMA QUOTE — ADVANCE REQUIRED",
      badgeClass: "unpaid",
      prefix: "REQ",
      defaultChannel: "Direct Reservation",
      showOta: false,
      showAdvancePct: true,
      showAdvancePaid: false,
      convertibleTo: "advance_receipt"
    },
    advance_receipt: {
      title: "ADVANCE PAYMENT RECEIPT",
      breakfastOnlyTitle: "ADVANCE PAYMENT RECEIPT",
      badgeText: "ADVANCE PAID — CONFIRMED",
      badgeClass: "partial",
      prefix: "ADV",
      defaultChannel: "Direct Reservation",
      showOta: false,
      showAdvancePct: false,
      showAdvancePaid: true,
      convertibleTo: null
    }
  };

  const BLANK_GUEST_LINE = "-------------------------------------";

  let state = {
    docType: "stay_invoice",
    seasonTheme: "normal",     // "normal", "christmas"
    billingScope: "room_only", // "room_only", "breakfast_included", "room_breakfast", "breakfast_only"
    roomSelection: "room1",    // "room1", "room2", "both"
    bfPriceMode: "per_guest",  // "per_guest", "manual_total", "included"
    currencyMode: "USD",       // "USD" (USD -> LKR), "USD_ONLY", "LKR"
    breakfastRows: []          // [{ date: "YYYY-MM-DD", guests: 2 }]
  };

  // DOM References
  const el = {
    presetGrid: document.getElementById("presetGrid"),
    seasonToggle: document.getElementById("seasonToggle"),
    billingScopeToggle: document.getElementById("billingScopeToggle"),
    roomSelectToggle: document.getElementById("roomSelectToggle"),
    currencyToggle: document.getElementById("currencyToggle"),
    guestName: document.getElementById("guestName"),
    guestCountry: document.getElementById("guestCountry"),
    countrySuggestions: document.getElementById("countrySuggestions"),
    guestIdNumber: document.getElementById("guestIdNumber"),
    bookingChannel: document.getElementById("bookingChannel"),
    bookingNumber: document.getElementById("bookingNumber"),
    bookingNumGroup: document.getElementById("bookingNumGroup"),
    roomStaySection: document.getElementById("roomStaySection"),
    checkInDate: document.getElementById("checkInDate"),
    checkOutDate: document.getElementById("checkOutDate"),
    guestsCount: document.getElementById("guestsCount"),
    priceInputMode: document.getElementById("priceInputMode"),
    singleRoomPriceGroup: document.getElementById("singleRoomPriceGroup"),
    bothRoomsPriceGroup: document.getElementById("bothRoomsPriceGroup"),
    priceValue: document.getElementById("priceValue"),
    priceValueLabel: document.getElementById("priceValueLabel"),
    room1PriceValue: document.getElementById("room1PriceValue"),
    room1PriceLabel: document.getElementById("room1PriceLabel"),
    room2PriceValue: document.getElementById("room2PriceValue"),
    room2PriceLabel: document.getElementById("room2PriceLabel"),
    exchangeRateRow: document.getElementById("exchangeRateRow"),
    sellingRate: document.getElementById("sellingRate"),
    breakfastSection: document.getElementById("breakfastSection"),
    bfPriceModeToggle: document.getElementById("bfPriceModeToggle"),
    bfRateInputsRow: document.getElementById("bfRateInputsRow"),
    bfPerGuestGroup: document.getElementById("bfPerGuestGroup"),
    bfManualTotalGroup: document.getElementById("bfManualTotalGroup"),
    breakfastRateLkr: document.getElementById("breakfastRateLkr"),
    breakfastManualLkr: document.getElementById("breakfastManualLkr"),
    bfIncludedNotice: document.getElementById("bfIncludedNotice"),
    bfSellingRateGroup: document.getElementById("bfSellingRateGroup"),
    bfSellingRate: document.getElementById("bfSellingRate"),
    breakfastRowsContainer: document.getElementById("breakfastRowsContainer"),
    btnAddBreakfastRow: document.getElementById("btnAddBreakfastRow"),
    advanceSection: document.getElementById("advanceSection"),
    advancePercentRow: document.getElementById("advancePercentRow"),
    advancePercent: document.getElementById("advancePercent"),
    advancePaidRow: document.getElementById("advancePaidRow"),
    advancePaidLkr: document.getElementById("advancePaidLkr"),
    advancePaidLabel: document.getElementById("advancePaidLabel"),
    checkInTime: document.getElementById("checkInTime"),
    checkOutTime: document.getElementById("checkOutTime"),
    docRefOverride: document.getElementById("docRefOverride"),
    docDate: document.getElementById("docDate"),
    optNetflix: document.getElementById("optNetflix"),
    optShowBreakfastNote: document.getElementById("optShowBreakfastNote"),
    optBreakfastNoteRate: document.getElementById("optBreakfastNoteRate"),
    optBreakfastNoteRateRow: document.getElementById("optBreakfastNoteRateRow"),
    btnPrintPdf: document.getElementById("btnPrintPdf"),
    btnConvertReceipt: document.getElementById("btnConvertReceipt"),
    btnCopyWa: document.getElementById("btnCopyWa"),
    btnReset: document.getElementById("btnReset"),
    waTemplateMode: document.getElementById("waTemplateMode"),
    waPreview: document.getElementById("waPreview"),
    historySection: document.getElementById("historySection"),
    recentSelect: document.getElementById("recentSelect"),
    a4Sheet: document.getElementById("a4Sheet"),
    viewThankYouTitle: document.getElementById("viewThankYouTitle"),
    viewThankYouSub: document.getElementById("viewThankYouSub")
  };

  // Formatting Helpers
  function fmtNum(val) {
    return Number(val || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function fmtDateDisplay(isoStr) {
    if (!isoStr) return "—";
    const [y, m, d] = isoStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dd = String(d).padStart(2, "0");
    const mm = String(m).padStart(2, "0");
    return `${days[dt.getDay()]}, ${dd}/${mm}/${y}`;
  }

  function calcNights(inStr, outStr) {
    if (!inStr || !outStr) return 0;
    const [y1, m1, d1] = inStr.split("-").map(Number);
    const [y2, m2, d2] = outStr.split("-").map(Number);
    const diff = (new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / (1000 * 60 * 60 * 24);
    return diff > 0 ? Math.round(diff) : 0;
  }

  function parseDefaultGuestCount() {
    const match = (el.guestsCount.value || "").match(/\d+/);
    return match ? Math.max(1, parseInt(match[0], 10)) : 2;
  }

  function getActiveSellingRate() {
    if (state.billingScope === "breakfast_only") {
      return parseFloat(el.bfSellingRate.value) || parseFloat(el.sellingRate.value) || VILLA_CONFIG.defaultSellingRate;
    }
    return parseFloat(el.sellingRate.value) || VILLA_CONFIG.defaultSellingRate;
  }

  // Check if advance payment applies (either Advance Payment Request OR Direct Reservation Stay-Only Invoice)
  function requiresAdvanceBreakdown() {
    if (state.docType === "advance_request") return true;
    if (
      state.docType === "stay_invoice" &&
      el.bookingChannel.value === "Direct Reservation" &&
      (state.billingScope === "room_only" || state.billingScope === "breakfast_included")
    ) {
      return true;
    }
    return false;
  }

  function generateRefNumber() {
    if (el.docRefOverride.value.trim()) return el.docRefOverride.value.trim();
    const cfg = DOC_TYPES[state.docType];
    const scopeTag = state.billingScope === "breakfast_only" ? "BF" :
                     el.bookingChannel.value === "Booking.com" ? "BDC" :
                     el.bookingChannel.value === "Airbnb" ? "ABB" : "DIR";
    const baseDate = state.billingScope === "breakfast_only"
      ? (state.breakfastRows[0]?.date || el.docDate.value || new Date().toISOString().slice(0, 10))
      : (el.checkInDate.value || new Date().toISOString().slice(0, 10));
    const year = baseDate.slice(0, 4);
    const bNum = el.bookingNumber.value.trim();
    if (bNum && cfg.showOta && state.billingScope !== "breakfast_only") {
      return `${cfg.prefix}-${scopeTag}-${year}-${bNum.slice(-4)}`;
    }
    const mmdd = baseDate.slice(5, 10).replace("-", "");
    return `${cfg.prefix}-${scopeTag}-${year}-${mmdd}`;
  }

  // Breakfast Rows Management
  function addBreakfastRow(dateStr, guestsNum) {
    const defaultDate = dateStr || el.checkInDate.value || el.docDate.value || new Date().toISOString().slice(0, 10);
    const defaultGuests = guestsNum !== undefined ? guestsNum : parseDefaultGuestCount();
    state.breakfastRows.push({ date: defaultDate, guests: defaultGuests });
    renderBreakfastInputs();
  }

  function renderBreakfastInputs() {
    el.breakfastRowsContainer.innerHTML = "";
    state.breakfastRows.forEach((row, idx) => {
      const div = document.createElement("div");
      div.className = "bf-entry-row";
      div.innerHTML = `
        <input type="date" class="bf-date-input" data-idx="${idx}" value="${row.date}" />
        <span class="bf-entry-label">Guests:</span>
        <input type="number" class="bf-guests-input" data-idx="${idx}" min="1" max="20" value="${row.guests}" />
        ${state.breakfastRows.length > 1 ? `<button type="button" class="btn-remove-row" data-idx="${idx}" title="Remove">&times;</button>` : ""}
      `;
      el.breakfastRowsContainer.appendChild(div);
    });
  }

  // Initialize Static Property Details
  function initBranding() {
    document.getElementById("docLogo").src = VILLA_CONFIG.logoDataUri;
    document.getElementById("propName").textContent = VILLA_CONFIG.propertyName.toUpperCase();
    document.getElementById("propAddress").textContent = VILLA_CONFIG.address;
    document.getElementById("propContact").textContent = `Tel / WhatsApp: ${VILLA_CONFIG.phone}  |  Web: ${VILLA_CONFIG.website}`;
    document.getElementById("footerSub").textContent = `${VILLA_CONFIG.propertyName}  •  ${VILLA_CONFIG.address}  •  ${VILLA_CONFIG.phone}  •  ${VILLA_CONFIG.website}`;

    const todayIso = new Date().toISOString().slice(0, 10);
    el.docDate.value = todayIso;
    el.checkInDate.value = todayIso;

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    el.checkOutDate.value = tomorrow.toISOString().slice(0, 10);

    const savedRate = localStorage.getItem("coco_selling_rate");
    const initRate = savedRate ? parseFloat(savedRate).toFixed(2) : VILLA_CONFIG.defaultSellingRate.toFixed(2);
    el.sellingRate.value = initRate;
    el.bfSellingRate.value = initRate;
    el.breakfastRateLkr.value = VILLA_CONFIG.breakfastPriceLkr;
    el.optBreakfastNoteRate.value = VILLA_CONFIG.breakfastPriceLkr;
    el.checkInTime.value = VILLA_CONFIG.defaultCheckInTime;
    el.checkOutTime.value = VILLA_CONFIG.defaultCheckOutTime;
    el.advancePercent.value = String(VILLA_CONFIG.defaultAdvancePercent);

    if (typeof COUNTRY_LIST !== "undefined" && Array.isArray(COUNTRY_LIST)) {
      el.countrySuggestions.innerHTML = COUNTRY_LIST.map(c => `<option value="${c}"></option>`).join("");
    }

    addBreakfastRow(todayIso, 2);
    loadHistoryDropdown();
  }

  function updateFormVisibility() {
    const cfg = DOC_TYPES[state.docType];
    const isBreakfastOnly = state.billingScope === "breakfast_only";
    const hasBreakfast = state.billingScope === "room_breakfast" || isBreakfastOnly;
    const showAdvPct = requiresAdvanceBreakdown();

    document.querySelectorAll(".preset-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.type === state.docType);
    });

    document.querySelectorAll(".season-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.season === state.seasonTheme);
    });

    document.querySelectorAll(".seg-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.scope === state.billingScope);
    });

    document.querySelectorAll(".room-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.room === state.roomSelection);
    });

    document.querySelectorAll(".bf-mode-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.bfmode === state.bfPriceMode);
    });

    el.roomStaySection.style.display = isBreakfastOnly ? "none" : "flex";
    el.breakfastSection.style.display = hasBreakfast ? "flex" : "none";
    el.bookingNumGroup.style.display = (cfg.showOta && !isBreakfastOnly) ? "block" : "none";

    // Breakfast pricing mode visibility
    el.bfPerGuestGroup.style.display = state.bfPriceMode === "per_guest" ? "block" : "none";
    el.bfManualTotalGroup.style.display = state.bfPriceMode === "manual_total" ? "block" : "none";
    el.bfIncludedNotice.style.display = state.bfPriceMode === "included" ? "block" : "none";
    const showBfSelling = isBreakfastOnly && state.currencyMode === "USD_ONLY" && state.bfPriceMode !== "included";
    el.bfSellingRateGroup.style.display = showBfSelling ? "block" : "none";
    el.bfRateInputsRow.style.display = (state.bfPriceMode !== "included" || showBfSelling) ? "flex" : "none";

    // Optional breakfast note rate visibility
    el.optBreakfastNoteRateRow.style.display = el.optShowBreakfastNote.checked ? "flex" : "none";

    el.advanceSection.style.display = (showAdvPct || cfg.showAdvancePaid) ? "flex" : "none";
    el.advancePercentRow.style.display = showAdvPct ? "flex" : "none";
    el.advancePaidRow.style.display = cfg.showAdvancePaid ? "flex" : "none";

    if (cfg.convertibleTo) {
      el.btnConvertReceipt.style.display = "inline-block";
      el.btnConvertReceipt.textContent = state.docType === "stay_invoice"
        ? "Mark Paid →"
        : "Record Deposit →";
    } else {
      el.btnConvertReceipt.style.display = "none";
    }

    document.querySelectorAll(".curr-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.curr === state.currencyMode);
    });

    const isUsd = state.currencyMode !== "LKR";
    const currCode = isUsd ? "USD" : "LKR";
    const modeText = el.priceInputMode.value === "nightly" ? "Per Night Rate" : "Total Room Price";
    const isBothRooms = state.roomSelection === "both";

    el.singleRoomPriceGroup.style.display = isBothRooms ? "none" : "flex";
    el.bothRoomsPriceGroup.style.display = isBothRooms ? "flex" : "none";
    el.priceValueLabel.textContent = `${modeText} (${currCode}) *`;
    el.room1PriceLabel.textContent = `Room 1 ${el.priceInputMode.value === "nightly" ? "Nightly" : "Total"} (${currCode}) *`;
    el.room2PriceLabel.textContent = `Room 2 ${el.priceInputMode.value === "nightly" ? "Nightly" : "Total"} (${currCode}) *`;

    el.exchangeRateRow.style.display = state.currencyMode === "USD" ? "flex" : "none";
    el.advancePaidLabel.textContent = state.currencyMode === "USD_ONLY"
      ? "Actual Advance Paid (USD) *"
      : "Actual Advance Paid (LKR) *";
  }

  function computeSingleRoomAmounts(rawVal, nights, rate, isNightly) {
    let usd = 0, nightlyUsd = 0, lkr = 0, nightlyLkr = 0;
    if (state.currencyMode === "LKR") {
      lkr = isNightly ? rawVal * nights : rawVal;
      nightlyLkr = nights > 0 ? lkr / nights : rawVal;
    } else {
      usd = isNightly ? rawVal * nights : rawVal;
      nightlyUsd = nights > 0 ? usd / nights : rawVal;
      lkr = Math.round(usd * rate * 100) / 100;
      nightlyLkr = nights > 0 ? lkr / nights : lkr;
    }
    return { usd, nightlyUsd, lkr, nightlyLkr };
  }

  function computeFinancials() {
    const isBreakfastOnly = state.billingScope === "breakfast_only";
    const isBreakfastIncluded = state.billingScope === "breakfast_included";
    const hasBreakfast = state.billingScope === "room_breakfast" || isBreakfastOnly;
    const hasAdvanceReq = requiresAdvanceBreakdown();
    const isBothRooms = state.roomSelection === "both";

    const nights = isBreakfastOnly ? 0 : calcNights(el.checkInDate.value, el.checkOutDate.value);
    const rate = getActiveSellingRate();
    const isNightly = el.priceInputMode.value === "nightly";

    let roomUsd = 0, nightlyUsd = 0, roomLkr = 0, nightlyLkr = 0;
    let room1 = { usd: 0, nightlyUsd: 0, lkr: 0, nightlyLkr: 0 };
    let room2 = { usd: 0, nightlyUsd: 0, lkr: 0, nightlyLkr: 0 };

    if (!isBreakfastOnly) {
      if (isBothRooms) {
        room1 = computeSingleRoomAmounts(parseFloat(el.room1PriceValue.value) || 0, nights, rate, isNightly);
        room2 = computeSingleRoomAmounts(parseFloat(el.room2PriceValue.value) || 0, nights, rate, isNightly);
        roomUsd = Math.round((room1.usd + room2.usd) * 100) / 100;
        roomLkr = Math.round((room1.lkr + room2.lkr) * 100) / 100;
      } else {
        const single = computeSingleRoomAmounts(parseFloat(el.priceValue.value) || 0, nights, rate, isNightly);
        roomUsd = single.usd;
        nightlyUsd = single.nightlyUsd;
        roomLkr = single.lkr;
        nightlyLkr = single.nightlyLkr;
      }
    }

    const bfRateLkr = el.breakfastRateLkr.value !== ""
      ? Math.max(0, parseFloat(el.breakfastRateLkr.value) || 0)
      : VILLA_CONFIG.breakfastPriceLkr;

    const bfNoteRateLkr = el.optBreakfastNoteRate.value !== ""
      ? Math.max(0, parseFloat(el.optBreakfastNoteRate.value) || 0)
      : bfRateLkr;

    let bfTotalGuests = 0;
    let bfTotalLkr = 0;
    const bfLineItems = [];

    if (hasBreakfast) {
      state.breakfastRows.forEach(row => {
        const g = Math.max(0, parseInt(row.guests, 10) || 0);
        let lineLkr = 0;
        if (state.bfPriceMode === "per_guest") {
          lineLkr = Math.round(g * bfRateLkr * 100) / 100;
        }
        const lineUsd = rate > 0 ? Math.round((lineLkr / rate) * 100) / 100 : 0;
        bfTotalGuests += g;
        bfTotalLkr += lineLkr;
        bfLineItems.push({ date: row.date, guests: g, lineLkr, lineUsd });
      });

      if (state.bfPriceMode === "manual_total") {
        bfTotalLkr = Math.max(0, parseFloat(el.breakfastManualLkr.value) || 0);
      } else if (state.bfPriceMode === "included") {
        bfTotalLkr = 0;
      }
    }

    const bfTotalUsd = rate > 0 ? Math.round((bfTotalLkr / rate) * 100) / 100 : 0;
    const grandTotalLkr = Math.round((roomLkr + bfTotalLkr) * 100) / 100;
    const grandTotalUsd = Math.round((roomUsd + bfTotalUsd) * 100) / 100;

    const advPct = parseFloat(el.advancePercent.value) || VILLA_CONFIG.defaultAdvancePercent;
    const reqAdvUsd = Math.round(grandTotalUsd * (advPct / 100) * 100) / 100;
    const reqRemUsd = Math.round((grandTotalUsd - reqAdvUsd) * 100) / 100;
    const reqAdvLkr = Math.round(grandTotalLkr * (advPct / 100) * 100) / 100;
    const reqRemLkr = Math.round((grandTotalLkr - reqAdvLkr) * 100) / 100;

    const paidInput = parseFloat(el.advancePaidLkr.value) || 0;
    let paidLkr = 0, paidUsd = 0, remLkr = 0, remUsd = 0;

    if (state.currencyMode === "USD_ONLY") {
      paidUsd = paidInput;
      remUsd = Math.max(0, Math.round((grandTotalUsd - paidUsd) * 100) / 100);
    } else {
      paidLkr = paidInput;
      remLkr = Math.max(0, Math.round((grandTotalLkr - paidLkr) * 100) / 100);
      if (state.currencyMode === "USD" && rate > 0) {
        paidUsd = Math.round((paidLkr / rate) * 100) / 100;
        remUsd = Math.round((remLkr / rate) * 100) / 100;
      }
    }

    return {
      isBreakfastOnly, isBreakfastIncluded, hasBreakfast, hasAdvanceReq, isBothRooms,
      nights, rate,
      roomUsd, nightlyUsd, roomLkr, nightlyLkr,
      room1, room2,
      bfRateLkr, bfNoteRateLkr, bfTotalGuests, bfTotalLkr, bfTotalUsd, bfLineItems,
      grandTotalLkr, grandTotalUsd,
      advPct, reqAdvUsd, reqRemUsd, reqAdvLkr, reqRemLkr,
      paidLkr, paidUsd, remLkr, remUsd
    };
  }

  function getRoomDisplayLabel() {
    if (state.roomSelection === "both") return "Room 1 & Room 2 (2 Rooms)";
    return state.roomSelection === "room2" ? "Room 2" : "Room 1";
  }

  function renderPreview() {
    updateFormVisibility();
    const cfg = DOC_TYPES[state.docType];
    const calc = computeFinancials();
    const rawGuestName = el.guestName.value.trim();
    const displayGuestName = rawGuestName || BLANK_GUEST_LINE;
    const refNum = generateRefNumber();

    // Season Theme (Normal vs Christmas)
    const isChristmas = state.seasonTheme === "christmas";
    el.a4Sheet.classList.toggle("theme-christmas", isChristmas);
    el.viewThankYouTitle.textContent = isChristmas
      ? "Merry Christmas from Coco Villa Unawatuna."
      : "Thank you for choosing Coco Villa Unawatuna.";
    el.viewThankYouSub.textContent = isChristmas
      ? "Wishing you a warm, joyful, and memorable festive stay in Sri Lanka."
      : "We look forward to making your stay in Sri Lanka memorable.";

    // Header & Meta
    const badge = document.getElementById("docBadge");
    if (state.docType === "stay_invoice" && calc.hasAdvanceReq) {
      badge.textContent = `${calc.advPct}% ADVANCE REQUIRED TO CONFIRM`;
    } else {
      badge.textContent = cfg.badgeText;
    }
    badge.className = `status-badge ${cfg.badgeClass}`;
    document.getElementById("docTitle").textContent = calc.isBreakfastOnly ? cfg.breakfastOnlyTitle : cfg.title;
    document.getElementById("viewDocRef").textContent = refNum;
    document.getElementById("viewIssueDate").textContent = fmtDateDisplay(el.docDate.value);
    document.getElementById("viewChannel").textContent = el.bookingChannel.value;

    const bRow = document.getElementById("viewBookingRow");
    if (cfg.showOta && !calc.isBreakfastOnly && el.bookingNumber.value.trim()) {
      bRow.style.display = "table-row";
      document.getElementById("viewBookingNum").textContent = `#${el.bookingNumber.value.trim()}`;
    } else {
      bRow.style.display = "none";
    }

    // Guest Card (uses "-------------------------------------" if blank)
    document.getElementById("viewGuestName").textContent = displayGuestName;
    const country = el.guestCountry.value.trim();
    const cRow = document.getElementById("viewCountryRow");
    if (country) {
      cRow.style.display = "table-row";
      document.getElementById("viewGuestCountry").textContent = country;
    } else {
      cRow.style.display = "none";
    }

    const idNum = el.guestIdNumber.value.trim();
    const idRow = document.getElementById("viewIdRow");
    if (idNum) {
      idRow.style.display = "table-row";
      document.getElementById("viewGuestId").textContent = idNum;
    } else {
      idRow.style.display = "none";
    }

    // Schedule Card
    const scheduleTitle = document.getElementById("scheduleCardTitle");
    const scheduleBody = document.getElementById("scheduleCardBody");

    if (calc.isBreakfastOnly) {
      document.getElementById("viewGuestsUnits").textContent = `Breakfast Service (${calc.bfTotalGuests} ${calc.bfTotalGuests === 1 ? "Guest" : "Guests"})`;
      scheduleTitle.textContent = "BREAKFAST SCHEDULE";
      const rowsHtml = calc.bfLineItems.map(item => `
        <tr>
          <td class="kv-key">${fmtDateDisplay(item.date)}:</td>
          <td class="kv-val">${item.guests} ${item.guests === 1 ? "Guest" : "Guests"}</td>
        </tr>
      `).join("");
      scheduleBody.innerHTML = `<table class="mini-kv-table">${rowsHtml}</table>`;
    } else {
      document.getElementById("viewGuestsUnits").textContent = `${el.guestsCount.value} • ${getRoomDisplayLabel()}`;
      scheduleTitle.textContent = "RESERVATION SCHEDULE";
      scheduleBody.innerHTML = `
        <table class="mini-kv-table">
          <tr>
            <td class="kv-key">Check-in:</td>
            <td class="kv-val">${fmtDateDisplay(el.checkInDate.value)} (${el.checkInTime.value})</td>
          </tr>
          <tr>
            <td class="kv-key">Check-out:</td>
            <td class="kv-val">${fmtDateDisplay(el.checkOutDate.value)} (${el.checkOutTime.value})</td>
          </tr>
          <tr>
            <td class="kv-key">Duration:</td>
            <td class="kv-val">${calc.nights} ${calc.nights === 1 ? "Night" : "Nights"}</td>
          </tr>
        </table>
      `;
    }

    // Itemized Table Rows
    const showUnitRate = calc.isBreakfastOnly || el.priceInputMode.value === "nightly";
    document.getElementById("thUnitRate").style.display = showUnitRate ? "" : "none";
    document.getElementById("thDesc").style.width = showUnitRate ? "50%" : "64%";
    document.getElementById("thQty").style.width = showUnitRate ? "14%" : "16%";
    document.getElementById("thAmount").style.width = showUnitRate ? "18%" : "20%";

    const itemsBody = document.getElementById("itemsBody");
    let rowsHtml = "";

    if (!calc.isBreakfastOnly) {
      const mealLabel = calc.isBreakfastIncluded
        ? "Room (Breakfast Included)"
        : calc.hasBreakfast
        ? (state.bfPriceMode === "included" ? "Room (Breakfast Included)" : "Room + Breakfast Plan")
        : "Room Only";

      const renderRoomRow = (roomTitle, nightlyLkrVal, nightlyUsdVal, totalLkrVal, totalUsdVal) => {
        const rateDisplay = state.currencyMode === "LKR"
          ? `LKR ${fmtNum(nightlyLkrVal)}`
          : `US$ ${fmtNum(nightlyUsdVal)}`;
        const amtDisplay = state.currencyMode === "LKR"
          ? `LKR ${fmtNum(totalLkrVal)}`
          : `US$ ${fmtNum(totalUsdVal)}`;
        const unitColHtml = showUnitRate ? `<td class="num-col">${rateDisplay}</td>` : "";
        return `
          <tr>
            <td>
              <strong>${roomTitle}</strong><br />
              <span class="item-sub">${mealLabel} &bull; All Taxes &amp; Service Charges Included</span>
            </td>
            <td class="num-col">${calc.nights} ${calc.nights === 1 ? "Night" : "Nights"}</td>
            ${unitColHtml}
            <td class="num-col"><strong>${amtDisplay}</strong></td>
          </tr>
        `;
      };

      if (calc.isBothRooms) {
        rowsHtml += renderRoomRow("Private Villa Accommodation &mdash; Room 1", calc.room1.nightlyLkr, calc.room1.nightlyUsd, calc.room1.lkr, calc.room1.usd);
        rowsHtml += renderRoomRow("Private Villa Accommodation &mdash; Room 2", calc.room2.nightlyLkr, calc.room2.nightlyUsd, calc.room2.lkr, calc.room2.usd);
      } else {
        const rName = state.roomSelection === "room2" ? "Room 2" : "Room 1";
        rowsHtml += renderRoomRow(`Private Villa Accommodation &mdash; ${rName}`, calc.nightlyLkr, calc.nightlyUsd, calc.roomLkr, calc.roomUsd);
      }
    }

    if (calc.hasBreakfast) {
      if (state.bfPriceMode === "manual_total") {
        const datesSummary = calc.bfLineItems.map(i => `${fmtDateDisplay(i.date)} (${i.guests})`).join(", ");
        const bfTotalDisplay = state.currencyMode === "USD_ONLY"
          ? `US$ ${fmtNum(calc.bfTotalUsd)}`
          : `LKR ${fmtNum(calc.bfTotalLkr)}`;
        const bfUnitColHtml = showUnitRate ? `<td class="num-col">Manual Rate</td>` : "";
        rowsHtml += `
          <tr>
            <td>
              <strong>Fresh Villa Breakfast &mdash; Custom Package</strong><br />
              <span class="item-sub">Dates: ${datesSummary}</span>
            </td>
            <td class="num-col">${calc.bfTotalGuests} ${calc.bfTotalGuests === 1 ? "Guest" : "Guests"}</td>
            ${bfUnitColHtml}
            <td class="num-col"><strong>${bfTotalDisplay}</strong></td>
          </tr>
        `;
      } else {
        calc.bfLineItems.forEach(item => {
          let bfUnitDisplay, bfLineDisplay, subText;
          if (state.bfPriceMode === "included") {
            bfUnitDisplay = "Included";
            bfLineDisplay = "LKR 0.00";
            subText = `Prepared fresh for ${item.guests} ${item.guests === 1 ? "guest" : "guests"} (Included in Price)`;
          } else {
            bfUnitDisplay = state.currencyMode === "USD_ONLY"
              ? `US$ ${fmtNum(calc.rate > 0 ? calc.bfRateLkr / calc.rate : 0)}`
              : `LKR ${fmtNum(calc.bfRateLkr)}`;
            bfLineDisplay = state.currencyMode === "USD_ONLY"
              ? `US$ ${fmtNum(item.lineUsd)}`
              : `LKR ${fmtNum(item.lineLkr)}`;
            subText = `Prepared fresh for ${item.guests} ${item.guests === 1 ? "guest" : "guests"} @ LKR ${fmtNum(calc.bfRateLkr)} / guest`;
          }
          const bfUnitColHtml = showUnitRate ? `<td class="num-col">${bfUnitDisplay}</td>` : "";

          rowsHtml += `
            <tr>
              <td>
                <strong>Fresh Villa Breakfast &mdash; ${fmtDateDisplay(item.date)}</strong><br />
                <span class="item-sub">${subText}</span>
              </td>
              <td class="num-col">${item.guests} ${item.guests === 1 ? "Guest" : "Guests"}</td>
              ${bfUnitColHtml}
              <td class="num-col"><strong>${bfLineDisplay}</strong></td>
            </tr>
          `;
        });
      }
    }

    itemsBody.innerHTML = rowsHtml;

    // Policy & Amenities
    const policyBox = document.getElementById("viewPolicyBox");
    const policyText = document.getElementById("viewPolicyText");
    if (state.docType === "payment_receipt") {
      policyBox.style.borderLeftColor = "#16a34a";
      policyBox.style.background = "#f0fdf4";
      policyBox.style.borderColor = "#bbf7d0";
      policyText.textContent = "Settled in full via LKR Cash. Thank you for your payment!";
    } else if (state.docType === "advance_receipt") {
      policyBox.style.borderLeftColor = "#0284c7";
      policyBox.style.background = "#f0f9ff";
      policyBox.style.borderColor = "#bae6fd";
      policyText.textContent = `Advance deposit received. Remaining balance is payable in LKR Cash upon check-in. (${VILLA_CONFIG.cashOnlyNotice})`;
    } else if (calc.hasAdvanceReq) {
      policyBox.style.borderLeftColor = "#d97706";
      policyBox.style.background = "#fffbeb";
      policyBox.style.borderColor = "#fde68a";
      policyText.textContent = `A ${calc.advPct}% advance payment is required to confirm your reservation dates. Remaining balance is due at check-in. (${VILLA_CONFIG.cashOnlyNotice})`;
    } else {
      policyBox.style.borderLeftColor = "#d97706";
      policyBox.style.background = "#fffbeb";
      policyBox.style.borderColor = "#fde68a";
      policyText.textContent = VILLA_CONFIG.cashOnlyNotice;
    }

    const incItems = [];
    if (el.optNetflix.checked && !calc.isBreakfastOnly) {
      incItems.push("✓ Complimentary Netflix included in room");
    }
    if (el.optShowBreakfastNote.checked) {
      if (calc.isBreakfastIncluded || (calc.hasBreakfast && state.bfPriceMode === "included")) {
        incItems.push("✓ Fresh Villa Breakfast Included");
      } else if (calc.hasBreakfast && state.bfPriceMode === "manual_total") {
        incItems.push(`✓ Breakfast Package Applied: LKR ${fmtNum(calc.bfTotalLkr)} total`);
      } else if (calc.hasBreakfast) {
        incItems.push(`✓ Breakfast Rate Applied: LKR ${fmtNum(calc.bfRateLkr)} per guest`);
      } else {
        incItems.push(`✓ Breakfast Info: Available on request at LKR ${fmtNum(calc.bfNoteRateLkr)} per guest`);
      }
    }
    const incBox = document.getElementById("viewInclusionsBox");
    incBox.style.display = incItems.length ? "block" : "none";
    incBox.innerHTML = incItems.join("<br />");

    renderTotalsTable(calc);
    renderWhatsAppMessage(calc, rawGuestName, refNum);
  }

  function renderTotalsTable(calc) {
    const tbl = document.getElementById("totalsTable");
    let rows = "";

    if (state.currencyMode === "USD") {
      if (!calc.isBreakfastOnly) {
        const rLabel = calc.isBothRooms ? "Rooms Subtotal (USD)" : "Room Subtotal (USD)";
        const rLkrLabel = calc.isBothRooms ? `Rooms in LKR (@ ${fmtNum(calc.rate)})` : `Room in LKR (@ ${fmtNum(calc.rate)})`;
        rows += `<tr><td>${rLabel}</td><td>US$ ${fmtNum(calc.roomUsd)}</td></tr>`;
        rows += `<tr><td>${rLkrLabel}</td><td>LKR ${fmtNum(calc.roomLkr)}</td></tr>`;
      }
      if (calc.hasBreakfast) {
        const bfValStr = state.bfPriceMode === "included" ? "Included" : `LKR ${fmtNum(calc.bfTotalLkr)}`;
        rows += `<tr><td>Breakfast (${calc.bfTotalGuests} ${calc.bfTotalGuests === 1 ? "Guest" : "Guests"})</td><td>${bfValStr}</td></tr>`;
      }
      rows += `<tr class="grand-total"><td>TOTAL AMOUNT (LKR)</td><td>LKR ${fmtNum(calc.grandTotalLkr)}</td></tr>`;
      rows += `<tr class="sub-equiv"><td>USD Equivalent</td><td>US$ ${fmtNum(calc.grandTotalUsd)}</td></tr>`;

      if (state.docType === "payment_receipt") {
        rows += `<tr class="highlight-row"><td>Paid in Full (LKR Cash)</td><td>LKR ${fmtNum(calc.grandTotalLkr)}</td></tr>`;
        rows += `<tr><td>Balance Due</td><td>LKR 0.00</td></tr>`;
      } else if (calc.hasAdvanceReq) {
        rows += `<tr class="due-row"><td>${calc.advPct}% Advance Required</td><td>LKR ${fmtNum(calc.reqAdvLkr)} (US$ ${fmtNum(calc.reqAdvUsd)})</td></tr>`;
        rows += `<tr><td>Balance at Check-in</td><td>LKR ${fmtNum(calc.reqRemLkr)} (US$ ${fmtNum(calc.reqRemUsd)})</td></tr>`;
      } else if (state.docType === "advance_receipt") {
        rows += `<tr class="highlight-row"><td>Advance Paid</td><td>LKR ${fmtNum(calc.paidLkr)} (US$ ${fmtNum(calc.paidUsd)})</td></tr>`;
        rows += `<tr class="due-row"><td>Remaining Balance Due</td><td>LKR ${fmtNum(calc.remLkr)} (US$ ${fmtNum(calc.remUsd)})</td></tr>`;
      }
    } else if (state.currencyMode === "USD_ONLY") {
      if (!calc.isBreakfastOnly) {
        rows += `<tr><td>${calc.isBothRooms ? "Rooms Subtotal (USD)" : "Room Subtotal (USD)"}</td><td>US$ ${fmtNum(calc.roomUsd)}</td></tr>`;
      }
      if (calc.hasBreakfast) {
        const bfValStr = state.bfPriceMode === "included" ? "Included" : `US$ ${fmtNum(calc.bfTotalUsd)}`;
        rows += `<tr><td>Breakfast (${calc.bfTotalGuests} ${calc.bfTotalGuests === 1 ? "Guest" : "Guests"})</td><td>${bfValStr}</td></tr>`;
      }
      rows += `<tr class="grand-total"><td>TOTAL AMOUNT (USD)</td><td>US$ ${fmtNum(calc.grandTotalUsd)}</td></tr>`;

      if (state.docType === "payment_receipt") {
        rows += `<tr class="highlight-row"><td>Paid in Full</td><td>US$ ${fmtNum(calc.grandTotalUsd)}</td></tr>`;
        rows += `<tr><td>Balance Due</td><td>US$ 0.00</td></tr>`;
      } else if (calc.hasAdvanceReq) {
        rows += `<tr class="due-row"><td>${calc.advPct}% Advance Required</td><td>US$ ${fmtNum(calc.reqAdvUsd)}</td></tr>`;
        rows += `<tr><td>Balance at Check-in</td><td>US$ ${fmtNum(calc.reqRemUsd)}</td></tr>`;
      } else if (state.docType === "advance_receipt") {
        rows += `<tr class="highlight-row"><td>Advance Paid</td><td>US$ ${fmtNum(calc.paidUsd)}</td></tr>`;
        rows += `<tr class="due-row"><td>Remaining Balance Due</td><td>US$ ${fmtNum(calc.remUsd)}</td></tr>`;
      }
    } else {
      if (!calc.isBreakfastOnly && calc.hasBreakfast) {
        rows += `<tr><td>${calc.isBothRooms ? "Rooms Subtotal (LKR)" : "Room Subtotal (LKR)"}</td><td>LKR ${fmtNum(calc.roomLkr)}</td></tr>`;
      }
      if (calc.hasBreakfast) {
        const bfValStr = state.bfPriceMode === "included" ? "Included" : `LKR ${fmtNum(calc.bfTotalLkr)}`;
        rows += `<tr><td>Breakfast (${calc.bfTotalGuests} ${calc.bfTotalGuests === 1 ? "Guest" : "Guests"})</td><td>${bfValStr}</td></tr>`;
      }
      rows += `<tr class="grand-total"><td>TOTAL AMOUNT (LKR)</td><td>LKR ${fmtNum(calc.grandTotalLkr)}</td></tr>`;

      if (state.docType === "payment_receipt") {
        rows += `<tr class="highlight-row"><td>Paid in Full (LKR Cash)</td><td>LKR ${fmtNum(calc.grandTotalLkr)}</td></tr>`;
        rows += `<tr><td>Balance Due</td><td>LKR 0.00</td></tr>`;
      } else if (calc.hasAdvanceReq) {
        rows += `<tr class="due-row"><td>${calc.advPct}% Advance Required</td><td>LKR ${fmtNum(calc.reqAdvLkr)}</td></tr>`;
        rows += `<tr><td>Balance at Check-in</td><td>LKR ${fmtNum(calc.reqRemLkr)}</td></tr>`;
      } else if (state.docType === "advance_receipt") {
        rows += `<tr class="highlight-row"><td>Advance Paid (LKR)</td><td>LKR ${fmtNum(calc.paidLkr)}</td></tr>`;
        rows += `<tr class="due-row"><td>Remaining Balance Due</td><td>LKR ${fmtNum(calc.remLkr)}</td></tr>`;
      }
    }

    tbl.innerHTML = rows;
  }

  function resolveWaScenario(calc) {
    const mode = el.waTemplateMode.value;
    if (mode && mode !== "auto") return mode;
    if (state.docType === "stay_invoice") {
      return calc.hasAdvanceReq ? "stay_before_booking" : "stay_inhouse";
    }
    if (state.docType === "payment_receipt") return "receipt_during_stay";
    if (state.docType === "advance_request") return "advance_request";
    return "advance_receipt";
  }

  function renderWhatsAppMessage(calc, rawGuestName, refNum) {
    const greetingName = rawGuestName ? rawGuestName.split(" ")[0] : "Guest";
    const inDate = fmtDateDisplay(el.checkInDate.value);
    const outDate = fmtDateDisplay(el.checkOutDate.value);
    const bNum = el.bookingNumber.value.trim();
    const bTag = bNum ? ` (#${bNum})` : "";
    const roomLabel = calc.isBothRooms ? "Room 1 & Room 2 (Both Rooms)" : getRoomDisplayLabel();
    const holidayNote = state.seasonTheme === "christmas" ? " Wishing you a very Merry Christmas & joyful holidays! 🎄✨" : "";
    let msg = "";

    // 1. Breakfast-Only Messages
    if (calc.isBreakfastOnly) {
      const bfDatesSummary = calc.bfLineItems
        .map(item => `${fmtDateDisplay(item.date)} (${item.guests} ${item.guests === 1 ? "guest" : "guests"})`)
        .join(", ");
      const totalStr = state.bfPriceMode === "included"
        ? "*Included in your stay*"
        : state.currencyMode === "USD_ONLY"
        ? `*US$ ${fmtNum(calc.grandTotalUsd)}*`
        : `*LKR ${fmtNum(calc.grandTotalLkr)}*`;

      if (state.docType === "payment_receipt") {
        msg = `Dear ${greetingName}, 🌿✨\n\n` +
              `Thank you so much for your payment! We are pleased to confirm that we have received ${totalStr} in LKR cash for your breakfast service on *${bfDatesSummary}* (${roomLabel}).\n\n` +
              `Attached is your official payment receipt (${refNum}). We hope you enjoyed your breakfast and wish you a wonderful day ahead at *${VILLA_CONFIG.propertyName}*! ☕🥞🌴${holidayNote}`;
      } else {
        const rateDetail = state.bfPriceMode === "manual_total"
          ? `(Total: ${totalStr})`
          : state.bfPriceMode === "included"
          ? `(Included in your stay)`
          : `at *LKR ${fmtNum(calc.bfRateLkr)} per guest* (Total: ${totalStr})`;
        msg = `Warm greetings from *${VILLA_CONFIG.propertyName}*, ${greetingName}! 🌿✨\n\n` +
              `Attached is the invoice (${refNum}) for your breakfast service on *${bfDatesSummary}* (${roomLabel}) ${rateDetail}.\n\n` +
              `Whenever is most convenient for you, we kindly request that you settle this amount in *LKR cash*, as we currently accept cash payments only. Please let us know if you need anything at all! ☕🥞🌴${holidayNote}`;
      }
      el.waPreview.value = msg;
      return;
    }

    // 2. Room Stay / Room + Breakfast Messages tailored by Scenario
    const bfClause = (calc.isBreakfastIncluded || (calc.hasBreakfast && state.bfPriceMode === "included"))
      ? " (breakfast included)"
      : calc.hasBreakfast
      ? ` including breakfast for ${calc.bfTotalGuests} ${calc.bfTotalGuests === 1 ? "guest" : "guests"} (LKR ${fmtNum(calc.bfTotalLkr)})`
      : "";

    const totalAmtStr = state.currencyMode === "LKR"
      ? `*LKR ${fmtNum(calc.grandTotalLkr)}*`
      : state.currencyMode === "USD_ONLY"
      ? `*US$ ${fmtNum(calc.grandTotalUsd)}*`
      : `*LKR ${fmtNum(calc.grandTotalLkr)}* (US$ ${fmtNum(calc.grandTotalUsd)} at Sampath Bank's USD selling rate of ${fmtNum(calc.rate)} LKR)`;

    const advAmtStr = state.currencyMode === "LKR"
      ? `*LKR ${fmtNum(calc.reqAdvLkr)}*`
      : state.currencyMode === "USD_ONLY"
      ? `*US$ ${fmtNum(calc.reqAdvUsd)}*`
      : `*US$ ${fmtNum(calc.reqAdvUsd)} (LKR ${fmtNum(calc.reqAdvLkr)})*`;

    const remAmtStr = state.currencyMode === "LKR"
      ? `*LKR ${fmtNum(calc.reqRemLkr)}*`
      : state.currencyMode === "USD_ONLY"
      ? `*US$ ${fmtNum(calc.reqRemUsd)}*`
      : `*US$ ${fmtNum(calc.reqRemUsd)} (LKR ${fmtNum(calc.reqRemLkr)})*`;

    const paidStr = state.currencyMode === "USD_ONLY"
      ? `*US$ ${fmtNum(calc.grandTotalUsd)}*`
      : `*LKR ${fmtNum(calc.grandTotalLkr)}*`;

    const scenario = resolveWaScenario(calc);

    if (scenario === "stay_before_booking") {
      if (calc.hasAdvanceReq) {
        msg = `Warm greetings from *${VILLA_CONFIG.propertyName}*, ${greetingName}! 🌿✨\n\n` +
              `Thank you for your inquiry to stay with us in *${roomLabel}* from *${inDate}* to *${outDate}* (${calc.nights} ${calc.nights === 1 ? "night" : "nights"}${bfClause}). Attached is your official Stay Invoice (${refNum}) for a total of ${totalAmtStr} (all taxes included).\n\n` +
              `To confirm and secure your reservation dates, we kindly request a *${calc.advPct}% advance payment of ${advAmtStr}*, with the remaining balance of ${remAmtStr} payable in *LKR cash* upon check-in.\n\n` +
              `Please let us know once you are ready to proceed, and we will be delighted to assist you. Looking forward to welcoming you to Unawatuna! 😊🌴${holidayNote}`;
      } else {
        msg = `Warm greetings from *${VILLA_CONFIG.propertyName}*, ${greetingName}! 🌿✨\n\n` +
              `Thank you for choosing to stay with us in *${roomLabel}* from *${inDate}* to *${outDate}* (${calc.nights} ${calc.nights === 1 ? "night" : "nights"}${bfClause}). Attached is your official Stay Invoice (${refNum}) for ${totalAmtStr} (all taxes included).\n\n` +
              `Please note that our standard check-in time is *${el.checkInTime.value}* and check-out is *${el.checkOutTime.value}*. Payment is settled in *LKR cash* upon check-in. Looking forward to welcoming you to Unawatuna! 😊🌴${holidayNote}`;
      }
    } else if (scenario === "stay_inhouse") {
      msg = `Warm greetings from *${VILLA_CONFIG.propertyName}*, ${greetingName}! 🌿✨\n\n` +
            `We hope you are having a wonderful stay with us in *${roomLabel}*! Attached is the official Stay Invoice (${refNum}) for your ${el.bookingChannel.value} reservation${bTag} from *${inDate}* to *${outDate}* (${calc.nights} ${calc.nights === 1 ? "night" : "nights"}${bfClause}) for ${totalAmtStr}.\n\n` +
            `Whenever you have a free moment today, could you kindly help us settle the balance in *LKR cash* (as we currently accept cash payments only)? Thank you so much for your kind cooperation, and please let us know if there is anything we can do to make your stay even more comfortable! 😊🌴${holidayNote}`;
    } else if (scenario === "stay_after_checkout") {
      msg = `Dear ${greetingName}, 🌿✨\n\n` +
            `Thank you so much for staying with us in *${roomLabel}* at *${VILLA_CONFIG.propertyName}* from *${inDate}* to *${outDate}*! We truly hope you had a wonderful time in Unawatuna.\n\n` +
            `Attached is your official Stay Invoice (${refNum}) for ${calc.nights} ${calc.nights === 1 ? "night" : "nights"}${bfClause}, totaling ${totalAmtStr}.\n\n` +
            `Whenever convenient, could you kindly arrange the settlement of this invoice? Please feel free to reach out if you have any questions. Wishing you safe travels ahead! 😊🌴${holidayNote}`;
    } else if (scenario === "receipt_during_stay") {
      msg = `Dear ${greetingName}, 🌿✨\n\n` +
            `Thank you so much! We are pleased to confirm that we have received your full cash payment of ${paidStr} for *${roomLabel}* at *${VILLA_CONFIG.propertyName}* (${inDate} – ${outDate}).\n\n` +
            `Attached is your official Payment Receipt (${refNum}) for your records. We hope you enjoy the rest of your stay with us! Please let us know if you need anything at all—our standard check-out time is *${el.checkOutTime.value}*. 😊🌴${holidayNote}`;
    } else if (scenario === "receipt_at_checkout") {
      msg = `Dear ${greetingName}, 🌿✨\n\n` +
            `Thank you so much for staying with us in *${roomLabel}* at *${VILLA_CONFIG.propertyName}* (${inDate} – ${outDate}) and for settling your full payment of ${paidStr} at check-out.\n\n` +
            `Attached is your official Payment Receipt (${refNum}) for your records. It was a pleasure hosting you, and we wish you safe travels and a wonderful journey ahead! 😊🌴${holidayNote}`;
    } else if (scenario === "advance_request") {
      msg = `Warm greetings from *${VILLA_CONFIG.propertyName}*, ${greetingName}! 🌿✨\n\n` +
            `We would be delighted to host you in *${roomLabel}* from *${inDate}* to *${outDate}* (${calc.nights} ${calc.nights === 1 ? "night" : "nights"}${bfClause}). Attached is your Advance Payment Request (${refNum}) with the full stay breakdown:\n\n` +
            `• *Total Stay Amount:* ${totalAmtStr} *(all taxes & service charges included)*\n` +
            `• *${calc.advPct}% Advance Deposit Required:* ${advAmtStr}\n` +
            `• *Remaining Balance at Check-in:* ${remAmtStr} *(payable in LKR cash)*\n\n` +
            `To lock in your dates, please arrange the *${calc.advPct}% advance payment* at your earliest convenience. Please feel free to reach out if you have any questions—we look forward to welcoming you! 😊🌴${holidayNote}`;
    } else if (scenario === "advance_receipt") {
      const paidLine = state.currencyMode === "USD_ONLY"
        ? `*US$ ${fmtNum(calc.paidUsd)}*`
        : state.currencyMode === "LKR"
        ? `*LKR ${fmtNum(calc.paidLkr)}*`
        : `*LKR ${fmtNum(calc.paidLkr)}* (US$ ${fmtNum(calc.paidUsd)})`;

      const remLine = state.currencyMode === "USD_ONLY"
        ? `*US$ ${fmtNum(calc.remUsd)}*`
        : state.currencyMode === "LKR"
        ? `*LKR ${fmtNum(calc.remLkr)}*`
        : `*LKR ${fmtNum(calc.remLkr)}* (US$ ${fmtNum(calc.remUsd)})`;

      msg = `Dear ${greetingName}, 🌿✨\n\n` +
            `Thank you so much! We have safely received your advance payment of ${paidLine}, and your reservation for *${roomLabel}* at *${VILLA_CONFIG.propertyName}* is now officially confirmed!\n\n` +
            `• *Check-in:* ${inDate} (from ${el.checkInTime.value})\n` +
            `• *Check-out:* ${outDate} (by ${el.checkOutTime.value})\n` +
            `• *Advance Received:* ${paidLine}\n` +
            `• *Remaining Balance:* ${remLine} — payable in *LKR cash* upon check-in\n\n` +
            `Attached is your official Advance Payment Receipt (${refNum}). We truly look forward to welcoming you to Unawatuna! 😊🌴${holidayNote}`;
    }

    el.waPreview.value = msg;
  }

  // Save & Load Recent Guest Records
  function saveCurrentRecord() {
    const guest = el.guestName.value.trim();
    if (!guest) return;
    const record = {
      id: Date.now(),
      docType: state.docType,
      seasonTheme: state.seasonTheme,
      billingScope: state.billingScope,
      roomSelection: state.roomSelection,
      bfPriceMode: state.bfPriceMode,
      currencyMode: state.currencyMode,
      guestName: guest,
      guestCountry: el.guestCountry.value,
      guestIdNumber: el.guestIdNumber.value,
      bookingChannel: el.bookingChannel.value,
      bookingNumber: el.bookingNumber.value,
      checkInDate: el.checkInDate.value,
      checkOutDate: el.checkOutDate.value,
      guestsCount: el.guestsCount.value,
      priceInputMode: el.priceInputMode.value,
      priceValue: el.priceValue.value,
      room1PriceValue: el.room1PriceValue.value,
      room2PriceValue: el.room2PriceValue.value,
      sellingRate: el.sellingRate.value,
      breakfastRateLkr: el.breakfastRateLkr.value,
      breakfastManualLkr: el.breakfastManualLkr.value,
      optBreakfastNoteRate: el.optBreakfastNoteRate.value,
      breakfastRows: JSON.parse(JSON.stringify(state.breakfastRows)),
      advancePercent: el.advancePercent.value,
      advancePaidLkr: el.advancePaidLkr.value,
      checkInTime: el.checkInTime.value,
      checkOutTime: el.checkOutTime.value,
      waTemplateMode: el.waTemplateMode.value
    };

    localStorage.setItem("coco_selling_rate", el.sellingRate.value);
    let history = JSON.parse(localStorage.getItem("coco_doc_history") || "[]");
    history = history.filter(item => !(item.guestName === guest && item.checkInDate === record.checkInDate && item.billingScope === record.billingScope));
    history.unshift(record);
    history = history.slice(0, 12);
    localStorage.setItem("coco_doc_history", JSON.stringify(history));
    loadHistoryDropdown();
  }

  function loadHistoryDropdown() {
    const history = JSON.parse(localStorage.getItem("coco_doc_history") || "[]");
    if (history.length === 0) {
      el.historySection.style.display = "none";
      return;
    }
    el.historySection.style.display = "block";
    el.recentSelect.innerHTML = `<option value="">-- Load saved guest (${history.length}) --</option>`;
    history.forEach((item, idx) => {
      const opt = document.createElement("option");
      opt.value = idx;
      const tag = item.billingScope === "breakfast_only" ? " [Breakfast]" : "";
      opt.textContent = `${item.guestName}${tag} (${item.checkInDate})`;
      el.recentSelect.appendChild(opt);
    });
  }

  // Event Listeners
  el.presetGrid.addEventListener("click", (e) => {
    const btn = e.target.closest(".preset-btn");
    if (!btn) return;
    state.docType = btn.dataset.type;
    if (state.billingScope !== "breakfast_only") {
      el.bookingChannel.value = DOC_TYPES[state.docType].defaultChannel;
    }
    el.waTemplateMode.value = "auto";
    renderPreview();
  });

  el.seasonToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".season-btn");
    if (!btn) return;
    state.seasonTheme = btn.dataset.season;
    renderPreview();
  });

  el.roomSelectToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".room-btn");
    if (!btn) return;
    state.roomSelection = btn.dataset.room;
    if (state.roomSelection === "both" && el.guestsCount.value === "2 Adults") {
      el.guestsCount.value = "4 Adults";
    } else if (state.roomSelection !== "both" && el.guestsCount.value === "4 Adults") {
      el.guestsCount.value = "2 Adults";
    }
    renderPreview();
  });

  el.bfPriceModeToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".bf-mode-btn");
    if (!btn) return;
    state.bfPriceMode = btn.dataset.bfmode;
    renderPreview();
  });

  el.breakfastRateLkr.addEventListener("input", () => {
    el.optBreakfastNoteRate.value = el.breakfastRateLkr.value;
  });

  el.billingScopeToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".seg-btn");
    if (!btn) return;
    state.billingScope = btn.dataset.scope;
    if (state.billingScope === "breakfast_only") {
      el.bookingChannel.value = "In-House Guest";
      if (state.currencyMode === "USD") {
        state.currencyMode = "LKR";
      }
    }
    renderPreview();
  });

  el.currencyToggle.addEventListener("click", (e) => {
    const btn = e.target.closest(".curr-btn");
    if (!btn) return;
    state.currencyMode = btn.dataset.curr;
    renderPreview();
  });

  el.btnAddBreakfastRow.addEventListener("click", () => {
    const lastRow = state.breakfastRows[state.breakfastRows.length - 1];
    let nextDate = el.checkInDate.value || el.docDate.value;
    if (lastRow && lastRow.date) {
      const [y, m, d] = lastRow.date.split("-").map(Number);
      const dt = new Date(y, m - 1, d + 1);
      nextDate = dt.toISOString().slice(0, 10);
    }
    addBreakfastRow(nextDate, lastRow ? lastRow.guests : parseDefaultGuestCount());
    renderPreview();
  });

  el.breakfastRowsContainer.addEventListener("input", (e) => {
    const idx = e.target.dataset.idx;
    if (idx === undefined) return;
    if (e.target.classList.contains("bf-date-input")) {
      state.breakfastRows[Number(idx)].date = e.target.value;
    } else if (e.target.classList.contains("bf-guests-input")) {
      state.breakfastRows[Number(idx)].guests = parseInt(e.target.value, 10) || 0;
    }
    renderPreview();
  });

  el.breakfastRowsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-remove-row");
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    state.breakfastRows.splice(idx, 1);
    renderBreakfastInputs();
    renderPreview();
  });

  el.btnConvertReceipt.addEventListener("click", () => {
    const nextType = DOC_TYPES[state.docType].convertibleTo;
    if (!nextType) return;
    state.docType = nextType;
    renderPreview();
  });

  el.recentSelect.addEventListener("change", () => {
    const idx = el.recentSelect.value;
    if (idx === "") return;
    const history = JSON.parse(localStorage.getItem("coco_doc_history") || "[]");
    const rec = history[Number(idx)];
    if (!rec) return;

    state.docType = rec.docType || "stay_invoice";
    state.seasonTheme = rec.seasonTheme || "normal";
    state.billingScope = rec.billingScope || "room_only";
    state.roomSelection = rec.roomSelection || "room1";
    state.bfPriceMode = rec.bfPriceMode || "per_guest";
    state.currencyMode = rec.currencyMode || "USD";
    el.guestName.value = rec.guestName || "";
    el.guestCountry.value = rec.guestCountry || "";
    el.guestIdNumber.value = rec.guestIdNumber || "";
    el.bookingChannel.value = rec.bookingChannel || "Booking.com";
    el.bookingNumber.value = rec.bookingNumber || "";
    el.checkInDate.value = rec.checkInDate || "";
    el.checkOutDate.value = rec.checkOutDate || "";
    el.guestsCount.value = rec.guestsCount || "2 Adults";
    el.priceInputMode.value = rec.priceInputMode || "total";
    el.priceValue.value = rec.priceValue || "";
    el.room1PriceValue.value = rec.room1PriceValue || "";
    el.room2PriceValue.value = rec.room2PriceValue || "";
    el.sellingRate.value = rec.sellingRate || VILLA_CONFIG.defaultSellingRate;
    el.breakfastRateLkr.value = rec.breakfastRateLkr !== undefined ? rec.breakfastRateLkr : VILLA_CONFIG.breakfastPriceLkr;
    el.breakfastManualLkr.value = rec.breakfastManualLkr || "";
    el.optBreakfastNoteRate.value = rec.optBreakfastNoteRate !== undefined ? rec.optBreakfastNoteRate : el.breakfastRateLkr.value;
    state.breakfastRows = rec.breakfastRows && rec.breakfastRows.length
      ? rec.breakfastRows
      : [{ date: el.checkInDate.value, guests: 2 }];
    el.advancePercent.value = String(rec.advancePercent || VILLA_CONFIG.defaultAdvancePercent);
    el.advancePaidLkr.value = rec.advancePaidLkr || "";
    el.checkInTime.value = rec.checkInTime || VILLA_CONFIG.defaultCheckInTime;
    el.checkOutTime.value = rec.checkOutTime || VILLA_CONFIG.defaultCheckOutTime;
    el.waTemplateMode.value = rec.waTemplateMode || "auto";
    renderBreakfastInputs();
    renderPreview();
  });

  el.btnPrintPdf.addEventListener("click", () => {
    saveCurrentRecord();
    const guestClean = (el.guestName.value.trim() || "Guest").replace(/[^a-zA-Z0-9]/g, "_");
    const origTitle = document.title;
    document.title = `${DOC_TYPES[state.docType].prefix}_${guestClean}`;
    window.print();
    document.title = origTitle;
  });

  el.btnCopyWa.addEventListener("click", () => {
    saveCurrentRecord();
    el.waPreview.select();
    navigator.clipboard.writeText(el.waPreview.value);
    const orig = el.btnCopyWa.textContent;
    el.btnCopyWa.textContent = "Copied! ✓";
    setTimeout(() => { el.btnCopyWa.textContent = orig; }, 1800);
  });

  el.btnReset.addEventListener("click", () => {
    state.seasonTheme = "normal";
    state.roomSelection = "room1";
    state.bfPriceMode = "per_guest";
    el.guestName.value = "";
    el.guestCountry.value = "";
    el.guestIdNumber.value = "";
    el.bookingNumber.value = "";
    el.guestsCount.value = "2 Adults";
    el.priceValue.value = "";
    el.room1PriceValue.value = "";
    el.room2PriceValue.value = "";
    el.advancePaidLkr.value = "";
    el.docRefOverride.value = "";
    el.checkInTime.value = VILLA_CONFIG.defaultCheckInTime;
    el.checkOutTime.value = VILLA_CONFIG.defaultCheckOutTime;
    el.advancePercent.value = String(VILLA_CONFIG.defaultAdvancePercent);
    el.breakfastRateLkr.value = VILLA_CONFIG.breakfastPriceLkr;
    el.breakfastManualLkr.value = "";
    el.optBreakfastNoteRate.value = VILLA_CONFIG.breakfastPriceLkr;
    el.waTemplateMode.value = "auto";
    state.breakfastRows = [{ date: el.checkInDate.value || el.docDate.value, guests: parseDefaultGuestCount() }];
    renderBreakfastInputs();
    renderPreview();
  });

  document.getElementById("docForm").addEventListener("input", renderPreview);
  document.getElementById("docForm").addEventListener("change", renderPreview);

  initBranding();
  renderPreview();
})();