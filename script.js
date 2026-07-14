/* ============ ELEMEN & STATE UMUM ============ */
const appEl = document.getElementById('app');
const mainTitle = document.getElementById('mainTitle');
const mainSubtitle = document.getElementById('mainSubtitle');
const sessionBar = document.getElementById('sessionBar');
const usernameLabel = document.getElementById('usernameLabel');
const logoutLink = document.getElementById('logoutLink');

const authView = document.getElementById('authView');
const machineView = document.getElementById('machineView');

const AUTH_TITLE = 'Pilih. Ketik. Tarik.';
const AUTH_SUBTITLE = 'Masuk atau daftar dulu buat mulai narik lever generatornya.';
const MACHINE_TITLE = 'Pilih. Ketik. Tarik.';
const MACHINE_SUBTITLE = 'Mesin generator kata buat caption, deskripsi produk, sampai nama brand — tinggal tarik levernya.';

/* ============ TOGGLE LIHAT PASSWORD (dipakai di form login & daftar) ============ */
document.querySelectorAll('.pw-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? 'sembunyikan' : 'lihat';
  });
});

/* ============ GANTI TAMPILAN (auth <-> machine) ============ */
function showAuthView() {
  authView.classList.remove('hidden');
  machineView.classList.add('hidden');
  sessionBar.classList.add('hidden');
  mainTitle.textContent = AUTH_TITLE;
  mainSubtitle.textContent = AUTH_SUBTITLE;
}

function showMachineView(username) {
  authView.classList.add('hidden');
  machineView.classList.remove('hidden');
  sessionBar.classList.remove('hidden');
  usernameLabel.textContent = username;
  mainTitle.textContent = MACHINE_TITLE;
  mainSubtitle.textContent = MACHINE_SUBTITLE;
}

/* Tab switch antara form Login <-> Daftar */
const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

tabLogin.addEventListener('click', () => {
  tabLogin.classList.add('active');
  tabRegister.classList.remove('active');
  loginForm.classList.remove('hidden');
  registerForm.classList.add('hidden');
});

tabRegister.addEventListener('click', () => {
  tabRegister.classList.add('active');
  tabLogin.classList.remove('active');
  registerForm.classList.remove('hidden');
  loginForm.classList.add('hidden');
});

/* ============ CEK SESI SAAT HALAMAN DIBUKA ============ */
async function checkSession() {
  try {
    const res = await fetch('session.php');
    const data = await res.json();
    if (data.loggedIn) {
      showMachineView(data.username);
    } else {
      showAuthView();
    }
  } catch (err) {
    showAuthView();
  }
}

/* ============ LOGIN ============ */
const loginBtn = document.getElementById('loginBtn');
const loginError = document.getElementById('loginError');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.style.display = 'none';

  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!username || !password) {
    loginError.textContent = 'Isi username dan password dulu ya.';
    loginError.style.display = 'block';
    return;
  }

  loginBtn.disabled = true;
  loginBtn.textContent = 'Lagi ngecek...';

  try {
    const response = await fetch('login.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Gagal masuk.');
    }

    loginForm.reset();
    showMachineView(username);
  } catch (err) {
    loginError.textContent = err.message || 'Username atau password salah.';
    loginError.style.display = 'block';
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Buka →';
  }
});

/* ============ DAFTAR ============ */
const registerBtn = document.getElementById('registerBtn');
const registerError = document.getElementById('registerError');

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  registerError.style.display = 'none';

  const username = document.getElementById('registerUsername').value.trim();
  const password = document.getElementById('registerPassword').value;
  const confirm = document.getElementById('registerConfirm').value;

  if (!username || !password || !confirm) {
    registerError.textContent = 'Isi semua kolom dulu ya.';
    registerError.style.display = 'block';
    return;
  }

  if (password !== confirm) {
    registerError.textContent = 'Konfirmasi password gak cocok.';
    registerError.style.display = 'block';
    return;
  }

  registerBtn.disabled = true;
  registerBtn.textContent = 'Lagi didaftarin...';

  try {
    const response = await fetch('register.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, confirm }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Gagal daftar.');
    }

    registerForm.reset();
    showMachineView(username);
  } catch (err) {
    registerError.textContent = err.message || 'Gagal daftar, coba lagi.';
    registerError.style.display = 'block';
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = 'Daftar →';
  }
});

/* ============ LOGOUT ============ */
logoutLink.addEventListener('click', async (e) => {
  e.preventDefault();
  try {
    await fetch('logout.php', { method: 'POST' });
  } catch (err) {
    // Diamkan; tetap arahkan ke tampilan login walau request gagal.
  }
  loginForm.reset();
  registerForm.reset();
  showAuthView();
});

