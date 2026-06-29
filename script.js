// ==========================================
// CONFIGURATION & INITIAL STATE
// ==========================================
const TOTAL_ROOMS = 39;
const ROOM_TYPES = ["Standard", "Deluxe", "Premium", "Suite"];
const ROOM_PRICES = {
  Standard: 1500,
  Deluxe: 2500,
  Premium: 4500,
  Suite: 8000,
};

// Load external SheetJS script dynamically for Excel sheet operations
const xlsxScript = document.createElement("script");
xlsxScript.src =
  "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
document.head.appendChild(xlsxScript);

// State objects loaded from LocalStorage or initialized default
let bookings = JSON.parse(localStorage.getItem("hotelBookings")) || {};
let historyLog = JSON.parse(localStorage.getItem("bookingHistory")) || [];

// DOM Elements
const roomContainer = document.getElementById("roomContainer");
const availableRoomsEl = document.getElementById("availableRooms");
const bookedRoomsEl = document.getElementById("bookedRooms");
const revenueEl = document.getElementById("revenue");
const searchRoomInput = document.getElementById("searchRoom");
const roomTypeSelect = document.getElementById("roomType");
const resetBtn = document.getElementById("resetBtn");

// Modal Elements
const bookingModal = document.getElementById("bookingModal");
const closeModal = document.querySelector(".closeModal");
const bookingReceipt = document.getElementById("bookingReceipt");
const printReceiptBtn = document.getElementById("printReceipt");

// History Drawer Elements
const historyDrawer = document.getElementById("historyDrawer");
const historyBtn = document.getElementById("historyBtn");
const closeHistory = document.getElementById("closeHistory");
const historyList = document.getElementById("historyList");

// Add a Dynamic Excel Export button directly inside the Dashboard header programmatically
document.addEventListener("DOMContentLoaded", () => {
  const dashHeader = document.querySelector(".dashboard h2");
  if (dashHeader) {
    const exportBtn = document.createElement("button");
    exportBtn.id = "exportExcelBtn";
    exportBtn.innerHTML =
      '<i class="fa-solid fa-file-excel"></i> Export All Bookings';
    exportBtn.style.cssText =
      "width:100%; margin-top:15px; padding:12px; border:none; border-radius:10px; background:#28a745; color:white; font-weight:bold; cursor:pointer;";
    dashHeader.after(exportBtn);

    exportBtn.addEventListener("click", exportAllBookingsToExcel);
  }
});

// ==========================================
// CORE FUNCTIONS
// ==========================================

// 1. Initialize and render rooms
function renderRooms() {
  roomContainer.innerHTML = "";
  const searchQuery = searchRoomInput.value.trim();
  const selectedType = roomTypeSelect.value;

  for (let i = 1; i <= TOTAL_ROOMS; i++) {
    const roomNum = 100 + i;
    const type = ROOM_TYPES[i % ROOM_TYPES.length];
    const basePrice = ROOM_PRICES[type];
    const isBooked = !!bookings[roomNum];

    if (searchQuery && !roomNum.toString().includes(searchQuery)) continue;
    if (selectedType !== "all" && type !== selectedType) continue;

    const statusText = isBooked ? "Booked" : "Available";
    const statusClass = isBooked ? "booked" : "available";
    const btnDisabled = isBooked ? "disabled" : "";
    const btnText = isBooked ? "Sold Out" : "Book Room";

    let imgUrl = "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267";
    if (type === "Deluxe")
      imgUrl = "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85";
    if (type === "Premium")
      imgUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945";
    if (type === "Suite")
      imgUrl = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb";

    const cardHtml = `
      <div class="roomCard fadeUp ${statusClass}">
        <div class="roomImage">
          <img src="${imgUrl}" alt="Room ${roomNum}">
        </div>
        <div class="roomContent">
          <span class="roomType">${type}</span>
          <h3>Room ${roomNum}</h3>
          <div class="roomInfo">
            <div><i class="fa-solid fa-wifi"></i> Free WiFi</div>
            <div><i class="fa-solid fa-snowflake"></i> AC</div>
          </div>
          <div class="roomPrice">₹${basePrice} <span>/ night</span></div>
          <p class="roomStatus ${statusClass}">Status: ${statusText}</p>
          <button class="bookBtn" ${btnDisabled} onclick="handleRoomBooking(${roomNum}, '${type}', ${basePrice})">
            ${btnText}
          </button>
        </div>
      </div>
    `;
    roomContainer.insertAdjacentHTML("beforeend", cardHtml);
  }
  updateDashboard();
}

