// ============================================================
// SHARED UTILITIES — used by all pages
// ============================================================

const API_BASE = 'http://localhost:3000';

async function apiFetch(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(API_BASE + endpoint, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
}

function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function getToken() {
  return localStorage.getItem('token');
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

function initNav() {
  const user = getUser();
  const navAuth    = document.getElementById('navAuthLink');
  const navOrders  = document.getElementById('navOrdersLink');
  const navAdmin   = document.getElementById('navAdminLink');
  const navLogout  = document.getElementById('navLogoutLink');

  if (user) {
    if (navAuth)   navAuth.classList.add('hidden');
    if (navLogout) navLogout.classList.remove('hidden');
    if (navOrders) navOrders.classList.remove('hidden');
    if (user.role === 'admin' && navAdmin) navAdmin.classList.remove('hidden');
  } else {
    if (navAuth)   navAuth.classList.remove('hidden');
    if (navLogout) navLogout.classList.add('hidden');
    if (navOrders) navOrders.classList.add('hidden');
    if (navAdmin)  navAdmin.classList.add('hidden');
  }
}

async function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (!el) return;
  const user = getUser();
  if (!user) { el.textContent = '0'; return; }

  try {
    const items = await apiFetch('/api/cart');
    const total = items.reduce((sum, i) => sum + i.QUANTITY, 0);
    el.textContent = total;
  } catch(e) {
    el.textContent = '0';
  }
}