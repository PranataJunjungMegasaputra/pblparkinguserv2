const userProfile = {
  name: "Budi Santoso",
  username: "@budis77",
  phone: "0812-3456-7890",
  vehicleType: "Mobil",
  vehicleName: "Toyota Avanza",
  plate: "L 1234 CD",
};

const parkingInventory = [
  { id: "A01", type: "Mobil", occupied: false },
  { id: "A02", type: "Mobil", occupied: false },
  { id: "A03", type: "Mobil", occupied: false },
  { id: "A04", type: "Mobil", occupied: false },
  { id: "A05", type: "Mobil", occupied: false },
  { id: "A06", type: "Mobil", occupied: false },
  { id: "B01", type: "Motor", occupied: true, plate: "L 5632 ZP" },
  { id: "B02", type: "Motor", occupied: false },
  { id: "B03", type: "Motor", occupied: true, plate: "W 6874 NS" },
  { id: "B04", type: "Motor", occupied: false },
  { id: "B05", type: "Motor", occupied: false },
  { id: "B06", type: "Motor", occupied: false },
];

const pageTitles = {
  home: "Beranda",
  history: "Riwayat Parkir",
  qris: "Pembayaran QRIS",
  review: "Ulasan Parkir",
  profile: "Profil Pengguna",
};