// 2. Update stats and calculations on Dashboard
function updateDashboard() {
  const bookedCount = Object.keys(bookings).length;
  const availableCount = TOTAL_ROOMS - bookedCount;

  let totalRevenue = 0;
  Object.values(bookings).forEach((b) => {
    totalRevenue += parseFloat(b.totalBill || 0);
  });

  availableRoomsEl.textContent = availableCount;
  bookedRoomsEl.textContent = bookedCount;
  revenueEl.textContent = totalRevenue.toLocaleString("en-IN");
}

// 3. Process Booking Event
window.handleRoomBooking = function (roomNum, type, basePrice) {
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const checkIn = document.getElementById("checkIn").value;
  const checkOut = document.getElementById("checkOut").value;
  const guests = document.getElementById("guestCount").value;
  const foodPackageCost = parseFloat(
    document.getElementById("foodPackage").value,
  );
  const foodPackageText =
    document.getElementById("foodPackage").options[
      document.getElementById("foodPackage").selectedIndex
    ].text;

  if (!name || !phone || !email || !checkIn || !checkOut) {
    alert(
      "❌ Please fill in all customer info fields and dates before checking out a room!",
    );
    document.querySelector(".bookingForm").scrollIntoView();
    return;
  }

  const dateIn = new Date(checkIn);
  const dateOut = new Date(checkOut);

  if (dateOut <= dateIn) {
    alert("❌ Check-Out Date must be after the Check-In Date!");
    return;
  }

  const timeDiff = Math.abs(dateOut.getTime() - dateIn.getTime());
  const totalDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  const roomTotalCost = basePrice * totalDays;
  const foodTotalCost = foodPackageCost * totalDays;
  const totalBill = roomTotalCost + foodTotalCost;

  const currentBooking = {
    roomNum,
    type,
    name,
    phone,
    email,
    checkIn,
    checkOut,
    totalDays,
    foodPackageText,
    totalBill,
    bookingDate: new Date().toLocaleDateString("en-IN"),
  };

  bookings[roomNum] = currentBooking;
  historyLog.unshift(currentBooking);

  localStorage.setItem("hotelBookings", JSON.stringify(bookings));
  localStorage.setItem("bookingHistory", JSON.stringify(historyLog));

  renderRooms();
  showModal(currentBooking);

  // ❌ AUTOMATIC INDIVIDUAL EXCEL DOWNLOAD REMOVED FROM HERE
};

// ==========================================
// EXCEL GENERATION UTILITIES (SheetJS)
// ==========================================

// Function to export complete transaction logs
function exportAllBookingsToExcel() {
  if (typeof XLSX === "undefined") {
    alert("Excel Engine is still loading. Please try again in a moment.");
    return;
  }

  if (historyLog.length === 0) {
    alert("❌ There are no booking records to export yet!");
    return;
  }

  const cleanRecords = historyLog.map((b, index) => ({
    "S.No": index + 1,
    "Booking Date": b.bookingDate || "N/A",
    "Room Number": b.roomNum,
    "Room Type": b.type,
    "Guest Name": b.name,
    "Mobile Phone": b.phone,
    "Email ID": b.email,
    "Check In": b.checkIn,
    "Check Out": b.checkOut,
    "Duration (Nights)": b.totalDays,
    "Catering Package": b.foodPackageText,
    "Total Amount Paid": b.totalBill,
  }));

  const worksheet = XLSX.utils.json_to_sheet(cleanRecords);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "All Bookings System Log");

  XLSX.writeFile(
    workbook,
    `Grand_Palace_Hotel_Master_Bookings_${new Date().toISOString().slice(0, 10)}.xlsx`,
  );
}

