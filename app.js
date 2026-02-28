const STORES = [
  {
    key: "gemrock",
    name: "Gem Rock",
    intro: "Use this when creating gemstone listings destined for Gem Rock.",
    sections: [
      {
        title: "Basic Details",
        fields: [
          { key: "title", label: "Listing Title", type: "text", required: true, placeholder: "Natural blue sapphire - 2.8 ct" },
          { key: "category", label: "Category", type: "text", placeholder: "Sapphire / Ruby / Emerald" },
          { key: "description", label: "Description", type: "textarea", placeholder: "Color, clarity, cut, treatment, certificate details..." },
        ],
      },
      {
        title: "Stone Specifications",
        fields: [
          { key: "weight", label: "Weight", type: "text", placeholder: "2.8 ct" },
          { key: "dimensions", label: "Dimensions", type: "text", placeholder: "8.2 x 6.1 x 4.0 mm" },
          { key: "origin", label: "Origin", type: "text", placeholder: "Sri Lanka" },
        ],
      },
      {
        title: "Pricing & Media",
        fields: [
          { key: "price", label: "Price", type: "text", placeholder: "1500 USD" },
          { key: "images", label: "Image names (one per line)", type: "textarea", placeholder: "front.jpg\nside.jpg\ncertificate.jpg" },
        ],
      },
    ],
  },
  {
    key: "catawiki",
    name: "Catawiki",
    intro: "Use this for auction-ready details that your team manually posts to Catawiki.",
    sections: [
      {
        title: "Lot Information",
        fields: [
          { key: "title", label: "Lot Title", type: "text", required: true, placeholder: "Untreated emerald - 3.1 ct - with report" },
          { key: "description", label: "Lot Description", type: "textarea", placeholder: "State condition, certification, provenance, and notable features." },
          { key: "category", label: "Lot Category", type: "text", placeholder: "Gemstones" },
        ],
      },
      {
        title: "Auction-Specific",
        fields: [
          { key: "reserve_price", label: "Reserve Price", type: "text", placeholder: "Minimum acceptable bid" },
          { key: "weight", label: "Weight", type: "text", placeholder: "3.1 ct" },
          { key: "origin", label: "Country of Origin", type: "text", placeholder: "Zambia" },
        ],
      },
      {
        title: "Photos",
        fields: [
          { key: "images", label: "Image names (one per line)", type: "textarea", placeholder: "main-view.jpg\ncloseup.jpg\nreport.jpg" },
        ],
      },
    ],
  },
];

const STORAGE = {
  users: "portal_users",
  session: "portal_session",
  access: "portal_access",
  listings: "portal_listings",
};

const app = document.getElementById("app");
const nav = document.getElementById("nav");

boot();
render();

function boot() {
  if (!read(STORAGE.users).length) {
    write(STORAGE.users, [{ id: uid(), username: "admin", password: "admin123", role: "admin" }]);
  }
}

