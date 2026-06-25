const STORAGE_KEYS = {
  users: "reservas_users",
  spaces: "reservas_spaces",
  reservations: "reservas_reservations",
  session: "reservas_session"
};

const DEFAULT_USERS = [
  {
    id: 1,
    name: "Administrador Demo",
    email: "admin@demo.com",
    password: "a.123456",
    role: "admin"
  },
  {
    id: 2,
    name: "Solicitante Demo",
    email: "solicitante@demo.com",
    password: "a.123456",
    role: "solicitante"
  }
];

const DEFAULT_SPACES = [
  {
    id: 1,
    name: "Aula 101",
    type: "Aula",
    capacity: 35,
    location: "Bloque A - Planta baja",
    status: "Disponible",
    description: "Aula equipada con pizarra y proyector."
  },
  {
    id: 2,
    name: "Laboratorio de Informática",
    type: "Laboratorio",
    capacity: 25,
    location: "Bloque B - Primer piso",
    status: "Disponible",
    description: "Laboratorio con computadoras para clases prácticas."
  },
  {
    id: 3,
    name: "Sala de Reuniones",
    type: "Sala",
    capacity: 12,
    location: "Área administrativa",
    status: "Disponible",
    description: "Sala para reuniones académicas o administrativas."
  },
  {
    id: 4,
    name: "Auditorio Principal",
    type: "Auditorio",
    capacity: 120,
    location: "Bloque Central",
    status: "Disponible",
    description: "Espacio para charlas, defensas y eventos institucionales."
  }
];

const app = document.getElementById("app");
let currentView = "dashboard";
let editingSpaceId = null;

function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    saveData(STORAGE_KEYS.users, DEFAULT_USERS);
  }

  if (!localStorage.getItem(STORAGE_KEYS.spaces)) {
    saveData(STORAGE_KEYS.spaces, DEFAULT_SPACES);
  }

  if (!localStorage.getItem(STORAGE_KEYS.reservations)) {
    saveData(STORAGE_KEYS.reservations, []);
  }
}

function getData(key) {
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getSession() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.session));
}

function setSession(user) {
  localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.session);
}

function generateId(items) {
  if (!items.length) return 1;
  return Math.max(...items.map(item => Number(item.id))) + 1;
}

function formatDate(dateValue) {
  if (!dateValue) return "-";
  const [year, month, day] = dateValue.split("-");
  return `${day}/${month}/${year}`;
}

function getSpaceById(spaceId) {
  const spaces = getData(STORAGE_KEYS.spaces);
  return spaces.find(space => Number(space.id) === Number(spaceId));
}

function getStatusBadge(status) {
  const badges = {
    Pendiente: "badge-warning",
    Aprobada: "badge-success",
    Rechazada: "badge-danger",
    Disponible: "badge-success",
    "No disponible": "badge-danger"
  };

  return `<span class="badge ${badges[status] || "badge-info"}">${status}</span>`;
}

function showAlert(message, type = "success") {
  const alertBox = document.getElementById("alertBox");
  if (!alertBox) return;

  alertBox.innerHTML = `<div class="alert alert-${type}">${message}</div>`;

  setTimeout(() => {
    if (alertBox) alertBox.innerHTML = "";
  }, 3500);
}

function renderApp() {
  const session = getSession();

  if (!session) {
    renderLogin();
    return;
  }

  renderLayout(session);
}

function renderLogin() {
  app.innerHTML = `
    <main class="login-page">
      <section class="login-card">
        <div class="logo-box">🏫</div>
        <h1>Sistema de Reservas Académicas</h1>
        <p>Ingrese con un usuario administrador o solicitante para gestionar reservas de espacios académicos.</p>

        <form id="loginForm">
          <div id="loginAlert"></div>

          <div class="form-group">
            <label for="email">Correo electrónico</label>
            <input id="email" class="form-control" type="email" placeholder="admin@demo.com" required />
          </div>

          <div class="form-group">
            <label for="password">Contraseña</label>
            <input id="password" class="form-control" type="password" placeholder="contraseña" required />
          </div>

          <button class="btn btn-primary full-width" type="submit">Iniciar sesión</button>
        </form>

      </section>
    </main>
  `;

  document.getElementById("loginForm").addEventListener("submit", handleLogin);
}

