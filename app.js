/* ══════════════════════════════════════════════════════
   KISHORE.OS — Portfolio JavaScript
   ══════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────────────────
   1. MATRIX RAIN
   ───────────────────────────────────────────────────── */
(function initMatrix() {
  const canvas = document.getElementById('matrix-canvas');
  const ctx = canvas.getContext('2d');
  let cols, drops;

  const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/{}[]()';

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cols = Math.floor(canvas.width / 16);
    drops = Array(cols).fill(1);
  }

  function draw() {
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00ff88';
    ctx.font = '13px JetBrains Mono, monospace';
    drops.forEach((y, i) => {
      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = i % 7 === 0 ? '#ffffff' : '#00ff88';
      ctx.globalAlpha = Math.random() * 0.5 + 0.3;
      ctx.fillText(char, i * 16, y * 16);
      ctx.globalAlpha = 1;
      if (y * 16 > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }

  resize();
  window.addEventListener('resize', resize);
  return setInterval(draw, 50);
})();

/* ─────────────────────────────────────────────────────
   2. BOOT SEQUENCE
   ───────────────────────────────────────────────────── */
const bootMessages = [
  '[  OK  ] Started BIOS POST check',
  '[  OK  ] Loading kernel modules...',
  '[  OK  ] Mounting /dev/portfolio',
  '[  OK  ] Starting NetworkManager.service',
  '[  OK  ] Reached target multi-user.target',
  '[  OK  ] Loading skills.json — 7 entries parsed',
  '[  OK  ] Compiling projects/ — 3 packages built',
  '[  OK  ] Initializing contact daemon',
  '[  OK  ] Starting GUI compositor',
  '[  OK  ] KISHORE.OS ready. Welcome.',
];

let bootDone = false;

async function runBoot() {
  const log = document.getElementById('boot-log');
  const fill = document.getElementById('boot-fill');

  for (let i = 0; i < bootMessages.length; i++) {
    await delay(160 + Math.random() * 120);
    const el = document.createElement('div');
    el.className = 'boot-entry';
    el.style.animationDelay = '0s';
    el.style.color = bootMessages[i].includes('[  OK  ]') ? '#00ff88' : '#ff6b6b';
    el.textContent = bootMessages[i];
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    fill.style.width = ((i + 1) / bootMessages.length * 100) + '%';
  }

  await delay(500);
  document.getElementById('boot-screen').classList.add('fade-out');
  await delay(800);
  document.getElementById('boot-screen').style.display = 'none';
  document.getElementById('desktop').classList.remove('hidden');
  bootDone = true;
  startDesktop();
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

runBoot();

/* ─────────────────────────────────────────────────────
   3. DESKTOP INIT
   ───────────────────────────────────────────────────── */
function startDesktop() {
  updateClock();
  setInterval(updateClock, 1000);

  // Open about + terminal by default with small stagger
  setTimeout(() => openWindow('about'), 200);
  setTimeout(() => openWindow('terminal'), 500);

  // Start typed role animation
  startTypedRole();
}

function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/* ─────────────────────────────────────────────────────
   4. WINDOW MANAGEMENT
   ───────────────────────────────────────────────────── */
const wins = { about: 'win-about', skills: 'win-skills', projects: 'win-projects', terminal: 'win-terminal', contact: 'win-contact' };
let topZ = 200;

function openWindow(id) {
  const el = document.getElementById(wins[id]);
  if (!el) return;
  el.style.display = 'flex';
  el.classList.add('active');
  focusWindow(wins[id]);

  // side effects
  if (id === 'skills') animateSkillBars();
  if (id === 'terminal') setTimeout(focusTermInput, 100);
  if (id === 'about') startTypedRole();
}

function closeWindow(id) {
  const el = document.getElementById(wins[id]);
  if (!el) return;
  el.style.display = 'none';
  el.classList.remove('active');
}

function minimizeWindow(id) {
  const el = document.getElementById(wins[id]);
  if (!el) return;
  el.style.display = 'none';
}

function focusWindow(elId) {
  document.querySelectorAll('.win').forEach(w => w.classList.remove('focused'));
  const el = document.getElementById(elId);
  if (el) { el.classList.add('focused'); el.style.zIndex = ++topZ; }
}

// Click on window to focus
document.addEventListener('mousedown', e => {
  const win = e.target.closest('.win');
  if (win) focusWindow(win.id);
});

/* ─────────────────────────────────────────────────────
   5. DRAG & DROP WINDOWS
   ───────────────────────────────────────────────────── */
let drag = null;

function dragStart(e, winId) {
  const el = document.getElementById(winId);
  focusWindow(winId);
  const rect = el.getBoundingClientRect();
  drag = { el, dx: e.clientX - rect.left, dy: e.clientY - rect.top };

  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', dragEnd);
}

function onDrag(e) {
  if (!drag) return;
  const { el, dx, dy } = drag;
  let x = e.clientX - dx;
  let y = e.clientY - dy;

  // constrain to viewport
  const vw = window.innerWidth, vh = window.innerHeight;
  const taskbarH = 44;
  x = Math.max(0, Math.min(x, vw - el.offsetWidth));
  y = Math.max(taskbarH, Math.min(y, vh - 50));

  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.style.transform = 'none';
}

function dragEnd() {
  drag = null;
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', dragEnd);
}

/* ─────────────────────────────────────────────────────
   6. START MENU
   ───────────────────────────────────────────────────── */
function toggleStartMenu() {
  const menu = document.getElementById('start-menu');
  menu.classList.toggle('hidden');
}
document.addEventListener('click', e => {
  if (!e.target.closest('#taskbar-left')) {
    document.getElementById('start-menu').classList.add('hidden');
  }
});

/* ─────────────────────────────────────────────────────
   7. TYPED ROLE ANIMATION
   ───────────────────────────────────────────────────── */
const roles = [
  'Systems Programmer 🦀',
  'Distributed Systems Engineer 🌐',
  'ML Researcher 🧠',
  'Open Source Contributor 🐙',
  'Compiler Nerd ⚙️',
  'Coffee → Code Converter ☕',
];

let roleIdx = 0, charIdx = 0, deleting = false;
let typedInterval = null;

function startTypedRole() {
  if (typedInterval) return;
  typedInterval = setInterval(typeStep, 65);
}

function typeStep() {
  const el = document.getElementById('typed-role');
  if (!el) return;
  const target = roles[roleIdx];

  if (!deleting) {
    charIdx++;
    el.textContent = target.slice(0, charIdx);
    if (charIdx === target.length) {
      deleting = true;
      setTimeout(() => {}, 1800);
      clearInterval(typedInterval);
      typedInterval = null;
      setTimeout(() => { typedInterval = setInterval(typeStep, 40); }, 1800);
    }
  } else {
    charIdx--;
    el.textContent = target.slice(0, charIdx);
    if (charIdx === 0) {
      deleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
    }
  }
}

/* ─────────────────────────────────────────────────────
   8. SKILL BARS
   ───────────────────────────────────────────────────── */
function animateSkillBars() {
  document.querySelectorAll('.bar-fill').forEach(bar => {
    bar.style.animation = 'none';
    void bar.offsetWidth; // reflow
    bar.style.animation = 'fillBar 1.2s ease forwards';
  });
}

/* ─────────────────────────────────────────────────────
   9. TERMINAL ENGINE
   ───────────────────────────────────────────────────── */
const termInput = document.getElementById('term-input');
const termOutput = document.getElementById('term-output');
const termBody = document.getElementById('term-body');

let history = [], histIdx = -1;

termInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const cmd = termInput.value.trim();
    termInput.value = '';
    if (cmd) { history.unshift(cmd); histIdx = -1; }
    printLine(`<span class="term-cmd">alex@portfolio:~$ ${escHtml(cmd)}</span>`);
    processCmd(cmd);
    setTimeout(scrollTerm, 50);
  }
  if (e.key === 'ArrowUp') {
    histIdx = Math.min(histIdx + 1, history.length - 1);
    termInput.value = history[histIdx] || '';
  }
  if (e.key === 'ArrowDown') {
    histIdx = Math.max(histIdx - 1, -1);
    termInput.value = histIdx >= 0 ? history[histIdx] : '';
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    autocomplete(termInput.value);
  }
  if (e.key === 'l' && e.ctrlKey) {
    e.preventDefault();
    termOutput.innerHTML = '';
  }
});