// ==========================================
// MODAL & DRAWER VIEW LOGIC
// ==========================================

function showModal(data) {
  bookingReceipt.innerHTML = `
    <p><strong>Guest Name:</strong> ${data.name}</p>
    <p><strong>Mobile:</strong> ${data.phone}</p>
    <p><strong>Room Number:</strong> Room ${data.roomNum} (${data.type})</p>
    <p><strong>Stay Duration:</strong> ${data.checkIn} to ${data.checkOut} (${data.totalDays} Night(s))</p>
    <p><strong>Catering Service:</strong> ${data.foodPackageText}</p>
    <hr style="margin: 10px 0; border: 1px dashed #ddd;">
    <p style="font-size: 20px; color: #c79b00;"><strong>Grand Total: ₹${data.totalBill.toLocaleString("en-IN")}</strong></p>
    <p style="font-size: 12px; color: #28a745; margin:0;"><i class="fa-solid fa-circle-check"></i> Booking secured! Use the Hotel Dashboard to export data records to Excel anytime.</p>
  `;
  bookingModal.classList.add("active");
}

function renderHistory() {
  historyList.innerHTML = "";
  if (historyLog.length === 0) {
    historyList.innerHTML =
      "<p style='color:#777; text-align:center;'>No booking history found.</p>";
    return;
  }

  historyLog.forEach((data) => {
    const logItem = `
      <div class="historyCard">
        <h3>Room ${data.roomNum} <span style="font-size:13px; color:#555; font-weight:normal;">(${data.type})</span></h3>
        <p><strong>Guest:</strong> ${data.name}</p>
        <p><strong>Duration:</strong> ${data.checkIn} to ${data.checkOut}</p>
        <p><strong>Paid Amt:</strong> ₹${data.totalBill.toLocaleString("en-IN")}</p>
      </div>
    `;
    historyList.insertAdjacentHTML("beforeend", logItem);
  });
}

// ==========================================
// EVENT HANDLERS & LISTENERS
// ==========================================

closeModal.addEventListener("click", () =>
  bookingModal.classList.remove("active"),
);
window.addEventListener("click", (e) => {
  if (e.target === bookingModal) bookingModal.classList.remove("active");
});

printReceiptBtn.addEventListener("click", () => {
  window.print();
});

historyBtn.addEventListener("click", () => {
  renderHistory();
  historyDrawer.classList.add("active");
});
closeHistory.addEventListener("click", () =>
  historyDrawer.classList.remove("active"),
);

searchRoomInput.addEventListener("input", renderRooms);
roomTypeSelect.addEventListener("change", renderRooms);

resetBtn.addEventListener("click", () => {
  if (
    confirm(
      "Are you absolutely sure you want to clear out all active bookings? This action updates your dashboards immediately.",
    )
  ) {
    bookings = {};
    historyLog = [];
    localStorage.removeItem("hotelBookings");
    localStorage.removeItem("bookingHistory");
    renderRooms();
  }
});

document.querySelector(".bookNow").addEventListener("click", () => {
  document.querySelector(".bookingSection").scrollIntoView();
});
document.querySelector(".btnPrimary").addEventListener("click", () => {
  document.querySelector("#rooms").scrollIntoView();
});
document.querySelector(".btnSecondary").addEventListener("click", () => {
  document.querySelector("#gallery").scrollIntoView();
});

// ==========================================
// APP INITIALIZATION RUN
// ==========================================
renderRooms();