/* ============ MESIN GENERATOR ============ */
const categories = [
  { id: 'caption', label: 'Caption sosmed', prompt: 'caption Instagram/TikTok yang catchy dan santai, sekitar 2-3 kalimat, lengkap dengan 3-5 hashtag relevan di akhir' },
  { id: 'produk', label: 'Deskripsi produk', prompt: 'deskripsi produk untuk toko online (marketplace), persuasif, sekitar 3-4 kalimat, menonjolkan keunggulan produk' },
  { id: 'ide', label: 'Ide konten', prompt: '5 ide konten singkat dan kreatif dalam bentuk daftar bernomor, masing-masing 1 baris' },
  { id: 'quotes', label: 'Quotes/puisi pendek', prompt: 'satu quote atau puisi pendek original (bukan kutipan orang lain), 2-4 baris, dengan nuansa yang related ke topik' },
  { id: 'nama', label: 'Nama brand & slogan', prompt: '5 pilihan nama brand yang catchy beserta 1 slogan singkat untuk masing-masing, dalam format daftar' },
];

let activeCat = categories[0];

const catGrid = document.getElementById('catGrid');
categories.forEach(cat => {
  const btn = document.createElement('button');
  btn.className = 'cat-btn' + (cat.id === activeCat.id ? ' active' : '');
  btn.innerHTML = `<span class="dot"></span>${cat.label}`;
  btn.onclick = () => {
    activeCat = cat;
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  };
  btn.dataset.id = cat.id;
  catGrid.appendChild(btn);
});

const topicInput = document.getElementById('topicInput');
const genBtn = document.getElementById('genBtn');
const genError = document.getElementById('genError');
const receiptsEl = document.getElementById('receipts');
const emptyHint = document.getElementById('emptyHint');

function typeText(el, text, speed = 12) {
  return new Promise(resolve => {
    const cursor = document.createElement('span');
    cursor.className = 'cursor';
    el.appendChild(cursor);
    let i = 0;
    function step() {
      if (i < text.length) {
        cursor.insertAdjacentText('beforebegin', text[i]);
        i++;
        setTimeout(step, speed);
      } else {
        cursor.remove();
        resolve();
      }
    }
    step();
  });
}

async function generate() {
  const topic = topicInput.value.trim();
  genError.style.display = 'none';
  if (!topic) {
    genError.textContent = 'Isi dulu topiknya sebelum ditarik.';
    genError.style.display = 'block';
    return;
  }

  genBtn.disabled = true;
  genBtn.textContent = 'Lagi diracik...';
  emptyHint.style.display = 'none';

  const receipt = document.createElement('div');
  receipt.className = 'receipt';
  const now = new Date();
  const time = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  receipt.innerHTML = `
    <div class="r-top">
      <span class="r-cat">${activeCat.label}</span>
      <span>${time}</span>
    </div>
    <div class="r-body"></div>
    <div class="r-bottom">
      <span class="r-topic">"${topic}"</span>
      <button class="r-copy">Salin</button>
    </div>
  `;
  receiptsEl.insertBefore(receipt, receiptsEl.firstChild);
  const bodyEl = receipt.querySelector('.r-body');
  const copyBtn = receipt.querySelector('.r-copy');

  try {
    const response = await fetch('generate.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: topic,
        catPrompt: activeCat.prompt,
      }),
    });

    const data = await response.json();

    if (response.status === 401) {
      // Sesi habis di tengah jalan; balik ke tampilan login.
      bodyEl.textContent = 'Sesi habis. Silakan masuk lagi.';
      copyBtn.style.display = 'none';
      setTimeout(showAuthView, 1200);
      return;
    }

    if (!response.ok) {
      throw new Error(data.error || 'Gagal generate.');
    }

    const text = (data.text || '').trim();
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(text);
      copyBtn.textContent = 'Kesalin!';
      setTimeout(() => copyBtn.textContent = 'Salin', 1500);
    };
    await typeText(bodyEl, text || '(kosong, coba lagi ya)');
   } catch (err) {
    bodyEl.textContent = 'ERROR ASLI: ' + err.message;
    copyBtn.style.display = 'none';
    console.error(err);
}finally {
    genBtn.disabled = false;
    genBtn.textContent = 'Tarik untuk generate ↴';
  }
}

genBtn.addEventListener('click', generate);
topicInput.addEventListener('keydown', e => { if (e.key === 'Enter') generate(); });

/* ============ MULAI ============ */
checkSession();
