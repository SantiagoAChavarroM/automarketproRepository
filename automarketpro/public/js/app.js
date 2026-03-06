const inventoryContainer = document.getElementById("inventoryContainer");
const historyContainer = document.getElementById("historyContainer");
const statTotal = document.getElementById("statTotal");
const statAvailable = document.getElementById("statAvailable");
const statSold = document.getElementById("statSold");

let autosCache = [];

function renderAutos(autos) {
  inventoryContainer.innerHTML = "";

  if (!autos.length) {
    inventoryContainer.innerHTML = `
      <div class="empty-box">
        No hay autos registrados en el inventario.
      </div>
    `;
    return;
  }

  autos.forEach((auto) => {
    const statusClass =
      auto.status === "sold" ? "badge-sold" : "badge-available";

    const statusLabel =
      auto.status === "sold" ? "Sold" : "Available";

    const card = document.createElement("div");
    card.className = "auto-card";

    card.innerHTML = `
      <h5>${auto.plate}</h5>
      <p><strong>Brand:</strong> ${auto.brand ?? "-"}</p>
      <p><strong>Model:</strong> ${auto.model ?? "-"}</p>
      <p><strong>Year:</strong> ${auto.year ?? "-"}</p>
      <p><strong>Color:</strong> ${auto.color ?? "-"}</p>
      <p><span class="badge-status ${statusClass}">${statusLabel}</span></p>

      <div class="card-actions">
        <button class="btn btn-primary btn-sm" onclick="editAuto(${auto.id})">
          Editar
        </button>
        <button class="btn btn-danger btn-sm" onclick="deleteAuto(${auto.id})">
          Eliminar
        </button>
      </div>
    `;

    inventoryContainer.appendChild(card);
  });
}

function renderHistory(events) {
  historyContainer.innerHTML = "";

  if (!events.length) {
    historyContainer.innerHTML = `
      <div class="empty-box">
        No hay historial disponible.
      </div>
    `;
    return;
  }

  events.forEach((event) => {
    const card = document.createElement("div");
    card.className = "history-card";

    const eventDate = event.createdAt
      ? new Date(event.createdAt).toLocaleString()
      : "-";

    card.innerHTML = `
      <span class="event-tag">${event.event_type}</span>
      <h5>Placa: ${event.plate ?? "-"}</h5>
      <p><strong>Auto ID:</strong> ${event.auto_id ?? "-"}</p>
      <p><strong>Fecha:</strong> ${eventDate}</p>
    `;

    historyContainer.appendChild(card);
  });
}

function renderStats(autos) {
  const total = autos.length;
  const available = autos.filter((a) => a.status === "available").length;
  const sold = autos.filter((a) => a.status === "sold").length;

  statTotal.textContent = total;
  statAvailable.textContent = available;
  statSold.textContent = sold;
}

async function loadAutos() {
  const res = await fetch("/api/autos");
  const data = await res.json();

  const autos = data.data || [];
  autosCache = autos;

  renderStats(autos);
  renderAutos(autos);
}

async function loadHistory() {
  const res = await fetch("/api/reports/history");
  const data = await res.json();

  const events = data.data || [];
  renderHistory(events);
}

async function deleteAuto(id) {
  const confirmDelete = confirm("¿Seguro que deseas eliminar este auto?");
  if (!confirmDelete) return;

  const res = await fetch(`/api/autos/${id}`, {
    method: "DELETE"
  });

  const data = await res.json();
  alert(JSON.stringify(data, null, 2));
  await loadAutos();
  await loadHistory();
}

async function editAuto(id) {
  const auto = autosCache.find((item) => item.id === id);

  if (!auto) {
    alert("Auto no encontrado en memoria");
    return;
  }

  const brand = prompt("Nuevo brand:", auto.brand ?? "");
  if (brand === null) return;

  const model = prompt("Nuevo model:", auto.model ?? "");
  if (model === null) return;

  const yearInput = prompt("Nuevo year:", auto.year ?? "");
  if (yearInput === null) return;

  const color = prompt("Nuevo color:", auto.color ?? "");
  if (color === null) return;

  const status = prompt("Nuevo status (available/sold):", auto.status ?? "available");
  if (status === null) return;

  const body = {
    brand: brand.trim(),
    model: model.trim(),
    year: yearInput === "" ? null : Number(yearInput),
    color: color.trim(),
    status: status.trim().toLowerCase()
  };

  const res = await fetch(`/api/autos/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  alert(JSON.stringify(data, null, 2));
  await loadAutos();
  await loadHistory();
}

document.getElementById("autoForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const body = {
    plate: document.getElementById("plate").value,
    brand: document.getElementById("brand").value,
    model: document.getElementById("model").value || null,
    year: document.getElementById("year").value || null,
    color: document.getElementById("color").value || null,
    status: "available"
  };

  const res = await fetch("/api/autos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  alert(JSON.stringify(data, null, 2));

  document.getElementById("autoForm").reset();
  await loadAutos();
  await loadHistory();
});

document.getElementById("csvForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const fileInput = document.getElementById("csvFile");
  const formData = new FormData();
  formData.append("file", fileInput.files[0]);

  const res = await fetch("/api/autos/upload", {
    method: "POST",
    body: formData
  });

  const data = await res.json();
  alert(JSON.stringify(data, null, 2));

  document.getElementById("csvForm").reset();
  await loadAutos();
  await loadHistory();
});

loadAutos();
loadHistory();

window.editAuto = editAuto;
window.deleteAuto = deleteAuto;
window.loadAutos = loadAutos;
window.loadHistory = loadHistory;