function read(key) {
  return JSON.parse(localStorage.getItem(key) || "[]");
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function currentUser() {
  const session = JSON.parse(localStorage.getItem(STORAGE.session) || "null");
  if (!session) return null;
  return read(STORAGE.users).find((user) => user.id === session.userId) || null;
}

function flash(message) {
  sessionStorage.setItem("flash", message);
}

function consumeFlash() {
  const value = sessionStorage.getItem("flash");
  sessionStorage.removeItem("flash");
  return value;
}

function render() {
  const user = currentUser();
  nav.innerHTML = "";

  if (!user) {
    renderAuth();
    return;
  }

  renderNav(user);
  renderDashboard(user);
}

function renderAuth() {
  app.innerHTML = `
    <section class="panel">
      <h2>Step 1: Create user account</h2>
      <form id="register-form" class="stack">
        <label>Username <input name="username" required /></label>
        <label>Password <input type="password" name="password" required /></label>
        <button type="submit" class="primary">Create Account</button>
      </form>
      <p class="muted">After registration, login and ask admin to grant store access.</p>
    </section>

    <section class="panel">
      <h2>Step 2: Login</h2>
      <form id="login-form" class="stack">
        <label>Username <input name="username" required /></label>
        <label>Password <input type="password" name="password" required /></label>
        <button type="submit" class="primary">Login</button>
      </form>
      <p class="muted">Demo admin: <code>admin / admin123</code></p>
    </section>
  `;

  document.getElementById("register-form").addEventListener("submit", handleRegister);
  document.getElementById("login-form").addEventListener("submit", handleLogin);
}

function handleRegister(event) {
  event.preventDefault();
  const users = read(STORAGE.users);
  const data = new FormData(event.target);
  const username = String(data.get("username") || "").trim();
  const password = String(data.get("password") || "").trim();

  if (!username || !password) {
    alert("Please enter username and password.");
    return;
  }

  const exists = users.some((user) => user.username.toLowerCase() === username.toLowerCase());
  if (exists) {
    alert("Username already exists.");
    return;
  }

  users.push({ id: uid(), username, password, role: "user" });
  write(STORAGE.users, users);
  alert("Account created. Next: login, then ask admin to grant store access.");
  event.target.reset();
}

function handleLogin(event) {
  event.preventDefault();
  const users = read(STORAGE.users);
  const data = new FormData(event.target);
  const username = String(data.get("username") || "").trim();
  const password = String(data.get("password") || "").trim();

  const user = users.find((item) => item.username === username && item.password === password);
  if (!user) {
    alert("Invalid login.");
    return;
  }

  localStorage.setItem(STORAGE.session, JSON.stringify({ userId: user.id }));
  render();
}

function renderNav(user) {
  nav.append(navButton("Dashboard", () => renderDashboard(user)));
  nav.append(navButton("My Listings", () => renderMyListings(user)));

  if (user.role === "admin") {
    nav.append(navButton("Grant Access", () => renderGrantAccess()));
    nav.append(navButton("Manual Queue", () => renderManualQueue()));
  }

  nav.append(navButton("Logout", () => {
    localStorage.removeItem(STORAGE.session);
    render();
  }));
}

function renderDashboard(user) {
  const allowedStores = read(STORAGE.access)
    .filter((entry) => entry.userId === user.id)
    .map((entry) => entry.storeKey);

  const message = consumeFlash();
  app.innerHTML = `
    ${message ? `<div class="flash">${escapeHtml(message)}</div>` : ""}
    <section class="panel">
      <h2>Step 3: Choose target website</h2>
      <p class="muted">Welcome, <strong>${escapeHtml(user.username)}</strong>. Click a store where you have access.</p>
      <div class="grid">
        ${STORES.map((store) => `
          <article class="card">
            <h3>${store.name}</h3>
            <p class="muted">${store.intro}</p>
            ${allowedStores.includes(store.key)
              ? `<button class="primary" data-open-store="${store.key}">Create Listing</button>`
              : `<p class="muted">Access not granted yet.</p>`}
          </article>
        `).join("")}
      </div>
    </section>

    <section class="panel">
      <h3>How this works (simple)</h3>
      <ol>
        <li>User fills listing form.</li>
        <li>Listing goes to manual queue.</li>
        <li>Your team copies details + images and uploads manually to Gem Rock / Catawiki.</li>
      </ol>
    </section>
  `;

  app.querySelectorAll("[data-open-store]").forEach((button) => {
    button.addEventListener("click", () => renderListingForm(user, button.dataset.openStore));
  });
}

function renderListingForm(user, storeKey) {
  const store = STORES.find((item) => item.key === storeKey);
  if (!store) return;

  app.innerHTML = `
    <section class="panel">
      <div class="toolbar">
        <button class="secondary" id="back-dashboard">← Back to dashboard</button>
      </div>
      <h2>${store.name} Listing Form</h2>
      <p class="muted">Step 4: Fill this form. This is your internal copy template.</p>
      <form id="listing-form" class="stack">
        ${store.sections.map((section) => `
          <fieldset>
            <legend>${section.title}</legend>
            ${section.fields.map(renderField).join("")}
          </fieldset>
        `).join("")}
        <button type="submit" class="primary">Submit to Manual Queue</button>
      </form>
    </section>
  `;

  document.getElementById("back-dashboard").addEventListener("click", () => renderDashboard(user));

  document.getElementById("listing-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const listing = {
      id: uid(),
      userId: user.id,
      storeKey,
      createdAt: new Date().toISOString(),
      status: "pending_manual_upload",
      fields: {},
    };

    store.sections.forEach((section) => {
      section.fields.forEach((field) => {
        listing.fields[field.key] = String(data.get(field.key) || "").trim();
      });
    });

    listing.images = parseImageLines(listing.fields.images || "");

    const listings = read(STORAGE.listings);
    listings.push(listing);
    write(STORAGE.listings, listings);

    flash(`Listing saved for ${store.name}. Your team can now upload it manually.`);
    renderMyListings(user);
  });
}

