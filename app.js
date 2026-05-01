const services = [
  { id: "battery", label: "Battery", icon: "B", base: 84 },
  { id: "tire", label: "Flat tire", icon: "T", base: 92 },
  { id: "diagnostic", label: "Diagnostic", icon: "D", base: 78 },
  { id: "brakes", label: "Brakes", icon: "R", base: 118 },
];

const mechanics = [
  {
    id: "m-101",
    name: "Marco's Mobile Auto",
    initials: "MM",
    rating: "4.9",
    eta: 12,
    distance: "1.8 mi",
    specialty: "Battery and no-start specialist",
    priceOffset: 0,
  },
  {
    id: "m-102",
    name: "Luna Roadside Garage",
    initials: "LG",
    rating: "4.8",
    eta: 18,
    distance: "2.6 mi",
    specialty: "Tires, brakes, and safe roadside triage",
    priceOffset: -8,
  },
  {
    id: "m-103",
    name: "Interstate Rescue Tech",
    initials: "IR",
    rating: "5.0",
    eta: 15,
    distance: "3.1 mi",
    specialty: "Highway response and emergency diagnostics",
    priceOffset: 14,
  },
];

const defaultUser = {
  name: "Jordan Rivera",
  email: "driver@mechgo.app",
  phone: "(555) 012-0199",
};

const sharedStorageKeys = {
  authAccounts: "mechgo-auth-accounts",
  authSession: "mechgo-auth-session",
  customerProfiles: "mechgo-customer-profiles",
  activeCustomer: "mechgo-active-customer",
};

const state = {
  service: services[0],
  urgency: "now",
  mechanic: mechanics[0],
  location: "Austin, TX",
  isSignedIn: localStorage.getItem("mechgo-mobile-session") === "active",
  user: loadUser(),
};

const elements = {
  authShell: document.querySelector("#authShell"),
  appShell: document.querySelector("#appShell"),
  authTabs: Array.from(document.querySelectorAll("[data-auth-mode]")),
  authPanels: Array.from(document.querySelectorAll("[data-auth-panel]")),
  signinForm: document.querySelector("#signinForm"),
  signinEmail: document.querySelector("#signinEmail"),
  signinPassword: document.querySelector("#signinPassword"),
  createForm: document.querySelector("#createForm"),
  createName: document.querySelector("#createName"),
  createEmail: document.querySelector("#createEmail"),
  createPhone: document.querySelector("#createPhone"),
  createPassword: document.querySelector("#createPassword"),
  forgotPasswordButton: document.querySelector("#forgotPasswordButton"),
  oauthButtons: Array.from(document.querySelectorAll("[data-provider]")),
  serviceGrid: document.querySelector("#serviceGrid"),
  mechanicList: document.querySelector("#mechanicList"),
  locationInput: document.querySelector("#locationInput"),
  currentLocation: document.querySelector("#currentLocation"),
  urgencyButtons: Array.from(document.querySelectorAll("[data-urgency]")),
  checkoutBar: document.querySelector("#checkoutBar"),
  checkoutTitle: document.querySelector("#checkoutTitle"),
  checkoutMeta: document.querySelector("#checkoutMeta"),
  requestButton: document.querySelector("#requestButton"),
  bookingSummary: document.querySelector("#bookingSummary"),
  bestEta: document.querySelector("#bestEta"),
  sortButton: document.querySelector("#sortButton"),
  toast: document.querySelector("#toast"),
  nav: document.querySelector(".bottom-nav"),
  navItems: Array.from(document.querySelectorAll("[data-nav]")),
  settingsName: document.querySelector("#settingsName"),
  settingsEmail: document.querySelector("#settingsEmail"),
  settingsAvatar: document.querySelector("#settingsAvatar"),
  signOutButton: document.querySelector("#signOutButton"),
  openSettingsButtons: Array.from(document.querySelectorAll("[data-open-settings]")),
};

initialize();

function initialize() {
  renderServices();
  renderMechanics();
  renderBooking();
  renderAuthState();
  renderSettings();
  bindEvents();
}