function focusTermInput() { termInput.focus(); }
function scrollTerm() { termBody.scrollTop = termBody.scrollHeight; }

function printLine(html, cls = '') {
  const d = document.createElement('div');
  d.className = 'term-line ' + cls;
  d.innerHTML = html;
  termOutput.appendChild(d);
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

const commands = {
  help() {
    const cmds = [
      ['help',      'Show this help menu'],
      ['whoami',    'Display user info'],
      ['ls',        'List portfolio sections'],
      ['cat about', 'Print about info'],
      ['skills',    'Open skills window'],
      ['projects',  'Open projects window'],
      ['contact',   'Open contact window'],
      ['github',    'Open GitHub profile'],
      ['clear',     'Clear terminal (Ctrl+L)'],
      ['neofetch',  'System info (portfolio edition)'],
      ['ping',      'Test connection'],
      ['cowsay',    'Make a cow say something'],
      ['sl',        'A surprise...'],
      ['matrix',    'Enter the matrix'],
      ['date',      'Print current date/time'],
    ];
    printLine('<span class="hl">Available commands:</span>');
    cmds.forEach(([cmd, desc]) => {
      printLine(`  <span class="term-success">${escHtml(cmd).padEnd(14)}</span> <span style="color:var(--text-muted)">${escHtml(desc)}</span>`);
    });
  },
  whoami() {
    printLine('<span class="hl">Kishore</span> — BCA student @ BTC');
    printLine('UID=777  GID=777  groups=sudo,Tea,programmer');
  },
  ls() {
    printLine('<span class="hl">drwxr-xr-x</span>  about/');
    printLine('<span class="hl">drwxr-xr-x</span>  skills/');
    printLine('<span class="hl">drwxr-xr-x</span>  projects/');
    printLine('<span class="hl">-rw-r--r--</span>  contact.txt');
    printLine('<span class="hl">-rw-r--r--</span>  resume.pdf');
  },
  skills() { openWindow('skills'); printLine('<span class="term-success">✓ Opening skills.json...</span>'); },
  projects() { openWindow('projects'); printLine('<span class="term-success">✓ Opening projects/...</span>'); },
  contact() { openWindow('contact'); printLine('<span class="term-success">✓ Opening contact.txt...</span>'); },
  clear() { termOutput.innerHTML = ''; },
  date() { printLine(new Date().toString()); },
  ping() {
    printLine('PING portfolio.dev (127.0.0.1): 56 bytes of data');
    [12,8,11,9].forEach((ms, i) => {
      setTimeout(() => {
        printLine(`64 bytes from 127.0.0.1: icmp_seq=${i} ttl=64 time=${ms}.${Math.floor(Math.random()*9)} ms`);
        if (i===3) printLine('<span class="term-success">--- portfolio.dev ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss</span>');
      }, i * 300);
    });
  },
  github() {
    printLine('<span class="term-success">→ Opening https://github.com/kishore-cpu</span>');
    showToast('🐙 GitHub opened!');
  },
  neofetch() {
    const lines = [
      '          ██████            <span class="hl">kishore@portfolio</span>',
      '         ████████           ─────────────────',
      '        ██kishore██          <span class="term-success">OS:</span>     Kishore.OS v2.0.26',
      '       ████████████         <span class="term-success">Host:</span>    Dharapuram,TN,IN',
      '      ██████████████        <span class="term-success">Shell:</span>  bash 5.2.15',
      '     ████ ██████ ████       <span class="term-success">WM:</span>     Portfolio Desktop',
      '    ██████████████████      <span class="term-success">CPU:</span>    Ryzen Threadripper™ 64GHz',
      '   ████████████████████     <span class="term-success">Memory:</span> 512GB (caffeine-powered)',
      '  ██████████████████████    <span class="term-success">Uptime:</span> 22 years(btw i am 21)',
      '                            <span class="term-success">Langs:</span>  Python, JS, C++, Java',
      '  ██ ██ ██ ██ ██ ██ ██ ██  <span class="term-success">Coffee:</span> Too much',
    ];
    lines.forEach(l => printLine(l));
  },
  cowsay(arg) {
    const msg = arg || 'Hire me, please!';
    const line = '─'.repeat(msg.length + 2);
    printLine(` ┌${line}┐`);
    printLine(` │ ${escHtml(msg)} │`);
    printLine(` └${line}┘`);
    printLine('        \\   ^__^');
    printLine('         \\  (oo)\\_______');
    printLine('            (__)\\       )\\/\\');
    printLine('                ||----w |');
    printLine('                ||     ||');
  },
  sl() {
    const frames = [
      '      ++      +------+\n     ====  __|______|__\n    _LOCO_|__|_____|__|_\n   /|_____|___________|\\  \n  |_|  [] []  [] []  |_|\n  |_|   oooooooooo   |_|\n     \\__OOOOOOOOOOO__/\n      oo           oo',
    ];
    printLine('<span class="term-err">sl: command not found. Did you mean ls?</span>');
    printLine('<pre style="color:var(--accent4);font-size:10px;">' + frames[0] + '</pre>');
    printLine('<span style="color:var(--text-muted)">🚂 Choo choo! (Next time use ls)</span>');
  },
  matrix() {
    printLine('<span class="term-success">Wake up, Neo...</span>');
    setTimeout(() => printLine('<span class="hl">The Matrix has you...</span>'), 600);
    setTimeout(() => printLine('<span style="color:var(--accent3)">Follow the white rabbit. 🐇</span>'), 1200);
    setTimeout(() => triggerEasterEgg(), 1800);
  },
};

function autocomplete(partial) {
  const keys = Object.keys(commands);
  const match = keys.find(k => k.startsWith(partial));
  if (match) termInput.value = match;
}

function processCmd(raw) {
  if (!raw) return;
  const [cmd, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(' ');

  // special: cat about
  if (raw === 'cat about' || raw === 'cat about.txt') {
    commands['whoami']();
    printLine('');
    printLine('Name:    Kishore K');
    printLine('Role:    AI Engineer');
    printLine('Email:   kishoreloveksr@gmail.com');
    printLine('Uni:     Bharathiyar University');
    printLine('Year:    Final (Class of 2026)');
    return;
  }

  if (commands[cmd]) {
    commands[cmd](arg);
  } else {
    printLine(`<span class="term-err">bash: ${escHtml(cmd)}: command not found</span>`);
    printLine('<span style="color:var(--text-muted)">Type <span style="color:var(--accent2)">help</span> to see available commands.</span>');
  }
}

/* ─────────────────────────────────────────────────────
   10. CONTACT FORM
   ───────────────────────────────────────────────────── */
function sendContact(e) {
  e.preventDefault();
  const name = document.getElementById('c-name').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const msg = document.getElementById('c-msg').value.trim();

  if (!name || !email || !msg) {
    showToast('⚠️ Please fill in all fields!');
    return;
  }

  showToast(`✅ Message sent! I'll reply to ${email} soon.`);
  document.getElementById('c-name').value = '';
  document.getElementById('c-email').value = '';
  document.getElementById('c-msg').value = '';
}

/* ─────────────────────────────────────────────────────
   11. EASTER EGG
   ───────────────────────────────────────────────────── */
const easterArts = [
  `    .--.
   |o_o |
   |:_/ |
  //   \\ \\
 (|     | )
/'\\_   _/\`\\
\\___)=(___/`,
  `   .-.
  (o o) boo!
  | O \\
   \\   \\
    \`~~~'`,
  `  /\\_/\\
 ( ^.^ )
  > ^ <`,
];
const easterMsgs = [
  'You found a secret! 🎉 Here\'s Tux the Penguin, wishing you good compiles!',
  'BOO! You triggered sudo --fun. No root access required for fun!',
  'A wild cat appeared! It says: "git commit -m \'added purr functionality\'"',
];

function triggerEasterEgg() {
  const idx = Math.floor(Math.random() * easterArts.length);
  document.getElementById('easter-art').textContent = easterArts[idx];
  document.getElementById('easter-msg').textContent = easterMsgs[idx];
  const win = document.getElementById('win-easter');
  win.style.display = 'flex';
  win.classList.add('active');
  focusWindow('win-easter');
  document.getElementById('start-menu').classList.add('hidden');
}

function closeEaster() {
  const win = document.getElementById('win-easter');
  win.style.display = 'none';
}

/* ─────────────────────────────────────────────────────
   12. PROJECT DETAIL (opens terminal with info)
   ───────────────────────────────────────────────────── */
const projectDetails = [
  {
    name: 'RAGGING',
    tech: 'Python,langchain,Ollama',
    stars: '2.1k',
    desc: 'This is a simple rag pipeline that answer via vectorized pdfs or docs',
  },
  {
    name: 'Jarvis',
    tech: 'Python, Ollama',
    stars: '890',
    desc: 'This is a personal AI Assistant inspired by Iron man movie',
  },
  {
    name: 'Friday',
    tech: 'Python,Ollama',
    stars: '1.3k',
    desc: 'This is an autonomous desktop assistant also inspired by Iron man movie',
  },
];

function openProjectDetail(idx) {
  const p = projectDetails[idx];
  openWindow('terminal');
  setTimeout(() => {
    printLine('');
    printLine(`<span class="hl">📁 ${p.name}</span>`);
    printLine(`<span class="term-success">★ ${p.stars} stars</span>  |  <span style="color:var(--accent4)">${p.tech}</span>`);
    printLine(`<span style="color:var(--text-dim)">${p.desc}</span>`);
    printLine('');
    scrollTerm();
  }, 150);
}

/* ─────────────────────────────────────────────────────
   13. TOAST
   ───────────────────────────────────────────────────── */
let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

/* ─────────────────────────────────────────────────────
   14. KEYBOARD SHORTCUTS
   ───────────────────────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (!bootDone) return;
  if (e.ctrlKey && e.altKey) {
    const map = {
      'a': 'about', 's': 'skills', 'p': 'projects',
      't': 'terminal', 'c': 'contact',
    };
    if (map[e.key]) { e.preventDefault(); openWindow(map[e.key]); }
  }
});

/* ─────────────────────────────────────────────────────
   15. KONAMI CODE EASTER EGG
   ───────────────────────────────────────────────────── */
const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let konamiIdx = 0;
document.addEventListener('keydown', e => {
  if (e.key === konami[konamiIdx]) {
    konamiIdx++;
    if (konamiIdx === konami.length) {
      konamiIdx = 0;
      triggerEasterEgg();
      showToast('🎮 KONAMI CODE ACTIVATED!');
    }
  } else {
    konamiIdx = 0;
  }
});