const loginView = document.getElementById("loginView");
const appShell = document.getElementById("appShell");
const pageTitle = document.getElementById("pageTitle");
const editProfileModal = new bootstrap.Modal(document.getElementById("editProfileModal"));
let selectedRating = 0;
let cameraStream = null;

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast align-items-center text-bg-${type} border-0`;
  toast.setAttribute("role", "status");

  const content = document.createElement("div");
  content.className = "d-flex";
  const body = document.createElement("div");
  body.className = "toast-body";
  body.textContent = message;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "btn-close btn-close-white me-2 m-auto";
  close.setAttribute("data-bs-dismiss", "toast");
  close.setAttribute("aria-label", "Tutup");

  content.append(body, close);
  toast.append(content);
  document.getElementById("toastContainer").append(toast);
  const toastInstance = new bootstrap.Toast(toast, { delay: 3000 });
  toast.addEventListener("hidden.bs.toast", () => toast.remove(), { once: true });
  toastInstance.show();
}

function setAuthenticated(isAuthenticated) {
  loginView.classList.toggle("d-none", isAuthenticated);
  appShell.classList.toggle("d-none", !isAuthenticated);
  if (isAuthenticated) switchPage("home");
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
  const preview = document.getElementById("cameraPreview");
  preview.srcObject = null;
  preview.classList.add("d-none");
  document.getElementById("scannerStatus").textContent = "Siap memindai";
  document.getElementById("scannerDescription").textContent = "Kamera belum aktif";
}

function switchPage(page) {
  if (!pageTitles[page]) return;

  if (page !== "qris") stopCamera();
  document.querySelectorAll(".page-view").forEach((section) => {
    section.classList.toggle("d-none", section.id !== `${page}Page`);
  });
  document.querySelectorAll(".nav-item").forEach((button) => {
    const active = button.dataset.page === page;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  pageTitle.textContent = pageTitles[page];
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAvailableSlots(query = "") {
  const availableSlots = parkingInventory.filter((slot) => !slot.occupied);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredSlots = availableSlots.filter((slot, index) => {
    const displayNumber = String(index + 1).padStart(2, "0");
    return `${displayNumber} ${slot.id} ${slot.type}`.toLowerCase().includes(normalizedQuery);
  });
  const splitIndex = normalizedQuery ? filteredSlots.length : Math.ceil(filteredSlots.length / 2);
  document.getElementById("availableCount").textContent = `${availableSlots.length} slot tersedia`;

  const createSlot = (slot) => {
    const displayNumber = String(availableSlots.indexOf(slot) + 1).padStart(2, "0");
    const card = document.createElement("div");
    card.className = "available-slot";
    card.setAttribute("aria-label", `Slot ${slot.id}, kosong`);
    card.title = `Blok ${slot.id} (${slot.type})`;
    const number = document.createElement("strong");
    number.textContent = displayNumber;
    const status = document.createElement("span");
    status.textContent = "Kosong";
    card.append(number, status);
    return card;
  };

  const renderRow = (element, slots) => {
    element.replaceChildren(...slots.map(createSlot));
  };

  renderRow(document.getElementById("availableSlotGrid"), filteredSlots.slice(0, splitIndex));
  renderRow(document.getElementById("availableSlotGridSecond"), filteredSlots.slice(splitIndex));
  const hasResults = filteredSlots.length > 0;
  document.querySelector(".parking-lane").classList.toggle("d-none", !hasResults || Boolean(normalizedQuery));
  document.querySelector(".parking-legend").classList.toggle("d-none", !hasResults);
  document.getElementById("emptySlotsMessage")?.remove();
  if (!hasResults) {
    const message = document.createElement("p");
    message.id = "emptySlotsMessage";
    message.className = "empty-slots-message mb-0";
    message.textContent = "Tidak ada slot yang cocok dengan pencarian.";
    document.querySelector(".parking-map").append(message);
  }
}

function updateProfile() {
  document.getElementById("profileName").textContent = userProfile.name;
  document.getElementById("profileUsername").textContent = userProfile.username;
  document.getElementById("profilePhone").textContent = userProfile.phone;
  document.getElementById("profileVehicleType").textContent = userProfile.vehicleType;
  document.getElementById("profileVehicleName").textContent = userProfile.vehicleName;
  document.getElementById("profilePlate").textContent = userProfile.plate;
}

document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  sessionStorage.setItem("sp_user_auth", "true");
  setAuthenticated(true);
  showToast("Mode pratinjau aktif; autentikasi pengguna belum terhubung.", "warning");
});

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => switchPage(button.dataset.page));
});

document.getElementById("slotSearch").addEventListener("input", (event) => {
  renderAvailableSlots(event.currentTarget.value);
});

document.querySelectorAll(".rating-star").forEach((button) => {
  button.addEventListener("click", () => {
    selectedRating = Number(button.dataset.rating);
    document.querySelectorAll(".rating-star").forEach((star) => {
      const isSelected = Number(star.dataset.rating) <= selectedRating;
      star.classList.toggle("selected", isSelected);
      star.setAttribute("aria-pressed", String(isSelected));
    });
    document.getElementById("ratingPrompt").textContent = `${selectedRating} dari 5 bintang`;
  });
});

document.getElementById("reviewForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (selectedRating === 0) {
    showToast("Pilih penilaian bintang terlebih dahulu.", "warning");
    return;
  }
  event.currentTarget.reset();
  selectedRating = 0;
  document.querySelectorAll(".rating-star").forEach((star) => {
    star.classList.remove("selected");
    star.removeAttribute("aria-pressed");
  });
  document.getElementById("ratingPrompt").textContent = "Pilih 1–5 bintang";
  showToast("Simulasi ulasan selesai; pengiriman ke server belum terhubung.", "warning");
});

document.getElementById("startScanButton").addEventListener("click", async () => {
  const status = document.getElementById("scannerStatus");
  const description = document.getElementById("scannerDescription");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    status.textContent = "Kamera tidak tersedia";
    description.textContent = "Buka halaman melalui koneksi HTTPS.";
    showToast("Perangkat atau browser ini tidak mendukung kamera.", "warning");
    return;
  }

  stopCamera();
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" } },
    });
    const preview = document.getElementById("cameraPreview");
    preview.srcObject = cameraStream;
    preview.classList.remove("d-none");
    status.textContent = "Kamera aktif";
    description.textContent = "Preview aktif; QR belum diproses.";
  } catch (error) {
    status.textContent = "Kamera belum aktif";
    description.textContent = "Izinkan akses kamera untuk memulai.";
    showToast(`Kamera tidak dapat dibuka: ${error.message}`, "warning");
  }
});

document.getElementById("galleryButton").addEventListener("click", () => {
  document.getElementById("galleryInput").click();
});

document.getElementById("galleryInput").addEventListener("change", (event) => {
  const file = event.currentTarget.files[0];
  if (file) showToast(`Gambar ${file.name} dipilih untuk pratinjau.`);
});

document.getElementById("editProfileButton").addEventListener("click", () => {
  document.getElementById("editName").value = userProfile.name;
  document.getElementById("editUsername").value = userProfile.username;
  document.getElementById("editPhone").value = userProfile.phone;
});

document.getElementById("editProfileForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;

  userProfile.name = document.getElementById("editName").value.trim();
  const username = document.getElementById("editUsername").value.trim();
  userProfile.username = username.startsWith("@") ? username : `@${username}`;
  userProfile.phone = document.getElementById("editPhone").value.trim();
  updateProfile();
  editProfileModal.hide();
  showToast("Perubahan profil diterapkan selama sesi ini.");
});

document.getElementById("logoutButton").addEventListener("click", () => {
  stopCamera();
  sessionStorage.removeItem("sp_user_auth");
  setAuthenticated(false);
  document.getElementById("loginForm").reset();
});

window.addEventListener("beforeunload", stopCamera);

renderAvailableSlots();
updateProfile();
setAuthenticated(sessionStorage.getItem("sp_user_auth") === "true");