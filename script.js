const doctors = [
  { id: "d1", name: "Dr. Ananya Rao", specialty: "General Physician", room: "A1" },
  { id: "d2", name: "Dr. Rohit Verma", specialty: "Pediatrician", room: "B3" },
  { id: "d3", name: "Dr. Meera Iyer", specialty: "Dermatologist", room: "C2" },
];

const doctorListEl = document.getElementById("doctorList");
const doctorSelect = document.getElementById("doctorSelect");
const bookingForm = document.getElementById("bookingForm");
const appointmentsEl = document.getElementById("appointments");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");
const confirmBook = document.getElementById("confirmBook");

const STORAGE_KEY = "doctor_appointments_v1";
function loadAppointments() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
function saveAppointments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function renderDoctors() {
  doctorListEl.innerHTML = "";
  doctorSelect.innerHTML = "";
  doctors.forEach((d) => {
    const wrapper = document.createElement("div");
    wrapper.className = "doctor";
    wrapper.innerHTML = `
      <div class="avatar">${initials(d.name)}</div>
      <div class="meta">
        <div class="name">${d.name}</div>
        <div class="spec">${d.specialty} • Room ${d.room}</div>
      </div>
      <div><button class="book-btn" data-id="${d.id}">Book</button></div>
    `;
    doctorListEl.appendChild(wrapper);

    const opt = document.createElement("option");
    opt.value = d.id;
    opt.textContent = `${d.name} — ${d.specialty}`;
    doctorSelect.appendChild(opt);
  });

  document.querySelectorAll(".doctor .book-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      doctorSelect.value = e.currentTarget.dataset.id;
      document.getElementById("patientName").focus();
      document.getElementById("patientName").scrollIntoView({ behavior: "smooth" });
    });
  });
}

function initials(full) {
  return full.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
}

function renderAppointments() {
  const list = loadAppointments();
  appointmentsEl.innerHTML = list.length
    ? ""
    : '<p class="muted">No appointments yet.</p>';

  list.forEach((appt) => {
    const el = document.createElement("div");
    el.className = "appt";
    el.innerHTML = `
      <div>
        <strong>${appt.patientName}</strong>
        <small>${doctorName(appt.doctorId)} — ${appt.date} ${appt.time}</small>
        <small>${appt.reason || ""}</small>
      </div>
      <button class="danger" data-id="${appt.id}">Cancel</button>
    `;
    appointmentsEl.appendChild(el);
  });

  document.querySelectorAll(".danger").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.id;
      if (confirm("Cancel this appointment?")) {
        const updated = loadAppointments().filter((a) => a.id !== id);
        saveAppointments(updated);
        renderAppointments();
      }
    });
  });
}

function doctorName(id) {
  const d = doctors.find((x) => x.id === id);
  return d ? d.name : "Unknown";
}

bookingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = new FormData(bookingForm);
  const payload = {
    id: "a" + Date.now(),
    doctorId: form.get("doctor") || doctorSelect.value,
    patientName: form.get("patientName").trim(),
    date: form.get("date"),
    time: form.get("time"),
    reason: form.get("reason").trim(),
  };

  if (!payload.patientName || !payload.date || !payload.time) {
    alert("Please fill all required fields!");
    return;
  }

  modalBody.innerHTML = `
    <p><strong>Doctor:</strong> ${doctorName(payload.doctorId)}</p>
    <p><strong>Patient:</strong> ${payload.patientName}</p>
    <p><strong>Date & Time:</strong> ${payload.date} ${payload.time}</p>
    <p><strong>Reason:</strong> ${payload.reason || "—"}</p>
  `;
  modal.style.display = "flex";
  confirmBook.dataset.payload = JSON.stringify(payload);
});

confirmBook.addEventListener("click", () => {
  const payload = JSON.parse(confirmBook.dataset.payload || "{}");
  const existing = loadAppointments();
  const conflict = existing.find(
    (a) =>
      a.doctorId === payload.doctorId &&
      a.date === payload.date &&
      a.time === payload.time
  );
  if (conflict) {
    alert("This slot is already booked!");
    modal.style.display = "none";
    return;
  }
  existing.push(payload);
  saveAppointments(existing);
  modal.style.display = "none";
  bookingForm.reset();
  renderAppointments();
  alert("Appointment booked successfully!");
});

closeModal.addEventListener("click", () => (modal.style.display = "none"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

(function init() {
  renderDoctors();
  renderAppointments();
})();
