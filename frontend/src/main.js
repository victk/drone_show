import "./styles.css";
import {
  API_URL,
  createBooking,
  createVisitor,
  fetchSlots,
  fetchStands,
  fetchVisitors,
  fetchVisitorBookings,
} from "./api.js";
import { formatSlot, renderApp, setOptions } from "./ui.js";

const root = document.querySelector("#app");
renderApp(root);

const visitorSelectEl = document.querySelector("#visitor-select");
const visitorNameEl = document.querySelector("#visitor-name");
const visitorResultEl = document.querySelector("#visitor-result");
const standSelectEl = document.querySelector("#stand-select");
const slotSelectEl = document.querySelector("#slot-select");
const bookingResultEl = document.querySelector("#booking-result");
const bookingListEl = document.querySelector("#visitor-bookings");
const bookingListEmptyEl = document.querySelector("#booking-list-empty");
const errorMessageEl = document.querySelector("#error-message");
const apiUrlEl = document.querySelector("#api-url");

let currentVisitorId = null;
apiUrlEl.textContent = API_URL;

function clearError() {
  errorMessageEl.textContent = "";
}

function showError(message) {
  errorMessageEl.textContent = message;
}

function renderBookingList(bookings) {
  bookingListEl.innerHTML = "";
  if (!bookings || bookings.length === 0) {
    bookingListEmptyEl.textContent = "No bookings yet";
    return;
  }
  bookingListEmptyEl.textContent = "";
  for (const booking of bookings) {
    const el = document.createElement("li");
    const start = new Date(booking.start_at).toLocaleString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    const end = new Date(booking.end_at).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    el.textContent = `${booking.stand_name}: ${start} — ${end} (${booking.status})`;
    bookingListEl.appendChild(el);
  }
}

async function loadVisitorBookings() {
  if (!currentVisitorId) {
    renderBookingList([]);
    return;
  }
  const bookings = await fetchVisitorBookings(currentVisitorId);
  renderBookingList(bookings);
}

async function loadVisitors(selectedVisitorId = null) {
  const visitors = await fetchVisitors();
  setOptions(visitorSelectEl, visitors, (visitor) => visitor.name);
  if (visitors.length === 0) {
    currentVisitorId = null;
    visitorResultEl.textContent = "";
    renderBookingList([]);
    return;
  }
  const fallbackId = Number(visitorSelectEl.value) || visitors[0].id;
  const nextId = selectedVisitorId ?? fallbackId;
  visitorSelectEl.value = String(nextId);
  const selectedVisitor = visitors.find((visitor) => visitor.id === nextId);
  if (selectedVisitor) {
    currentVisitorId = selectedVisitor.id;
    visitorResultEl.textContent = `Selected visitor: ${selectedVisitor.name}`;
    try {
      await loadVisitorBookings();
    } catch (error) {
      renderBookingList([]);
      showError(error.message);
    }
  }
}

async function loadStandsAndSlots() {
  const stands = await fetchStands();
  setOptions(standSelectEl, stands, (stand) => stand.name);
  if (stands.length > 0) {
    const slots = await fetchSlots(standSelectEl.value);
    setOptions(slotSelectEl, slots, formatSlot);
  } else {
    slotSelectEl.innerHTML = "";
  }
}

document.querySelector("#load-visitors").addEventListener("click", async () => {
  clearError();
  try {
    await loadVisitors();
  } catch (error) {
    showError(error.message);
  }
});

visitorSelectEl.addEventListener("change", () => {
  const selectedName = visitorSelectEl.options[visitorSelectEl.selectedIndex]?.text;
  const selectedId = Number(visitorSelectEl.value);
  currentVisitorId = Number.isNaN(selectedId) ? null : selectedId;
  if (selectedName) {
    visitorResultEl.textContent = `Selected visitor: ${selectedName}`;
  }
  loadVisitorBookings().catch((error) => {
    renderBookingList([]);
    showError(error.message);
  });
});

document.querySelector("#create-visitor").addEventListener("click", async () => {
  clearError();
  try {
    const name = visitorNameEl.value.trim();
    if (!name) {
      showError("Enter a visitor name");
      return;
    }
    const visitor = await createVisitor({
      name,
    });
    currentVisitorId = visitor.id;
    visitorNameEl.value = "";
    visitorResultEl.textContent = `Created visitor: ${visitor.name}`;
    await loadVisitors(visitor.id);
  } catch (error) {
    showError(error.message);
  }
});

document.querySelector("#load-stands").addEventListener("click", async () => {
  clearError();
  try {
    await loadStandsAndSlots();
  } catch (error) {
    showError(error.message);
  }
});

standSelectEl.addEventListener("change", async () => {
  clearError();
  bookingResultEl.textContent = "";
  slotSelectEl.innerHTML = "";
  try {
    const slots = await fetchSlots(standSelectEl.value);
    setOptions(slotSelectEl, slots, formatSlot);
  } catch (error) {
    showError(error.message);
  }
});

document.querySelector("#load-slots").addEventListener("click", async () => {
  clearError();
  try {
    const standId = standSelectEl.value;
    const slots = await fetchSlots(standId);
    setOptions(slotSelectEl, slots, formatSlot);
  } catch (error) {
    showError(error.message);
  }
});

document.querySelector("#create-booking").addEventListener("click", async () => {
  clearError();
  try {
    if (!currentVisitorId) {
      showError("Select or create a visitor first");
      return;
    }
    const booking = await createBooking({
      visitor_id: currentVisitorId,
      stand_id: Number(standSelectEl.value),
      slot_id: Number(slotSelectEl.value),
    });
    bookingResultEl.textContent = `Booking created #${booking.id}`;
    await loadVisitorBookings();
  } catch (error) {
    showError(error.message);
  }
});

(async () => {
  try {
    await loadVisitors();
  } catch (error) {
    showError(error.message);
  }
  try {
    await loadStandsAndSlots();
  } catch (error) {
    showError(error.message);
  }
})();
