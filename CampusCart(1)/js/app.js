/* ============================================================
   CampusCart - App State & Storage (app.js)
   Central data layer, demo auth, localStorage persistence
   ============================================================ */

// ---- Namespace ----
window.CC = window.CC || {};

// ---- DEMO PRODUCTS DATA ----
CC.DEMO_PRODUCTS = [
  {
    id: 'demo_01',
    title: 'Sony WH-1000XM4 Headphones',
    price: 4500,
    category: 'Electronics',
    condition: 'Like New',
    description: 'Barely used noise-cancelling headphones. Bought 6 months ago but rarely use them now. Comes with original box, cable, and carry case. Sound quality is excellent. No scratches.',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80'],
    seller: { name: 'Rahul Sharma', phone: '9876543210', id: 'demo_user_1' },
    location: 'VIT Vellore, Tamil Nadu',
    status: 'available',
    date: '2026-11-20',
    isDemo: true
  },
  {
    id: 'demo_02',
    title: 'Casio FX-991ES Plus Scientific Calculator',
    price: 650,
    category: 'Electronics',
    condition: 'Good',
    description: 'Used for 2 years during engineering. All functions working perfectly. Allowed in exams. Some minor scratches on the back but display is perfect. Great for maths and physics.',
    images: ['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=600&q=80'],
    seller: { name: 'Priya Patel', phone: '9988776655', id: 'demo_user_2' },
    location: 'NIT Trichy, Tamil Nadu',
    status: 'available',
    date: '2026-11-21',
    isDemo: true
  },
  {
    id: 'demo_03',
    title: 'Engineering Mathematics Vol 1 & 2 (B.S. Grewal)',
    price: 280,
    category: 'Books & Study',
    condition: 'Good',
    description: 'Two books by B.S. Grewal — Higher Engineering Mathematics. Used for 1st and 2nd semester. Some pencil markings inside which can be erased. Very helpful for exams.',
    images: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600&q=80'],
    seller: { name: 'Aman Verma', phone: '9123456789', id: 'demo_user_3' },
    location: 'Delhi Technological University, Delhi',
    status: 'available',
    date: '2026-11-19',
    isDemo: true
  },
  {
    id: 'demo_04',
    title: 'Wooden Study Table with Drawer',
    price: 2200,
    category: 'Hostel & Furniture',
    condition: 'Good',
    description: 'Solid wooden study table, 4 feet wide. Has one drawer and a bottom shelf. Perfect for a hostel room. Slightly used, minor scratches on surface. Buyer needs to arrange pickup.',
    images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80'],
    seller: { name: 'Sneha Reddy', phone: '8765432109', id: 'demo_user_4' },
    location: 'BITS Pilani, Rajasthan',
    status: 'available',
    date: '2026-11-18',
    isDemo: true
  },
  {
    id: 'demo_05',
    title: 'Wildcraft Campus Backpack (35L)',
    price: 900,
    category: 'Fashion',
    condition: 'Like New',
    description: 'Navy blue Wildcraft backpack, used for one semester. All zippers working. Laptop compartment inside. Very spacious, can fit 3-4 books + laptop + tiffin. Only selling as I got a new bag.',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80'],
    seller: { name: 'Karan Mehta', phone: '7654321098', id: 'demo_user_5' },
    location: 'IIT Bombay, Maharashtra',
    status: 'available',
    date: '2026-11-22',
    isDemo: true
  },
  {
    id: 'demo_06',
    title: 'SS Cricket Bat + Kit (Junior)',
    price: 1800,
    category: 'Sports & Others',
    condition: 'Good',
    description: 'SS Ton cricket bat, Grade 3 willow. Includes batting gloves, pads, and helmet. Used for 2 seasons. Bat has been knocked in and has some surface cracks (normal use). Good for college cricket.',
    images: ['https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=600&q=80'],
    seller: { name: 'Rohit Das', phone: '6543210987', id: 'demo_user_6' },
    location: 'Jadavpur University, Kolkata',
    status: 'available',
    date: '2026-11-17',
    isDemo: true
  },
  {
    id: 'demo_07',
    title: 'Mechanical Keyboard (Redragon K552)',
    price: 1500,
    category: 'Electronics',
    condition: 'Like New',
    description: 'Compact TKL mechanical keyboard with Cherry MX Blue switches. RGB backlit. Used for 3 months. Switching to a 75% layout keyboard so selling this. Comes with original box and USB cable.',
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80'],
    seller: { name: 'Ananya Singh', phone: '9012345678', id: 'demo_user_7' },
    location: 'Manipal University, Karnataka',
    status: 'available',
    date: '2026-11-23',
    isDemo: true
  },
  {
    id: 'demo_08',
    title: 'LG 22" Full HD Monitor',
    price: 5200,
    category: 'Electronics',
    condition: 'Good',
    description: '22 inch LG Full HD (1920x1080) IPS monitor. 60Hz refresh rate. HDMI and VGA ports. No dead pixels, excellent condition. Have upgraded to 27" so selling this. Great for college projects and coding.',
    images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80'],
    seller: { name: 'Vikram Nair', phone: '8901234567', id: 'demo_user_8' },
    location: 'Amrita University, Coimbatore',
    status: 'available',
    date: '2026-11-16',
    isDemo: true
  },
  {
    id: 'demo_09',
    title: 'Lab Coat (White, Size L)',
    price: 150,
    category: 'Fashion',
    condition: 'Like New',
    description: 'White laboratory coat, size Large (height approx 5\'9"-5\'11"). Used for only 2 practical sessions. Washed and clean. Finishing my final year labs so no longer needed. Perfect for chem/bio/pharmacy students.',
    images: ['https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&q=80'],
    seller: { name: 'Pooja Iyer', phone: '7890123456', id: 'demo_user_9' },
    location: 'SRM University, Chennai',
    status: 'available',
    date: '2026-11-24',
    isDemo: true
  },
  {
    id: 'demo_10',
    title: 'Plastic Folding Chair (Set of 2)',
    price: 500,
    category: 'Hostel & Furniture',
    condition: 'Good',
    description: 'Two Nilkamal plastic chairs in grey. Foldable, easy to carry and store. Used for 1.5 years. Minor scratches but structurally solid. Useful for hostel room, terrace, or common area.',
    images: ['https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&q=80'],
    seller: { name: 'Suresh Kumar', phone: '6789012345', id: 'demo_user_10' },
    location: 'Anna University, Chennai',
    status: 'sold',
    date: '2026-11-14',
    isDemo: true
  },
  {
    id: 'demo_11',
    title: 'Data Structures & Algorithms (Cormen - CLRS)',
    price: 400,
    category: 'Books & Study',
    condition: 'Fair',
    description: 'Introduction to Algorithms by Cormen (CLRS), 3rd edition. Essential for CS students. Some highlighting and pencil marks inside. Cover is slightly worn. Great reference book for placements and interviews.',
    images: ['https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&q=80'],
    seller: { name: 'Neha Gupta', phone: '5678901234', id: 'demo_user_11' },
    location: 'VIT Chennai, Tamil Nadu',
    status: 'available',
    date: '2026-11-25',
    isDemo: true
  },
  {
    id: 'demo_12',
    title: 'Yoga Mat + Resistance Bands (Set)',
    price: 350,
    category: 'Sports & Others',
    condition: 'Like New',
    description: 'Purple 6mm yoga mat with carrying strap + 3 resistance bands (light, medium, heavy). Barely used. Decided to join college gym instead. Great for dorm room workouts.',
    images: ['https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=600&q=80'],
    seller: { name: 'Divya Krishnan', phone: '4567890123', id: 'demo_user_12' },
    location: 'PSG Tech, Coimbatore',
    status: 'available',
    date: '2026-11-25',
    isDemo: true
  }
];

