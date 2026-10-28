// DeviConnect frontend demo. No backend or database is connected.
const offerings = [
  {id:"archana", name:"Archana", price:30, description:"A traditional prayer offering."},
  {id:"pushpanjali", name:"Pushpanjali", price:50, description:"A flower offering as part of worship."},
  {id:"bhagavathy-seva", name:"Bhagavathy Seva", price:150, description:"A special devotional offering."},
  {id:"neyvilakku", name:"Neyvilakku", price:40, description:"Lighting a traditional ghee lamp."},
  {id:"mala", name:"Mala Offering", price:80, description:"Offer a garland as a devotional gesture."},
  {id:"special-pooja", name:"Special Pooja", price:250, description:"A sample category for a special pooja."}
];

const defaultAnnouncements = [
  {id:"notice-1", type:"Temple Notice", title:"Welcome to DeviConnect", text:"This is a demonstration announcement board for temple-related updates."},
  {id:"notice-2", type:"Festival", title:"Festival information", text:"Festival dates and programmes will be shared here. Please confirm official details with the temple."},
  {id:"notice-3", type:"Timing Update", title:"Temple timings", text:"For current opening and pooja timings, please contact the temple directly."}
];

const BOOKING_KEY = "deviconnect_demo_bookings";
const ANNOUNCEMENT_KEY = "deviconnect_demo_announcements";
const money = amount => new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR", maximumFractionDigits:0}).format(amount);
const getStored = (key, fallback) => {
  try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : fallback; }
  catch { return fallback; }
};
const saveStored = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const offeringGrid = document.getElementById("offeringGrid");
const offeringSelect = document.getElementById("offeringSelect");
const quantityInput = document.getElementById("quantity");
const estimatedTotal = document.getElementById("estimatedTotal");
const bookingDate = document.getElementById("bookingDate");

// Do not allow a preferred date in the past.
bookingDate.min = new Date().toISOString().slice(0, 10);

function renderOfferings() {
  offeringGrid.innerHTML = "";
  offerings.forEach(item => {
    const card = document.createElement("article");
    card.className = "offering-card";
    const symbol = document.createElement("div");
    symbol.className = "offering-symbol";
    symbol.textContent = "✺";
    const title = document.createElement("h3"); title.textContent = item.name;
    const description = document.createElement("p"); description.textContent = item.description;
    const bottom = document.createElement("div"); bottom.className = "offering-bottom";
    const price = document.createElement("span"); price.className = "price"; price.textContent = money(item.price);
    const button = document.createElement("button"); button.className = "small-btn"; button.textContent = "Book this";
    button.type = "button";
    button.addEventListener("click", () => {
      offeringSelect.value = item.id;
      updateTotal();
      document.getElementById("booking").scrollIntoView({behavior:"smooth"});
    });
    bottom.append(price, button); card.append(symbol, title, description, bottom); offeringGrid.append(card);
    const option = document.createElement("option"); option.value = item.id; option.textContent = `${item.name} — ${money(item.price)}`; offeringSelect.append(option);
  });
}

function updateTotal() {
  const selected = offerings.find(item => item.id === offeringSelect.value);
  const quantity = Math.max(1, Number(quantityInput.value) || 1);
  estimatedTotal.textContent = selected ? money(selected.price * quantity) : money(0);
}
offeringSelect.addEventListener("change", updateTotal);
quantityInput.addEventListener("input", updateTotal);

function renderBookings() {
  const container = document.getElementById("savedBookings");
  const bookings = getStored(BOOKING_KEY, []);
  container.innerHTML = "";
  if (!bookings.length) {
    const empty = document.createElement("div"); empty.className = "empty-state";
    empty.textContent = "No demo requests saved in this browser yet."; container.append(empty); return;
  }
  bookings.slice().reverse().forEach(booking => {
    const item = document.createElement("div"); item.className = "saved-item";
    const details = document.createElement("div");
    const name = document.createElement("strong"); name.textContent = `${booking.name} · ${booking.offering}`;
    const info = document.createElement("p"); info.textContent = `${booking.date} · Quantity: ${booking.quantity} · ${money(booking.total)}`;
    details.append(name, info);
    const status = document.createElement("span"); status.textContent = "Saved locally · Not submitted to temple";
    item.append(details, status); container.append(item);
  });
}

document.getElementById("bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  const selected = offerings.find(item => item.id === offeringSelect.value);
  if (!selected) { document.getElementById("bookingMessage").textContent = "Please select a vazhipadu."; return; }
  const booking = {
    id: Date.now(),
    name: document.getElementById("devoteeName").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    date: bookingDate.value,
    offering: selected.name,
    quantity: Number(quantityInput.value),
    total: selected.price * Number(quantityInput.value),
    notes: document.getElementById("notes").value.trim()
  };
  if (!booking.name || !booking.phone || !booking.date || booking.quantity < 1) return;
  const bookings = getStored(BOOKING_KEY, []);
  bookings.push(booking);
  saveStored(BOOKING_KEY, bookings);
  renderBookings();
  const message = document.getElementById("bookingMessage");
  message.textContent = "Demo request saved in this browser only. It has not been sent to the temple.";
  event.target.reset();
  quantityInput.value = 1;
  updateTotal();
});

function renderAnnouncements() {
  const container = document.getElementById("announcementList");
  const announcements = getStored(ANNOUNCEMENT_KEY, defaultAnnouncements);
  container.innerHTML = "";
  announcements.forEach(notice => {
    const card = document.createElement("article"); card.className = "announcement-card";
    const tag = document.createElement("span"); tag.className = "announcement-tag"; tag.textContent = notice.type;
    const title = document.createElement("h3"); title.textContent = notice.title;
    const body = document.createElement("p"); body.textContent = notice.text;
    card.append(tag, title, body);
    if (!notice.default) {
      const remove = document.createElement("button"); remove.className = "delete-notice"; remove.type = "button"; remove.textContent = "Remove demo notice";
      remove.addEventListener("click", () => {
        const updated = getStored(ANNOUNCEMENT_KEY, defaultAnnouncements).filter(n => n.id !== notice.id);
        saveStored(ANNOUNCEMENT_KEY, updated); renderAnnouncements();
      });
      card.append(remove);
    }
    container.append(card);
  });
}

document.getElementById("announcementForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("announcementTitle").value.trim();
  const type = document.getElementById("announcementType").value;
  const text = document.getElementById("announcementText").value.trim();
  if (!title || !text) return;
  const notices = getStored(ANNOUNCEMENT_KEY, defaultAnnouncements);
  notices.unshift({id:`notice-${Date.now()}`, type, title, text, default:false});
  saveStored(ANNOUNCEMENT_KEY, notices);
  renderAnnouncements();
  event.target.reset();
});

document.getElementById("clearBookings").addEventListener("click", () => {
  if (confirm("Clear all demo requests saved in this browser?")) {
    localStorage.removeItem(BOOKING_KEY); renderBookings();
  }
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});
document.querySelectorAll("#navLinks a").forEach(link => link.addEventListener("click", () => document.getElementById("navLinks").classList.remove("open")));

renderOfferings();
renderAnnouncements();
renderBookings();
updateTotal();