function renderField(field) {
  if (field.type === "textarea") {
    return `
      <label>
        ${field.label}
        <textarea name="${field.key}" placeholder="${escapeHtml(field.placeholder || "")}" ${field.required ? "required" : ""}></textarea>
      </label>
    `;
  }

  return `
    <label>
      ${field.label}
      <input type="${field.type || "text"}" name="${field.key}" placeholder="${escapeHtml(field.placeholder || "")}" ${field.required ? "required" : ""} />
    </label>
  `;
}

function renderMyListings(user) {
  const listings = read(STORAGE.listings).filter((listing) => listing.userId === user.id);

  app.innerHTML = `
    <section class="panel">
      <h2>My Listings</h2>
      <table>
        <thead>
          <tr><th>ID</th><th>Store</th><th>Title</th><th>Images</th><th>Status</th><th>Created</th></tr>
        </thead>
        <tbody>
          ${listings.map((listing) => `
            <tr>
              <td>${listing.id}</td>
              <td>${storeName(listing.storeKey)}</td>
              <td>${escapeHtml(listing.fields.title || "-")}</td>
              <td>${listing.images.length}</td>
              <td>${listing.status}</td>
              <td>${new Date(listing.createdAt).toLocaleString()}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </section>
  `;
}

function renderGrantAccess() {
  const allUsers = read(STORAGE.users);
  const users = allUsers.filter((user) => user.role !== "admin");
  const access = read(STORAGE.access);

  app.innerHTML = `
    <section class="panel">
      <h2>Admin: Grant store access</h2>
      ${users.length ? `
        <form id="grant-form" class="inline">
          <label>User
            <select name="userId">${users.map((user) => `<option value="${user.id}">${escapeHtml(user.username)}</option>`).join("")}</select>
          </label>
          <label>Store
            <select name="storeKey">${STORES.map((store) => `<option value="${store.key}">${store.name}</option>`).join("")}</select>
          </label>
          <button class="primary" type="submit">Grant Access</button>
        </form>
      ` : `<p class="muted">No normal users yet. Ask someone to register first.</p>`}
    </section>

    <section class="panel">
      <h3>Current access matrix</h3>
      <ul>
        ${access.map((entry) => `<li>${escapeHtml(userName(entry.userId))} → ${storeName(entry.storeKey)}</li>`).join("") || "<li>No grants yet.</li>"}
      </ul>
    </section>
  `;

  const form = document.getElementById("grant-form");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const userId = String(data.get("userId"));
    const storeKey = String(data.get("storeKey"));

    const already = access.some((entry) => entry.userId === userId && entry.storeKey === storeKey);
    if (!already) {
      access.push({ userId, storeKey });
      write(STORAGE.access, access);
      flash(`Access granted for ${userName(userId)} → ${storeName(storeKey)}`);
    }

    renderGrantAccess();
  });
}

function renderManualQueue() {
  const listings = read(STORAGE.listings);

  app.innerHTML = `
    <section class="panel">
      <h2>Admin: Manual upload queue</h2>
      <p class="muted">Step 5: Your team copies these details and posts them manually to target websites.</p>
      <table>
        <thead>
          <tr><th>ID</th><th>User</th><th>Store</th><th>Title</th><th>Description</th><th>Images</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${listings.map((listing) => `
            <tr>
              <td>${listing.id}</td>
              <td>${escapeHtml(userName(listing.userId))}</td>
              <td>${storeName(listing.storeKey)}</td>
              <td>${escapeHtml(listing.fields.title || "-")}</td>
              <td>${escapeHtml(listing.fields.description || "-")}</td>
              <td>${listing.images.map(escapeHtml).join(", ") || "-"}</td>
              <td>${listing.status}</td>
            </tr>
          `).join("") || `<tr><td colspan="7">No listings yet.</td></tr>`}
        </tbody>
      </table>
    </section>
  `;
}

function parseImageLines(value) {
  return String(value)
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function userName(userId) {
  const user = read(STORAGE.users).find((item) => item.id === userId);
  return user ? user.username : "Unknown";
}

function storeName(key) {
  return STORES.find((store) => store.key === key)?.name || key;
}

function navButton(label, onClick) {
  const button = document.createElement("button");
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