function handleLogin(event) {
  event.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value.trim();
 const user = DEFAULT_USERS.find(item =>
    item.email.toLowerCase() === email &&
    item.password === password
);

  if (!user) {
    document.getElementById("loginAlert").innerHTML = `
      <div class="alert alert-error">Correo o contraseña incorrectos.</div>
    `;
    return;
  }

  setSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  });

  currentView = "dashboard";
  renderApp();
}

function renderLayout(session) {
  const isAdmin = session.role === "admin";

  const menuItems = [
    { id: "dashboard", label: "📊 Panel principal", show: true },
    { id: "spaces", label: "🏫 Gestión de espacios", show: isAdmin },
    { id: "newReservation", label: "📝 Solicitar reserva", show: true },
    { id: "availability", label: "🔎 Disponibilidad", show: true },
    { id: "approvals", label: "✅ Aprobación/Rechazo", show: isAdmin },
    { id: "myReservations", label: "📌 Consulta de estado", show: true }
  ];

  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon">🏫</div>
          <div>
            <h2>Reservas Web</h2>
            <small>Espacios académicos</small>
          </div>
        </div>

        <div class="user-card">
          <strong>${session.name}</strong>
          <span>${session.role === "admin" ? "Administrador" : "Solicitante"}</span>
        </div>

        <nav class="menu">
          ${menuItems
            .filter(item => item.show)
            .map(item => `
              <button class="${currentView === item.id ? "active" : ""}" onclick="changeView('${item.id}')">
                ${item.label}
              </button>
            `)
            .join("")}
        </nav>

        <button class="btn logout-btn" onclick="logout()">Cerrar sesión</button>
      </aside>

      <main class="main-content">
        <div id="alertBox"></div>
        <section id="viewContainer"></section>
      </main>
    </div>
  `;

  renderView();
}

function changeView(view) {
  currentView = view;
  renderApp();
}

function logout() {
  clearSession();
  currentView = "dashboard";
  renderApp();
}

function renderView() {
  const views = {
    dashboard: renderDashboard,
    spaces: renderSpaces,
    newReservation: renderNewReservation,
    availability: renderAvailability,
    approvals: renderApprovals,
    myReservations: renderMyReservations
  };

  views[currentView]();
}

function renderDashboard() {
  const session = getSession();
  const spaces = getData(STORAGE_KEYS.spaces);
  const reservations = getData(STORAGE_KEYS.reservations);
  const myReservations = session.role === "admin"
    ? reservations
    : reservations.filter(item => Number(item.userId) === Number(session.id));

  const pending = reservations.filter(item => item.status === "Pendiente").length;
  const approved = reservations.filter(item => item.status === "Aprobada").length;

  document.getElementById("viewContainer").innerHTML = `
    <div class="topbar">
      <div>
        <h1>Panel principal</h1>
        <p>Resumen general del sistema de reservas de espacios académicos.</p>
      </div>
    </div>

    <div class="grid grid-3">
      <div class="card stat-card">
        <div>
          <h3>Espacios registrados</h3>
          <strong>${spaces.length}</strong>
        </div>
        <div class="stat-icon">🏫</div>
      </div>

      <div class="card stat-card">
        <div>
          <h3>Reservas pendientes</h3>
          <strong>${pending}</strong>
        </div>
        <div class="stat-icon">⏳</div>
      </div>

      <div class="card stat-card">
        <div>
          <h3>Reservas aprobadas</h3>
          <strong>${approved}</strong>
        </div>
        <div class="stat-icon">✅</div>
      </div>
    </div>

    <div class="card" style="margin-top:18px;">
      <h2 class="section-title">Últimas reservas</h2>
      ${renderReservationsTable(myReservations.slice().reverse().slice(0, 5), false)}
    </div>

    <div class="card" style="margin-top:18px;">
      <h2 class="section-title">Sobre el sistema</h2>
      <p class="small-note">
        Este prototipo funciona con almacenamiento local del navegador mediante localStorage. Permite demostrar los módulos principales solicitados: inicio de sesión por rol, gestión de espacios, solicitud de reservas, validación de disponibilidad, aprobación o rechazo y consulta de estado.
      </p>
    </div>
  `;
}

function renderSpaces() {
  const spaces = getData(STORAGE_KEYS.spaces);

  document.getElementById("viewContainer").innerHTML = `
    <div class="topbar">
      <div>
        <h1>Gestión de espacios</h1>
        <p>Registro, edición y eliminación de aulas, laboratorios, salas y auditorios.</p>
      </div>
      <button class="btn btn-primary" onclick="openSpaceModal()">+ Nuevo espacio</button>
    </div>

    <div class="card">
      <h2 class="section-title">Espacios registrados</h2>
      ${spaces.length === 0 ? `
        <div class="empty-state">Aún no existen espacios registrados.</div>
      ` : `
        <div class="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Capacidad</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              ${spaces.map(space => `
                <tr>
                  <td><strong>${space.name}</strong><br><span class="hint">${space.description || "Sin descripción"}</span></td>
                  <td>${space.type}</td>
                  <td>${space.capacity} personas</td>
                  <td>${space.location}</td>
                  <td>${getStatusBadge(space.status)}</td>
                  <td>
                    <div class="actions">
                      <button class="btn btn-secondary" onclick="openSpaceModal(${space.id})">Editar</button>
                      <button class="btn btn-danger" onclick="deleteSpace(${space.id})">Eliminar</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

function openSpaceModal(spaceId = null) {
  editingSpaceId = spaceId;
  const spaces = getData(STORAGE_KEYS.spaces);
  const space = spaces.find(item => Number(item.id) === Number(spaceId));

  const modal = document.createElement("div");
  modal.className = "modal-backdrop";
  modal.id = "spaceModal";
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h2>${space ? "Editar espacio" : "Nuevo espacio"}</h2>
        <button class="close-btn" onclick="closeSpaceModal()">×</button>
      </div>

      <form id="spaceForm">
        <div class="form-group">
          <label for="spaceName">Nombre del espacio</label>
          <input id="spaceName" class="form-control" required value="${space?.name || ""}" placeholder="Ejemplo: Aula 101" />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="spaceType">Tipo</label>
            <select id="spaceType" class="form-control" required>
              ${["Aula", "Laboratorio", "Sala", "Auditorio", "Otro"].map(type => `
                <option value="${type}" ${space?.type === type ? "selected" : ""}>${type}</option>
              `).join("")}
            </select>
          </div>

          <div class="form-group">
            <label for="spaceCapacity">Capacidad</label>
            <input id="spaceCapacity" class="form-control" type="number" min="1" required value="${space?.capacity || ""}" placeholder="30" />
          </div>
        </div>

        <div class="form-group">
          <label for="spaceLocation">Ubicación</label>
          <input id="spaceLocation" class="form-control" required value="${space?.location || ""}" placeholder="Bloque A - Planta baja" />
        </div>

        <div class="form-group">
          <label for="spaceStatus">Estado</label>
          <select id="spaceStatus" class="form-control" required>
            <option value="Disponible" ${space?.status === "Disponible" ? "selected" : ""}>Disponible</option>
            <option value="No disponible" ${space?.status === "No disponible" ? "selected" : ""}>No disponible</option>
          </select>
        </div>

        <div class="form-group">
          <label for="spaceDescription">Descripción</label>
          <textarea id="spaceDescription" class="form-control" rows="3" placeholder="Descripción breve del espacio">${space?.description || ""}</textarea>
        </div>

        <div class="actions">
          <button class="btn btn-primary" type="submit">Guardar</button>
          <button class="btn btn-secondary" type="button" onclick="closeSpaceModal()">Cancelar</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
  document.getElementById("spaceForm").addEventListener("submit", saveSpace);
}

function closeSpaceModal() {
  const modal = document.getElementById("spaceModal");
  if (modal) modal.remove();
  editingSpaceId = null;
}

function saveSpace(event) {
  event.preventDefault();

  const spaces = getData(STORAGE_KEYS.spaces);
  const spaceData = {
    name: document.getElementById("spaceName").value.trim(),
    type: document.getElementById("spaceType").value,
    capacity: Number(document.getElementById("spaceCapacity").value),
    location: document.getElementById("spaceLocation").value.trim(),
    status: document.getElementById("spaceStatus").value,
    description: document.getElementById("spaceDescription").value.trim()
  };

  if (editingSpaceId) {
    const updatedSpaces = spaces.map(space => {
      if (Number(space.id) === Number(editingSpaceId)) {
        return { ...space, ...spaceData };
      }
      return space;
    });

    saveData(STORAGE_KEYS.spaces, updatedSpaces);
    closeSpaceModal();
    renderApp();
    showAlert("Espacio actualizado correctamente.");
    return;
  }

  const newSpace = {
    id: generateId(spaces),
    ...spaceData
  };

  spaces.push(newSpace);
  saveData(STORAGE_KEYS.spaces, spaces);
  closeSpaceModal();
  renderApp();
  showAlert("Espacio registrado correctamente.");
}

function deleteSpace(spaceId) {
  const reservations = getData(STORAGE_KEYS.reservations);
  const hasReservations = reservations.some(item => Number(item.spaceId) === Number(spaceId));

  if (hasReservations) {
    showAlert("No se puede eliminar el espacio porque tiene reservas registradas.", "error");
    return;
  }

  if (!confirm("¿Desea eliminar este espacio?")) return;

  const spaces = getData(STORAGE_KEYS.spaces);
  const filteredSpaces = spaces.filter(space => Number(space.id) !== Number(spaceId));
  saveData(STORAGE_KEYS.spaces, filteredSpaces);
  renderApp();
  showAlert("Espacio eliminado correctamente.");
}

function renderNewReservation() {
  const spaces = getData(STORAGE_KEYS.spaces).filter(space => space.status === "Disponible");
  const today = new Date().toISOString().split("T")[0];

  document.getElementById("viewContainer").innerHTML = `
    <div class="topbar">
      <div>
        <h1>Solicitud de reserva</h1>
        <p>Complete los datos para solicitar el uso de un espacio académico.</p>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h2 class="section-title">Nueva solicitud</h2>
        <form id="reservationForm">
          <div class="form-group">
            <label for="reservationSpace">Espacio académico</label>
            <select id="reservationSpace" class="form-control" required>
              <option value="">Seleccione un espacio</option>
              ${spaces.map(space => `
                <option value="${space.id}">${space.name} - ${space.type} - Capacidad ${space.capacity}</option>
              `).join("")}
            </select>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="reservationDate">Fecha</label>
              <input id="reservationDate" class="form-control" type="date" min="${today}" required />
            </div>

            <div class="form-group">
              <label for="reservationReason">Motivo</label>
              <input id="reservationReason" class="form-control" placeholder="Clase, reunión, charla..." required />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="startTime">Hora inicio</label>
              <input id="startTime" class="form-control" type="time" required />
            </div>

            <div class="form-group">
              <label for="endTime">Hora fin</label>
              <input id="endTime" class="form-control" type="time" required />
            </div>
          </div>

          <div class="form-group">
            <label for="reservationObservation">Observación</label>
            <textarea id="reservationObservation" class="form-control" rows="3" placeholder="Detalles adicionales de la solicitud"></textarea>
          </div>

          <button class="btn btn-primary" type="submit">Enviar solicitud</button>
        </form>
      </div>

      <div class="card">
        <h2 class="section-title">Reglas de validación</h2>
        <p class="small-note">
          El sistema valida automáticamente que el espacio esté disponible y que no exista otra reserva pendiente o aprobada en el mismo rango de fecha y horario. Si hay cruce de horario, la solicitud no se registra.
        </p>
        <br />
        <p class="hint">
          Ejemplo: si el Aula 101 ya tiene una reserva de 08:00 a 10:00, el sistema no permitirá registrar otra reserva de 09:00 a 10:30 para el mismo día.
        </p>
      </div>
    </div>
  `;

  document.getElementById("reservationForm").addEventListener("submit", saveReservation);
}

function saveReservation(event) {
  event.preventDefault();

  const session = getSession();
  const reservations = getData(STORAGE_KEYS.reservations);

  const spaceId = Number(document.getElementById("reservationSpace").value);
  const date = document.getElementById("reservationDate").value;
  const startTime = document.getElementById("startTime").value;
  const endTime = document.getElementById("endTime").value;
  const reason = document.getElementById("reservationReason").value.trim();
  const observation = document.getElementById("reservationObservation").value.trim();

  if (endTime <= startTime) {
    showAlert("La hora fin debe ser mayor a la hora inicio.", "error");
    return;
  }

  const validation = validateAvailability(spaceId, date, startTime, endTime);

  if (!validation.available) {
    showAlert(validation.message, "error");
    return;
  }

  const newReservation = {
    id: generateId(reservations),
    userId: session.id,
    userName: session.name,
    spaceId,
    date,
    startTime,
    endTime,
    reason,
    observation,
    status: "Pendiente",
    adminComment: "",
    createdAt: new Date().toISOString()
  };

  reservations.push(newReservation);
  saveData(STORAGE_KEYS.reservations, reservations);
  event.target.reset();
  showAlert("Solicitud registrada correctamente. Queda pendiente de aprobación.");
}

function validateAvailability(spaceId, date, startTime, endTime, reservationIdToIgnore = null) {
  const space = getSpaceById(spaceId);

  if (!space) {
    return {
      available: false,
      message: "El espacio seleccionado no existe."
    };
  }

  if (space.status !== "Disponible") {
    return {
      available: false,
      message: "El espacio seleccionado se encuentra marcado como no disponible."
    };
  }

  const reservations = getData(STORAGE_KEYS.reservations);
  const conflict = reservations.find(item => {
    const sameSpace = Number(item.spaceId) === Number(spaceId);
    const sameDate = item.date === date;
    const activeStatus = item.status === "Pendiente" || item.status === "Aprobada";
    const differentReservation = reservationIdToIgnore ? Number(item.id) !== Number(reservationIdToIgnore) : true;
    const overlaps = startTime < item.endTime && endTime > item.startTime;

    return sameSpace && sameDate && activeStatus && differentReservation && overlaps;
  });

  if (conflict) {
    return {
      available: false,
      message: `El espacio no está disponible. Existe una reserva ${conflict.status.toLowerCase()} de ${conflict.startTime} a ${conflict.endTime}.`
    };
  }

  return {
    available: true,
    message: "El espacio se encuentra disponible en el horario seleccionado."
  };
}

function renderAvailability() {
  const spaces = getData(STORAGE_KEYS.spaces);

  document.getElementById("viewContainer").innerHTML = `
    <div class="topbar">
      <div>
        <h1>Validación de disponibilidad</h1>
        <p>Consulte si un espacio está libre antes de solicitar la reserva.</p>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card">
        <h2 class="section-title">Consultar disponibilidad</h2>
        <form id="availabilityForm">
          <div class="form-group">
            <label for="availabilitySpace">Espacio</label>
            <select id="availabilitySpace" class="form-control" required>
              <option value="">Seleccione un espacio</option>
              ${spaces.map(space => `<option value="${space.id}">${space.name}</option>`).join("")}
            </select>
          </div>

          <div class="form-group">
            <label for="availabilityDate">Fecha</label>
            <input id="availabilityDate" class="form-control" type="date" required />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="availabilityStart">Hora inicio</label>
              <input id="availabilityStart" class="form-control" type="time" required />
            </div>

            <div class="form-group">
              <label for="availabilityEnd">Hora fin</label>
              <input id="availabilityEnd" class="form-control" type="time" required />
            </div>
          </div>

          <button class="btn btn-primary" type="submit">Validar disponibilidad</button>
        </form>
      </div>

      <div class="card">
        <h2 class="section-title">Resultado</h2>
        <div id="availabilityResult" class="empty-state">
          Complete el formulario para verificar si el espacio está disponible.
        </div>
      </div>
    </div>
  `;

  document.getElementById("availabilityForm").addEventListener("submit", handleAvailabilityCheck);
}

function handleAvailabilityCheck(event) {
  event.preventDefault();

  const spaceId = Number(document.getElementById("availabilitySpace").value);
  const date = document.getElementById("availabilityDate").value;
  const startTime = document.getElementById("availabilityStart").value;
  const endTime = document.getElementById("availabilityEnd").value;

  if (endTime <= startTime) {
    document.getElementById("availabilityResult").innerHTML = `
      <div class="alert alert-error">La hora fin debe ser mayor a la hora inicio.</div>
    `;
    return;
  }

  const result = validateAvailability(spaceId, date, startTime, endTime);
  const space = getSpaceById(spaceId);

  document.getElementById("availabilityResult").innerHTML = `
    <div class="alert ${result.available ? "alert-success" : "alert-error"}">
      ${result.message}
    </div>
    <p><strong>Espacio:</strong> ${space?.name || "-"}</p>
    <p><strong>Fecha:</strong> ${formatDate(date)}</p>
    <p><strong>Horario:</strong> ${startTime} a ${endTime}</p>
  `;
}

function renderApprovals() {
  const reservations = getData(STORAGE_KEYS.reservations)
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  document.getElementById("viewContainer").innerHTML = `
    <div class="topbar">
      <div>
        <h1>Aprobación o rechazo</h1>
        <p>El administrador puede aprobar o rechazar las solicitudes registradas.</p>
      </div>
    </div>

    <div class="card">
      <h2 class="section-title">Solicitudes de reserva</h2>
      ${renderReservationsTable(reservations, true)}
    </div>
  `;
}

function updateReservationStatus(reservationId, status) {
  const reservations = getData(STORAGE_KEYS.reservations);
  const reservation = reservations.find(item => Number(item.id) === Number(reservationId));

  if (!reservation) {
    showAlert("No se encontró la reserva.", "error");
    return;
  }

  if (status === "Aprobada") {
    const validation = validateAvailability(
      reservation.spaceId,
      reservation.date,
      reservation.startTime,
      reservation.endTime,
      reservation.id
    );

    if (!validation.available) {
      showAlert(`No se puede aprobar: ${validation.message}`, "error");
      return;
    }
  }

  const comment = prompt(`Comentario para la reserva ${status.toLowerCase()}:`) || "";

  const updatedReservations = reservations.map(item => {
    if (Number(item.id) === Number(reservationId)) {
      return {
        ...item,
        status,
        adminComment: comment
      };
    }
    return item;
  });

  saveData(STORAGE_KEYS.reservations, updatedReservations);
  renderApp();
  showAlert(`Reserva ${status.toLowerCase()} correctamente.`);
}

function renderMyReservations() {
  const session = getSession();
  const reservations = getData(STORAGE_KEYS.reservations);
  const filteredReservations = session.role === "admin"
    ? reservations
    : reservations.filter(item => Number(item.userId) === Number(session.id));

  const sortedReservations = filteredReservations
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  document.getElementById("viewContainer").innerHTML = `
    <div class="topbar">
      <div>
        <h1>Consulta de estado</h1>
        <p>Seguimiento del estado de las reservas registradas.</p>
      </div>
    </div>

    <div class="card">
      <h2 class="section-title">Mis reservas</h2>
      ${renderReservationsTable(sortedReservations, false)}
    </div>
  `;
}

function renderReservationsTable(reservations, showAdminActions = false) {
  if (!reservations.length) {
    return `<div class="empty-state">No existen reservas para mostrar.</div>`;
  }

  return `
    <div class="table-responsive">
      <table>
        <thead>
          <tr>
            <th>Solicitante</th>
            <th>Espacio</th>
            <th>Fecha y horario</th>
            <th>Motivo</th>
            <th>Estado</th>
            <th>Comentario</th>
            ${showAdminActions ? "<th>Acciones</th>" : ""}
          </tr>
        </thead>
        <tbody>
          ${reservations.map(reservation => {
            const space = getSpaceById(reservation.spaceId);
            return `
              <tr>
                <td>${reservation.userName}</td>
                <td><strong>${space?.name || "Espacio eliminado"}</strong><br><span class="hint">${space?.type || "-"}</span></td>
                <td>${formatDate(reservation.date)}<br><span class="hint">${reservation.startTime} a ${reservation.endTime}</span></td>
                <td>${reservation.reason}<br><span class="hint">${reservation.observation || "Sin observación"}</span></td>
                <td>${getStatusBadge(reservation.status)}</td>
                <td>${reservation.adminComment || "-"}</td>
                ${showAdminActions ? `
                  <td>
                    ${reservation.status === "Pendiente" ? `
                      <div class="actions">
                        <button class="btn btn-success" onclick="updateReservationStatus(${reservation.id}, 'Aprobada')">Aprobar</button>
                        <button class="btn btn-danger" onclick="updateReservationStatus(${reservation.id}, 'Rechazada')">Rechazar</button>
                      </div>
                    ` : `<span class="hint">Sin acciones pendientes</span>`}
                  </td>
                ` : ""}
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function resetDemoData() {
  if (!confirm("¿Desea reiniciar los datos de prueba? Se perderán los cambios guardados en este navegador.")) return;

  saveData(STORAGE_KEYS.users, DEFAULT_USERS);
  saveData(STORAGE_KEYS.spaces, DEFAULT_SPACES);
  saveData(STORAGE_KEYS.reservations, []);
  clearSession();
  currentView = "dashboard";
  renderApp();
}

window.changeView = changeView;
window.logout = logout;
window.openSpaceModal = openSpaceModal;
window.closeSpaceModal = closeSpaceModal;
window.deleteSpace = deleteSpace;
window.updateReservationStatus = updateReservationStatus;
window.resetDemoData = resetDemoData;

initializeStorage();
renderApp();