function bindEvents() {
  elements.authTabs.forEach((tab) => {
    tab.addEventListener("click", () => setAuthMode(tab.dataset.authMode));
  });

  elements.signinForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = elements.signinEmail.value.trim();
    const password = elements.signinPassword.value.trim();
    if (!email || password.length < 6) {
      showToast("Enter your email and password to continue.");
      return;
    }
    const linkedUser = signInWithSharedAccount(email, password);
    if (linkedUser) {
      signIn(linkedUser);
    }
  });

  elements.createForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = elements.createName.value.trim();
    const email = elements.createEmail.value.trim();
    const phone = elements.createPhone.value.trim();
    const password = elements.createPassword.value.trim();
    if (!name || !email || !phone || password.length < 10) {
      showToast("Complete every field and use a 10+ character password.");
      return;
    }
    const linkedUser = createSharedCustomerAccount({
      name,
      email,
      phone,
      password,
      provider: "email",
    });
    if (linkedUser) {
      signIn(linkedUser);
      showToast("Account created and linked to MechGo web.");
    }
  });

  elements.forgotPasswordButton.addEventListener("click", () => {
    const email = elements.signinEmail.value.trim() || "your email";
    showToast(`Password reset link prepared for ${email}.`);
  });

  elements.oauthButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const provider = button.dataset.provider;
      const linkedUser = createSharedCustomerAccount({
        name: provider === "Apple" ? "Apple Driver" : "Google Driver",
        email: provider === "Apple" ? "apple.driver@mechgo.app" : "google.driver@mechgo.app",
        phone: state.user.phone,
        password: "",
        provider: provider.toLowerCase(),
      });
      signIn(linkedUser);
      showToast(`Signed in with ${provider}.`);
    });
  });

  elements.locationInput.addEventListener("input", (event) => {
    state.location = event.target.value.trim() || "Service location";
    elements.currentLocation.textContent = state.location;
    renderBooking();
  });

  elements.urgencyButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.urgency = button.dataset.urgency;
      elements.urgencyButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      renderMechanics();
      renderBooking();
    });
  });

  elements.requestButton.addEventListener("click", () => {
    showToast(`Request sent to ${state.mechanic.name}. Watch your booking tab for updates.`);
  });

  elements.sortButton.addEventListener("click", () => {
    mechanics.sort((first, second) => first.eta - second.eta);
    state.mechanic = mechanics[0];
    renderMechanics();
    renderBooking();
    showToast("Sorted nearby mechanics by fastest arrival.");
  });

  elements.navItems.forEach((item) => {
    item.addEventListener("click", () => {
      elements.navItems.forEach((nav) => nav.classList.toggle("is-active", nav === item));
      if (item.dataset.nav === "settings") {
        elements.checkoutBar.hidden = true;
      } else {
        renderBooking();
      }
    });
  });

  elements.openSettingsButtons.forEach((button) => {
    button.addEventListener("click", () => {
      window.location.hash = "settings";
      elements.navItems.forEach((item) =>
        item.classList.toggle("is-active", item.dataset.nav === "settings")
      );
      elements.checkoutBar.hidden = true;
    });
  });

  elements.signOutButton.addEventListener("click", () => {
    localStorage.removeItem("mechgo-mobile-session");
    state.isSignedIn = false;
    renderAuthState();
    showToast("Signed out.");
  });
}

function setAuthMode(mode) {
  elements.authTabs.forEach((tab) => tab.classList.toggle("is-active", tab.dataset.authMode === mode));
  elements.authPanels.forEach((panel) => {
    panel.hidden = panel.dataset.authPanel !== mode;
  });
}

function signIn(user) {
  state.user = user;
  state.isSignedIn = true;
  localStorage.setItem("mechgo-mobile-user", JSON.stringify(user));
  localStorage.setItem("mechgo-mobile-session", "active");
  persistSharedSession(user);
  renderSettings();
  renderAuthState();
}

function renderAuthState() {
  elements.authShell.hidden = state.isSignedIn;
  elements.appShell.hidden = !state.isSignedIn;
  elements.nav.hidden = !state.isSignedIn;
  elements.checkoutBar.hidden = !state.isSignedIn || window.location.hash === "#settings";
}

function renderServices() {
  elements.serviceGrid.innerHTML = "";
  services.forEach((service) => {
    const button = document.createElement("button");
    button.className = `service-tile${service.id === state.service.id ? " is-active" : ""}`;
    button.type = "button";
    button.innerHTML = `
      <span class="service-icon">${service.icon}</span>
      <strong>${service.label}</strong>
    `;
    button.addEventListener("click", () => {
      state.service = service;
      renderServices();
      renderMechanics();
      renderBooking();
    });
    elements.serviceGrid.appendChild(button);
  });
}