// ---- localStorage Keys ----
CC.KEYS = {
  users: 'cc_users',
  currentUser: 'cc_current_user',
  products: 'cc_products',
};

// ---- Storage Helpers ----
CC.storage = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  },
  set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }
};

// ---- Initialize Data ----
CC.init = function() {
  // Load users store
  if (!CC.storage.get(CC.KEYS.users)) {
    CC.storage.set(CC.KEYS.users, []);
  }
  // Load products store (initialize with demo products if first time)
  if (!CC.storage.get(CC.KEYS.products)) {
    CC.storage.set(CC.KEYS.products, [...CC.DEMO_PRODUCTS]);
  }
};

// ---- Auth ----
CC.auth = {
  getCurrentUser() {
    return CC.storage.get(CC.KEYS.currentUser);
  },
  isLoggedIn() {
    return !!CC.auth.getCurrentUser();
  },
  login(email, password) {
    const users = CC.storage.get(CC.KEYS.users) || [];
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return { ok: false, error: 'Invalid email or password.' };
    const session = { id: user.id, name: user.name, email: user.email, phone: user.phone };
    CC.storage.set(CC.KEYS.currentUser, session);
    return { ok: true, user: session };
  },
  register(name, email, phone, password) {
    const users = CC.storage.get(CC.KEYS.users) || [];
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const user = {
      id: 'user_' + Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    CC.storage.set(CC.KEYS.users, users);
    const session = { id: user.id, name: user.name, email: user.email, phone: user.phone };
    CC.storage.set(CC.KEYS.currentUser, session);
    return { ok: true, user: session };
  },
  logout() {
    localStorage.removeItem(CC.KEYS.currentUser);
  },
  updateProfile(name, phone) {
    const session = CC.auth.getCurrentUser();
    if (!session) return false;
    session.name = name.trim();
    session.phone = phone.trim();
    CC.storage.set(CC.KEYS.currentUser, session);
    // Update in users store too
    const users = CC.storage.get(CC.KEYS.users) || [];
    const idx = users.findIndex(u => u.id === session.id);
    if (idx !== -1) {
      users[idx].name = name.trim();
      users[idx].phone = phone.trim();
      CC.storage.set(CC.KEYS.users, users);
    }
    return true;
  }
};

// ---- Products ----
CC.products = {
  getAll() {
    return CC.storage.get(CC.KEYS.products) || [];
  },
  getById(id) {
    return CC.products.getAll().find(p => p.id === id) || null;
  },
  add(product) {
    const all = CC.products.getAll();
    const p = {
      ...product,
      id: 'prod_' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      status: 'available',
      isDemo: false
    };
    all.unshift(p);
    CC.storage.set(CC.KEYS.products, all);
    return p;
  },
  update(id, updates) {
    const all = CC.products.getAll();
    const idx = all.findIndex(p => p.id === id);
    if (idx === -1) return false;
    all[idx] = { ...all[idx], ...updates };
    CC.storage.set(CC.KEYS.products, all);
    return true;
  },
  delete(id) {
    const all = CC.products.getAll();
    const filtered = all.filter(p => p.id !== id);
    CC.storage.set(CC.KEYS.products, filtered);
    return true;
  },
  markSold(id) {
    return CC.products.update(id, { status: 'sold' });
  },
  getByUser(userId) {
    return CC.products.getAll().filter(p => p.seller && p.seller.id === userId);
  },
  search(query, category, sort) {
    let results = CC.products.getAll();
    if (category && category !== 'All') {
      results = results.filter(p => p.category === category);
    }
    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      results = results.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    if (sort === 'price_asc') results.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') results.sort((a, b) => b.price - a.price);
    else results.sort((a, b) => (b.date > a.date ? 1 : -1)); // newest first
    return results;
  }
};

// ---- Validation ----
CC.validate = {
  phone(val) {
    return /^[6-9]\d{9}$/.test(val.trim());
  },
  email(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  },
  required(val) {
    return val !== null && val !== undefined && String(val).trim() !== '';
  }
};

// ---- Helpers ----
CC.formatPrice = function(price) {
  if (price === 0) return 'FREE';
  return '₹' + Number(price).toLocaleString('en-IN');
};

CC.formatDate = function(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

CC.conditionBadge = function(condition) {
  const map = { 'New': 'new', 'Like New': 'like-new', 'Good': 'good', 'Fair': 'fair' };
  return map[condition] || 'good';
};

CC.categoryEmoji = function(cat) {
  const map = {
    'Electronics': '💻',
    'Books & Study': '📚',
    'Hostel & Furniture': '🛋️',
    'Fashion': '👕',
    'Sports & Others': '⚽'
  };
  return map[cat] || '🏷️';
};

CC.CATEGORIES = ['Electronics', 'Books & Study', 'Hostel & Furniture', 'Fashion', 'Sports & Others'];

// ---- Toast ----
CC.toast = function(msg, type = 'default') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const t = document.createElement('div');
  const icons = { success: '✅', error: '❌', warning: '⚠️', default: 'ℹ️' };
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${icons[type] || icons.default}</span><span>${msg}</span>`;
  container.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 350);
  }, 3200);
};

// ---- Modal ----
CC.modal = {
  _el: null,
  show(opts) {
    let el = document.getElementById('cc-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cc-modal';
      el.className = 'modal-overlay';
      el.innerHTML = `<div class="modal">
        <div class="modal-icon" id="modal-icon"></div>
        <h3 id="modal-title"></h3>
        <p id="modal-body"></p>
        <div class="modal-actions">
          <button id="modal-cancel" class="btn btn-outline"></button>
          <button id="modal-confirm" class="btn btn-danger"></button>
        </div>
      </div>`;
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target === el) CC.modal.hide(); });
    }
    CC.modal._el = el;
    el.querySelector('#modal-icon').textContent = opts.icon || '❓';
    el.querySelector('#modal-title').textContent = opts.title || 'Confirm';
    el.querySelector('#modal-body').textContent = opts.body || '';
    const cancel = el.querySelector('#modal-cancel');
    const confirm = el.querySelector('#modal-confirm');
    cancel.textContent = opts.cancelText || 'Cancel';
    confirm.textContent = opts.confirmText || 'Confirm';
    confirm.className = `btn ${opts.confirmClass || 'btn-danger'}`;
    cancel.onclick = () => CC.modal.hide();
    confirm.onclick = () => { CC.modal.hide(); opts.onConfirm && opts.onConfirm(); };
    requestAnimationFrame(() => el.classList.add('open'));
  },
  hide() {
    if (CC.modal._el) CC.modal._el.classList.remove('open');
  }
};

// ---- Navbar renderer ----
CC.renderNavbar = function(activePage) {
  const user = CC.auth.getCurrentUser();
  const navHtml = `
  <nav class="navbar">
    <div class="container navbar-inner">
      <a href="index.html" class="navbar-logo" title="CampusCart">
        <div class="logo-icon-svg">
          <svg width="34" height="34" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 7H8.5L13 26H34L38 11H10.5" stroke="#2563EB" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="15.5" cy="32.5" r="2.8" fill="#2563EB"/>
            <circle cx="31.5" cy="32.5" r="2.8" fill="#2563EB"/>
            <polygon points="23.5,8 32,13 23.5,18 15,13" fill="#0F172A" stroke="#2563EB" stroke-width="1.2"/>
            <path d="M18 15V19.5C18 21.2 20.5 22.5 23.5 22.5C26.5 22.5 29 21.2 29 19.5V15" fill="#0F172A"/>
            <path d="M23.5 13L14 16.5V20" stroke="#2563EB" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
        </div>
        <span class="logo-text"><span class="logo-campus">Campus</span><span class="logo-cart">Cart</span></span>
      </a>
      <div class="navbar-search">
        <span class="search-icon">🔍</span>
        <input type="text" id="navbar-search-input" placeholder="Search products, books, electronics…" value="">
        <button class="search-btn" id="navbar-search-btn">Search</button>
      </div>
      <div class="navbar-actions">
        <a href="marketplace.html" class="nav-link ${activePage === 'marketplace' ? 'active' : ''}">Browse</a>
        ${user
          ? `<a href="sell.html" class="btn-nav-sell">+ Sell Item</a>
             <div class="user-menu-wrap">
               <div class="user-avatar" id="user-avatar-btn" title="${user.name}">${user.name.charAt(0).toUpperCase()}</div>
               <div class="user-dropdown" id="user-dropdown">
                 <div style="padding:12px 16px 8px;border-bottom:1px solid var(--border)">
                   <div style="font-weight:700;font-size:14px;color:var(--text-primary)">${user.name}</div>
                   <div style="font-size:12px;color:var(--text-muted)">${user.email}</div>
                 </div>
                 <a href="my-listings.html">📋 My Listings</a>
                 <a href="profile.html">👤 Profile</a>
                 <div class="dropdown-divider"></div>
                 <button class="logout-btn" id="logout-btn">🚪 Logout</button>
               </div>
             </div>`
          : `<a href="auth.html" class="nav-link ${activePage === 'auth' ? 'active' : ''}">Login</a>
             <a href="auth.html" class="btn-nav-sell">+ Sell Item</a>`
        }
      </div>
      <button class="hamburger" id="hamburger" aria-label="Menu">
        <span></span><span></span><span></span>
      </button>
    </div>
  </nav>
  <div class="mobile-menu" id="mobile-menu">
    <div class="mobile-search">
      <span class="search-icon">🔍</span>
      <input type="text" id="mobile-search-input" placeholder="Search…">
    </div>
    <nav>
      <a href="index.html" class="nav-link">Home</a>
      <a href="marketplace.html" class="nav-link">Browse Items</a>
      ${user
        ? `<a href="sell.html" class="nav-link">+ Sell Item</a>
           <a href="my-listings.html" class="nav-link">My Listings</a>
           <a href="profile.html" class="nav-link">Profile</a>
           <button class="nav-link logout-btn" id="mobile-logout-btn" style="text-align:left;background:none;border:none;cursor:pointer;color:var(--danger);width:100%">🚪 Logout</button>`
        : `<a href="auth.html" class="nav-link">Login / Register</a>
           <a href="auth.html" class="btn-nav-sell">+ Sell Item</a>`
      }
    </nav>
  </div>`;
  const wrap = document.getElementById('navbar-wrap');
  if (wrap) wrap.innerHTML = navHtml;

  // Hamburger toggle
  const ham = document.getElementById('hamburger');
  const mob = document.getElementById('mobile-menu');
  if (ham && mob) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      mob.classList.toggle('open');
    });
  }

  // User avatar dropdown
  const avatarBtn = document.getElementById('user-avatar-btn');
  const dropdown = document.getElementById('user-dropdown');
  if (avatarBtn && dropdown) {
    avatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
    });
    document.addEventListener('click', () => dropdown.classList.remove('open'));
  }

  // Logout buttons
  document.querySelectorAll('#logout-btn, #mobile-logout-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      CC.auth.logout();
      CC.toast('Logged out successfully', 'success');
      setTimeout(() => window.location.href = 'index.html', 600);
    });
  });

  // Navbar search
  const nsInput = document.getElementById('navbar-search-input');
  const nsBtn = document.getElementById('navbar-search-btn');
  const msInput = document.getElementById('mobile-search-input');
  const doSearch = (q) => {
    if (q.trim()) window.location.href = `marketplace.html?q=${encodeURIComponent(q.trim())}`;
  };
  if (nsInput) {
    nsInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(nsInput.value); });
  }
  if (nsBtn) nsBtn.addEventListener('click', () => doSearch(nsInput.value));
  if (msInput) {
    msInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(msInput.value); });
  }
};

// ---- Image to base64 ----
CC.fileToBase64 = function(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = e => res(e.target.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
};

// ---- Run init ----
CC.init();
