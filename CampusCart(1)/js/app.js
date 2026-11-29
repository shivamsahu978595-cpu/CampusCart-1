/* ============================================================
   CampusCart - App State, Supabase Client & Data Layer (app.js)
   Central data layer powered by Supabase for Auth, DB & Storage
   ============================================================ */

// ---- Namespace ----
window.CC = window.CC || {};

// ---- Supabase Initialization ----
CC.SUPABASE_CONFIG = {
  url: 'https://xjikbuvpuyccwdfihkhc.supabase.co',
  publishableKey: 'sb_publishable_RI-EJaVSHsDWo9Uhy9Iwzw_tEYo9Lma'
};

if (!CC.supabase && typeof window.supabase !== 'undefined' && typeof window.supabase.createClient === 'function') {
  try {
    CC.supabase = window.supabase.createClient(
      CC.SUPABASE_CONFIG.url,
      CC.SUPABASE_CONFIG.publishableKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storage: window.localStorage
        }
      }
    );
  } catch (e) {
    console.error('Failed to initialize Supabase client:', e);
  }
}

// ---- Constants ----
CC.CATEGORIES = [
  'Electronics',
  'Books & Study',
  'Hostel & Furniture',
  'Fashion',
  'Sports & Others'
];

CC.KEYS = {
  currentUser: 'cc_current_user'
};

// ---- User Helpers ----
CC._formatUser = function(sbUser) {
  if (!sbUser) return null;
  const meta = sbUser.user_metadata || {};
  return {
    id: sbUser.id,
    name: meta.name || meta.full_name || (sbUser.email ? sbUser.email.split('@')[0] : 'Student'),
    email: sbUser.email || '',
    phone: meta.phone || ''
  };
};

CC._setCurrentUser = function(user) {
  if (user) {
    localStorage.setItem(CC.KEYS.currentUser, JSON.stringify(user));
  } else {
    localStorage.removeItem(CC.KEYS.currentUser);
  }
};

// ---- Product Data Normalizer ----
CC.formatProduct = function(row) {
  if (!row) return null;
  const isSold = String(row.status || '').toLowerCase() === 'sold';
  let imgList = [];
  if (Array.isArray(row.images) && row.images.length > 0) {
    imgList = row.images.filter(Boolean);
  } else if (row.image_url) {
    imgList = [row.image_url];
  }

  return {
    id: row.id,
    title: row.title || 'Untitled Listing',
    price: Number(row.price) || 0,
    category: row.category || 'Other',
    condition: row.condition || 'Good',
    description: row.description || '',
    images: imgList,
    image_url: imgList[0] || '',
    seller: {
      id: row.seller_id,
      name: row.seller_name || 'Seller',
      phone: row.seller_phone || ''
    },
    seller_id: row.seller_id,
    seller_name: row.seller_name || 'Seller',
    seller_phone: row.seller_phone || '',
    location: row.location || 'Campus',
    status: isSold ? 'sold' : 'available',
    date: row.created_at ? row.created_at.split('T')[0] : '',
    created_at: row.created_at || new Date().toISOString()
  };
};