function renderMechanics() {
  elements.bestEta.textContent = `${Math.min(...mechanics.map((mechanic) => mechanic.eta))} min`;
  elements.mechanicList.innerHTML = "";
  mechanics.forEach((mechanic) => {
    const selected = mechanic.id === state.mechanic.id;
    const price = state.service.base + mechanic.priceOffset + getUrgencyFee();
    const card = document.createElement("article");
    card.className = "mechanic-card";
    card.innerHTML = `
      <div class="mechanic-avatar">${mechanic.initials}</div>
      <div>
        <h3>${mechanic.name}</h3>
        <p class="mechanic-meta">${mechanic.specialty}</p>
        <div class="mechanic-row">
          <span class="mechanic-meta">${mechanic.rating} rating | ${mechanic.eta} min | ${mechanic.distance}</span>
          <span class="price-pill">$${price}</span>
        </div>
        <div class="mechanic-row">
          <span class="mechanic-meta">Includes callout estimate</span>
          <button class="select-button${selected ? " is-selected" : ""}" type="button">
            ${selected ? "Selected" : "Choose"}
          </button>
        </div>
      </div>
    `;
    card.querySelector(".select-button").addEventListener("click", () => {
      state.mechanic = mechanic;
      renderMechanics();
      renderBooking();
    });
    elements.mechanicList.appendChild(card);
  });
}

function renderBooking() {
  const price = state.service.base + state.mechanic.priceOffset + getUrgencyFee();
  const urgencyLabel = {
    now: "ASAP dispatch",
    today: "Same-day window",
    schedule: "Scheduled visit",
  }[state.urgency];

  elements.bookingSummary.innerHTML = `
    <div class="summary-line"><span>Service</span><strong>${state.service.label}</strong></div>
    <div class="summary-line"><span>Mechanic</span><strong>${state.mechanic.name}</strong></div>
    <div class="summary-line"><span>Arrival</span><strong>${state.mechanic.eta} min | ${urgencyLabel}</strong></div>
    <div class="summary-line"><span>Estimate</span><strong>$${price}</strong></div>
    <div class="summary-line"><span>Location</span><strong>${state.location}</strong></div>
  `;
  if (state.isSignedIn) {
    elements.checkoutBar.hidden = false;
  }
  elements.checkoutTitle.textContent = `$${price} estimated`;
  elements.checkoutMeta.textContent = `${state.service.label} with ${state.mechanic.name}`;
}

function renderSettings() {
  const initials = state.user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  elements.settingsName.textContent = state.user.name;
  elements.settingsEmail.textContent = state.user.email;
  elements.settingsAvatar.textContent = initials || "MG";
}

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem("mechgo-mobile-user")) || defaultUser;
  } catch (error) {
    return defaultUser;
  }
}

function signInWithSharedAccount(email, password) {
  const normalizedEmail = normalizeEmail(email);
  const accounts = loadStoredArray(sharedStorageKeys.authAccounts);
  const account = accounts.find(
    (entry) => entry.role === "customer" && normalizeEmail(entry.email) === normalizedEmail
  );

  if (account && account.password && account.password !== password) {
    showToast("That password does not match the saved MechGo account.");
    return null;
  }

  if (account) {
    const profile = findCustomerProfile(account);
    return {
      name: profile ? profile.fullName : account.displayName || account.username,
      email: account.email,
      phone: profile ? profile.phone || "" : "",
      accountId: account.id,
      profileId: account.profileId || (profile ? profile.id : ""),
      username: account.username,
    };
  }

  return createSharedCustomerAccount({
    name: displayNameFromEmail(normalizedEmail),
    email: normalizedEmail,
    phone: state.user.phone || "",
    password,
    provider: "email",
  });
}