// ---- Auth Layer ----
CC.auth = {
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(CC.KEYS.currentUser);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  isLoggedIn() {
    return !!CC.auth.getCurrentUser();
  },

  async init() {
    if (!CC.supabase) return;

    try {
      // 1. Get initial active session
      const { data: { session }, error } = await CC.supabase.auth.getSession();
      if (!error && session && session.user) {
        const u = CC._formatUser(session.user);
        CC._setCurrentUser(u);
      } else if (!session) {
        CC._setCurrentUser(null);
      }
    } catch (e) {
      console.warn('Session check warning:', e);
    }

    // 2. Listen for auth changes (cross-tab sync, sign in, sign out, token refresh)
    CC.supabase.auth.onAuthStateChange((event, session) => {
      if (session && session.user) {
        const u = CC._formatUser(session.user);
        CC._setCurrentUser(u);
      } else {
        CC._setCurrentUser(null);
      }
      // Notify active page if listening
      window.dispatchEvent(new CustomEvent('cc:auth-change', { detail: { event, session } }));
    });
  },

  async login(email, password) {
    if (!CC.supabase) {
      return { ok: false, error: 'Supabase client is not loaded. Please check your internet connection.' };
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const { data, error } = await CC.supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: password
    });

    if (error) {
      let msg = error.message;
      if (msg.toLowerCase().includes('invalid login credentials')) {
        msg = 'Incorrect email or password. Please check your credentials.';
      } else if (msg.toLowerCase().includes('email not confirmed')) {
        msg = "Email confirmation is enabled in your Supabase project settings. Please turn off 'Confirm email' in Supabase Dashboard → Authentication → Providers → Email.";
      } else if (msg.toLowerCase().includes('database error querying schema')) {
        msg = "This account has corrupted auth data from earlier manual SQL insertions. Please delete this email in Supabase SQL Editor or Users list, then register cleanly.";
      }
      return { ok: false, error: msg };
    }

    if (!data.user) {
      return { ok: false, error: 'Login failed. Please try again.' };
    }

    const user = CC._formatUser(data.user);
    CC._setCurrentUser(user);
    return { ok: true, user, session: data.session };
  },

  async register(name, email, password) {
    if (!CC.supabase) {
      return { ok: false, error: 'Supabase client is not loaded. Please check your internet connection.' };
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();

    // Standard native Supabase Auth signUp
    const { data, error } = await CC.supabase.auth.signUp({
      email: cleanEmail,
      password: password,
      options: {
        data: {
          name: cleanName
        }
      }
    });

    if (error) {
      let msg = error.message;
      if (msg.toLowerCase().includes('already registered') || msg.toLowerCase().includes('user already exists')) {
        msg = 'An account with this email already exists. Please login instead.';
      } else if (msg.toLowerCase().includes('rate limit')) {
        msg = "Email confirmation is still turned ON in your Supabase project. Turn OFF 'Confirm email' in Supabase Dashboard → Authentication → Providers → Email to disable verification emails and remove all rate limits.";
      }
      return { ok: false, error: msg };
    }

    // Prevent duplicate registrations
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { ok: false, error: 'An account with this email already exists. Please login instead.' };
    }

    // If session returned immediately, user is auto-logged in
    if (data.session && data.user) {
      const user = CC._formatUser(data.user);
      CC._setCurrentUser(user);
      return { ok: true, user, session: data.session, autoLoggedIn: true };
    }

    // Otherwise attempt automatic login with the credentials
    const loginAttempt = await CC.auth.login(cleanEmail, password);
    if (loginAttempt.ok) {
      return { ok: true, user: loginAttempt.user, session: loginAttempt.session, autoLoggedIn: true };
    }

    return {
      ok: true,
      email: cleanEmail,
      autoLoggedIn: false,
      message: 'Account created successfully! Please log in with your email and password.'
    };
  },

  async logout() {
    if (CC.supabase) {
      try {
        await CC.supabase.auth.signOut();
      } catch (e) {
        console.error('Sign out error:', e);
      }
    }
    CC._setCurrentUser(null);
  },

  async updateProfile(name, phone) {
    if (!CC.supabase) return { ok: false, error: 'Supabase not initialized' };
    const cleanName = String(name).trim();
    const cleanPhone = String(phone).trim();

    const { data, error } = await CC.supabase.auth.updateUser({
      data: {
        name: cleanName,
        phone: cleanPhone
      }
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    const user = CC._formatUser(data.user);
    CC._setCurrentUser(user);
    return { ok: true, user };
  }
};

// ---- Database Products Layer ----
CC.products = {
  async getAll() {
    if (!CC.supabase) return [];
    try {
      const { data, error } = await CC.supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching products:', error);
        return [];
      }
      return (data || []).map(CC.formatProduct);
    } catch (err) {
      console.error('Products fetch error:', err);
      return [];
    }
  },

  async getById(id) {
    if (!CC.supabase || !id) return null;
    try {
      const { data, error } = await CC.supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error || !data) {
        console.warn('Product not found:', id, error);
        return null;
      }
      return CC.formatProduct(data);
    } catch (err) {
      console.error('Error getting product by id:', err);
      return null;
    }
  },

  async getByUser(userId) {
    if (!CC.supabase || !userId) return [];
    try {
      const { data, error } = await CC.supabase
        .from('products')
        .select('*')
        .eq('seller_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user products:', error);
        return [];
      }
      return (data || []).map(CC.formatProduct);
    } catch (err) {
      console.error('Error getting user products:', err);
      return [];
    }
  },

  async search(query, category, sort) {
    if (!CC.supabase) return [];
    try {
      let q = CC.supabase.from('products').select('*');

      // Category filter
      if (category && category !== 'All') {
        q = q.eq('category', category);
      }

      // Keyword search
      if (query && query.trim()) {
        const term = query.trim();
        q = q.or(`title.ilike.%${term}%,description.ilike.%${term}%,location.ilike.%${term}%,category.ilike.%${term}%`);
      }

      // Sorting
      if (sort === 'price_asc') {
        q = q.order('price', { ascending: true });
      } else if (sort === 'price_desc') {
        q = q.order('price', { ascending: false });
      } else {
        q = q.order('created_at', { ascending: false });
      }

      const { data, error } = await q;
      if (error) {
        console.error('Search query error:', error);
        return [];
      }
      return (data || []).map(CC.formatProduct);
    } catch (err) {
      console.error('Search error:', err);
      return [];
    }
  },

  async add(productData) {
    if (!CC.supabase) return { ok: false, error: 'Supabase client not loaded.' };
    const user = CC.auth.getCurrentUser();
    if (!user) return { ok: false, error: 'You must be logged in to list an item.' };

    const price = Number(productData.price);
    if (isNaN(price) || price < 0 || price > 50000) {
      return { ok: false, error: 'Price must be between ₹0 and ₹50,000.' };
    }

    const images = Array.isArray(productData.images) ? productData.images : [];
    const coverImage = images[0] || productData.image_url || null;

    const payload = {
      seller_id: user.id,
      title: String(productData.title || '').trim(),
      description: String(productData.description || '').trim(),
      price: price,
      category: productData.category,
      condition: productData.condition,
      image_url: coverImage,
      images: images,
      seller_name: user.name,
      seller_phone: String(productData.phone || user.phone || '').trim(),
      location: String(productData.location || '').trim(),
      status: 'Available'
    };

    try {
      const { data, error } = await CC.supabase
        .from('products')
        .insert([payload])
        .select()
        .single();

      if (error) {
        return { ok: false, error: error.message };
      }

      return { ok: true, product: CC.formatProduct(data) };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },

  async update(id, updates) {
    if (!CC.supabase || !id) return { ok: false, error: 'Invalid parameters' };
    const user = CC.auth.getCurrentUser();
    if (!user) return { ok: false, error: 'You must be logged in.' };

    const payload = {};
    if (updates.title !== undefined) payload.title = updates.title.trim();
    if (updates.description !== undefined) payload.description = updates.description.trim();
    if (updates.price !== undefined) payload.price = Number(updates.price);
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.condition !== undefined) payload.condition = updates.condition;
    if (updates.location !== undefined) payload.location = updates.location.trim();
    if (updates.seller_phone !== undefined) payload.seller_phone = updates.seller_phone.trim();
    if (updates.status !== undefined) {
      payload.status = String(updates.status).toLowerCase() === 'sold' ? 'Sold' : 'Available';
    }

    try {
      const { data, error } = await CC.supabase
        .from('products')
        .update(payload)
        .eq('id', id)
        .eq('seller_id', user.id)
        .select()
        .single();

      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true, product: CC.formatProduct(data) };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  },

  async markSold(id) {
    return CC.products.update(id, { status: 'Sold' });
  },

  async delete(id) {
    if (!CC.supabase || !id) return { ok: false, error: 'Invalid request' };
    const user = CC.auth.getCurrentUser();
    if (!user) return { ok: false, error: 'You must be logged in.' };

    try {
      const { error } = await CC.supabase
        .from('products')
        .delete()
        .eq('id', id)
        .eq('seller_id', user.id);

      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }
};