function createSharedCustomerAccount({ name, email, phone, password, provider }) {
  const normalizedEmail = normalizeEmail(email);
  const accounts = loadStoredArray(sharedStorageKeys.authAccounts);
  const profiles = loadStoredArray(sharedStorageKeys.customerProfiles);
  const existingAccount = accounts.find(
    (entry) => entry.role === "customer" && normalizeEmail(entry.email) === normalizedEmail
  );

  if (existingAccount && password && existingAccount.password && existingAccount.password !== password) {
    showToast("That email already belongs to a MechGo account. Sign in instead.");
    return null;
  }

  const timestamp = new Date().toISOString();
  const username = existingAccount ? existingAccount.username : createUsername(normalizedEmail, accounts);
  const existingProfile = existingAccount ? findCustomerProfile(existingAccount) : null;
  const profileId = existingProfile ? existingProfile.id : `cust-mobile-${Date.now()}`;
  const accountId = existingAccount ? existingAccount.id : `acct-mobile-${Date.now()}`;

  const profile = {
    id: profileId,
    fullName: name,
    username,
    email: normalizedEmail,
    phone,
    homeCity: state.location || "Austin, TX",
    address: "",
    preferredContact: "phone",
    vehicle: "Vehicle not saved yet",
    secondaryVehicle: "",
    plateNumber: "",
    roadsideNotes: "Created from MechGo Mobile.",
    membershipTier: "starter",
    servicePreference: state.service.id,
    joinedAt: existingProfile ? existingProfile.joinedAt : timestamp,
    updatedAt: timestamp,
    sourcePlatform: "mobile_app",
    paymentMethods: existingProfile ? existingProfile.paymentMethods || [] : [],
  };

  const account = {
    id: accountId,
    role: "customer",
    username,
    email: normalizedEmail,
    password: password || (existingAccount ? existingAccount.password || "" : ""),
    profileId,
    displayName: name,
    provider,
    sourcePlatform: "mobile_app",
    settings: existingAccount && existingAccount.settings ? existingAccount.settings : createDefaultSettings(normalizedEmail),
    createdAt: existingAccount ? existingAccount.createdAt || timestamp : timestamp,
    updatedAt: timestamp,
  };

  const nextAccounts = [account, ...accounts.filter((entry) => entry.id !== account.id)].slice(0, 48);
  const nextProfiles = [profile, ...profiles.filter((entry) => entry.id !== profile.id)].slice(0, 48);
  localStorage.setItem(sharedStorageKeys.authAccounts, JSON.stringify(nextAccounts));
  localStorage.setItem(sharedStorageKeys.customerProfiles, JSON.stringify(nextProfiles));
  localStorage.setItem(sharedStorageKeys.activeCustomer, profileId);

  return {
    name,
    email: normalizedEmail,
    phone,
    accountId,
    profileId,
    username,
  };
}

function persistSharedSession(user) {
  if (!user.accountId) {
    return;
  }

  localStorage.setItem(
    sharedStorageKeys.authSession,
    JSON.stringify({
      accountId: user.accountId,
      role: "customer",
      username: user.username || createUsername(user.email, []),
      profileId: user.profileId || "",
      signedInAt: new Date().toISOString(),
    })
  );
}

function findCustomerProfile(account) {
  const profiles = loadStoredArray(sharedStorageKeys.customerProfiles);
  return (
    profiles.find((profile) => profile.id === account.profileId) ||
    profiles.find((profile) => normalizeEmail(profile.email) === normalizeEmail(account.email)) ||
    profiles.find((profile) => normalizeUsername(profile.username) === normalizeUsername(account.username)) ||
    null
  );
}

function createDefaultSettings(email) {
  return {
    emailVerified: false,
    phoneVerified: false,
    recoveryEmail: email,
    emergencyContact: "",
    themeMode: "system",
    twoFactorEnabled: false,
    pushNotifications: true,
    smsNotifications: true,
  };
}

function loadStoredArray(key) {
  try {
    const value = localStorage.getItem(key);
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function createUsername(email, accounts) {
  const base = normalizeUsername(email.split("@")[0] || "driver");
  let candidate = base;
  let suffix = 2;
  while (accounts.some((account) => normalizeUsername(account.username) === candidate)) {
    candidate = `${base}${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function displayNameFromEmail(email) {
  return email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeUsername(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "");
}

function getUrgencyFee() {
  if (state.urgency === "now") {
    return 16;
  }
  if (state.urgency === "today") {
    return 8;
  }
  return 0;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.remove("is-visible");
  }, 2600);
}