// ---- Supabase Storage Layer ----
CC.storage = {
  async uploadProductImage(file, userId) {
    if (!CC.supabase) throw new Error('Supabase client not loaded.');
    if (!file) throw new Error('No file provided.');

    // Supported formats
    const validMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validMimes.includes(file.type.toLowerCase())) {
      throw new Error('Unsupported image format. Allowed formats: JPG, JPEG, PNG, WEBP.');
    }

    // Size limit: 5 MB
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error('Image size must be less than 5 MB.');
    }

    const fileExt = file.name ? file.name.split('.').pop().toLowerCase() : 'jpg';
    const uniqueName = `${userId}/${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

    const { data, error } = await CC.supabase.storage
      .from('product-images')
      .upload(uniqueName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Storage upload failed:', error);
      throw error;
    }

    const { data: { publicUrl } } = CC.supabase.storage
      .from('product-images')
      .getPublicUrl(uniqueName);

    return publicUrl;
  }
};

// ---- Validation ----
CC.validate = {
  phone(val) {
    return /^[6-9]\d{9}$/.test(String(val || '').trim());
  },
  email(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(val || '').trim());
  },
  required(val) {
    return val !== null && val !== undefined && String(val).trim() !== '';
  }
};

// ---- Formatting Helpers ----
CC.formatPrice = function(price) {
  const p = Number(price);
  if (isNaN(p) || p === 0) return 'FREE';
  return '₹' + p.toLocaleString('en-IN');
};

CC.formatDate = function(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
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

// ---- Toast Notifications ----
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
  }, 3400);
};

// ---- Modal Confirmation ----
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

// ---- Navbar Renderer ----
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
    btn.addEventListener('click', async () => {
      await CC.auth.logout();
      CC.toast('Logged out successfully', 'success');
      setTimeout(() => window.location.href = 'index.html', 500);
    });
  });

  // Navbar search
  const nsInput = document.getElementById('navbar-search-input');
  const nsBtn = document.getElementById('navbar-search-btn');
  const msInput = document.getElementById('mobile-search-input');
  const doSearch = (q) => {
    if (q && q.trim()) window.location.href = `marketplace.html?q=${encodeURIComponent(q.trim())}`;
  };
  if (nsInput) {
    nsInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(nsInput.value); });
  }
  if (nsBtn) nsBtn.addEventListener('click', () => doSearch(nsInput.value));
  if (msInput) {
    msInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(msInput.value); });
  }
};

// ---- File to Base64 (for instant local preview) ----
CC.fileToBase64 = function(file) {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = e => res(e.target.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });
};

// ---- Initialize Auth on Load ----
CC.auth.init();
