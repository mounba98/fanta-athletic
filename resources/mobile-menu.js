// Mobile Hamburger Menu
// Version: 2025101901 - Refactored with Admin support
(function() {
  'use strict';

  // Su mobile e tablet
  if (!window.deviceInfo || (!window.deviceInfo.isSmartphone && !window.deviceInfo.isTablet)) {
    return;
  }

  const menuItems = [
    { href: 'index.html', label: 'Dashboard', icon: '<img src="resources/icons/home.png" alt="Home" />', priority: 1 },
    { href: 'squadre.html', label: 'Squadre', icon: '<img src="resources/icons/squadre.png" alt="Squadre" />', priority: 2 },
    { href: 'formazioni.html', label: 'Formazioni', icon: '<img src="resources/icons/formazioni.png" alt="Formazioni" />', priority: 3 },
    { href: 'sfida.html', label: 'Giornata', icon: '<img src="resources/icons/giornata.svg?v=20261024b" alt="Giornata" />', priority: 3 },
    { href: 'calendario.html', label: 'Calendario', icon: '<img src="resources/icons/calendario.png" alt="Calendario" />', priority: 4 },
    { href: 'contest.html', label: 'Mini-gioco', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--gold)"><path d="M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9"/></svg>', priority: 5 },
    { href: 'calendario-athletic.html', label: 'Partite Athletic', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--gold)"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>', priority: 5 },
    { href: 'archivio-athletic.html', label: 'Archivio Athletic', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--gold)"><path d="M4 19V5a2 2 0 012-2h12a2 2 0 012 2v14"/><path d="M4 19a2 2 0 002 2h14M8 7h8M8 11h8M8 15h5"/></svg>', priority: 5 },
    { href: 'classifiche.html', label: 'Classifiche', icon: '<img src="resources/icons/classifica.png" alt="Classifiche" />', priority: 5 },
    { href: 'archivio.html', label: 'Albo d\'oro', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--gold)"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3"/></svg>', priority: 7 },
    { href: 'statistiche.html', label: 'Statistiche', icon: '<img src="resources/icons/statistiche.png" alt="Statistiche" />', priority: 7 },
    { href: 'bacheca.html', label: 'Bacheca', icon: '<img src="resources/icons/bacheca.png" alt="Bacheca" />', priority: 8 },
    { href: 'regolamento.html', label: 'Regolamento', icon: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--gold)"><path d="M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM4 19.5A2.5 2.5 0 006.5 22H20v-5"/><path d="M9 7h7M9 11h5"/></svg>', priority: 8 },
    { href: 'profile.html', label: 'Profilo', icon: '<img src="resources/icons/profilo.png" alt="Profilo" />', priority: 9 },
    { href: 'notifications.html', label: 'Notifiche', icon: '<img src="resources/icons/notifiche.png" alt="Notifiche" />', priority: 10 }
  ];

  function createHamburgerMenu() {
    // Crea hamburger button NELLA NAVBAR
    const header = document.querySelector('header');
    if (!header) {
      console.warn('Header not found for hamburger');
      return;
    }
    
    const hamburger = document.createElement('button');
    hamburger.id = 'hamburgerBtn';
    hamburger.className = 'hamburger-btn';
    hamburger.type = 'button';
    hamburger.innerHTML = '☰';
    hamburger.onclick = toggleMenu;
    
    // Inserisci hamburger come PRIMO elemento del header
    header.insertBefore(hamburger, header.firstChild);

    // D113: freccia "indietro" sulle pagine secondarie (tutte tranne le 5 della barra in basso),
    // come nelle app: torna alla pagina precedente dell'app, altrimenti alla Home.
    const pageName = window.location.pathname.split('/').pop() || 'index.html';
    const ROOT_PAGES = ['index.html', 'formazioni.html', 'sfida.html', 'classifiche.html', 'bacheca.html'];
    if (ROOT_PAGES.indexOf(pageName) === -1 && !document.getElementById('appBackBtn')) {
      const back = document.createElement('button');
      back.id = 'appBackBtn';
      back.className = 'app-back-btn';
      back.type = 'button';
      back.setAttribute('aria-label', 'Indietro');
      back.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
      back.onclick = function() {
        let fromApp = false;
        try { fromApp = !!document.referrer && new URL(document.referrer).origin === window.location.origin; } catch (e) {}
        if (fromApp && window.history.length > 1) window.history.back();
        else window.location.href = 'index.html';
      };
      header.insertBefore(back, hamburger.nextSibling);
      header.classList.add('has-back');
      if (!document.getElementById('appBackBtnCss')) {
        const st = document.createElement('style');
        st.id = 'appBackBtnCss';
        st.textContent = '.app-back-btn{display:none;background:transparent!important;border:none!important;box-shadow:none!important;color:#fff!important;padding:4px 2px;margin:0 2px 0 -6px;cursor:pointer;align-items:center;justify-content:center;flex:none}' +
          '@media (max-width:820px){.app-back-btn{display:flex}' +
          'header.has-back .hamburger-btn{padding:6px 4px!important;margin-right:0!important}' +
          'header.has-back h1{gap:6px}header.has-back .header-title-text{font-size:18px!important}' +
          'header.has-back .league-selector-mobile-host.in-header{margin:0 2px!important}}';
        document.head.appendChild(st);
      }
    }
    
    // Crea overlay
    const overlay = document.createElement('div');
    overlay.id = 'menuOverlay';
    overlay.className = 'menu-overlay';
    overlay.onclick = closeMenu;
    
    // Crea menu
    const menu = document.createElement('div');
    menu.id = 'mobileMenu';
    menu.className = 'mobile-menu';
    
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    menu.innerHTML = `
      <div class="mobile-menu-header">
        <h2><span class="menu-eyebrow">Fanta Athletic</span>Menu</h2>
        <button class="close-btn" onclick="window.closeMobileMenu()" aria-label="Chiudi menu">&times;</button>
      </div>
      <nav class="mobile-menu-nav">
        ${menuItems.map(item => {
          const isActive = currentPage === item.href;
          return `
            <a href="${item.href}" class="mobile-menu-item ${isActive ? 'active' : ''}">
              <span class="menu-icon">${item.icon}</span>
              <span class="menu-label">${item.label}</span>
            </a>
          `;
        }).join('')}
        <div id="adminMenuSlot"></div>
        <div class="menu-separator"></div>
        <button class="mobile-menu-item" onclick="window.toggleThemeFromMenu()">
          <!-- Icona "night shift" disegnata (luna), al posto dell'emoji 🌓 -->
          <span class="menu-icon" style="color: var(--gold);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/>
            </svg>
          </span>
          <span class="menu-label" id="themeToggleLabel">Tema Scuro</span>
        </button>
        <button class="mobile-menu-item logout-btn" onclick="window.handleMobileLogout()">
          <span class="menu-icon"><img src="resources/icons/logout.png" alt="Logout" /></span>
          <span class="menu-label">Esci</span>
        </button>
      </nav>
    `;
    
    document.body.appendChild(overlay);
    document.body.appendChild(menu);
    updateThemeLabel();
    
    // Aggiungi link admin se necessario
    checkAdminStatus();
  }

  function toggleMenu() {
    const menu = document.getElementById('mobileMenu');
    const overlay = document.getElementById('menuOverlay');
    const isOpen = menu.classList.contains('open');
    
    if (isOpen) {
      closeMenu();
    } else {
      menu.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeMenu() {
    const menu = document.getElementById('mobileMenu');
    const overlay = document.getElementById('menuOverlay');
    menu.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  async function checkAdminStatus() {
    if (!window.firebase || !firebase.auth) {
      // Retry after Firebase is loaded
      setTimeout(checkAdminStatus, 500);
      return;
    }
    
    firebase.auth().onAuthStateChanged(async (user) => {
      const adminSlot = document.getElementById('adminMenuSlot');
      if (!adminSlot) return;
      
      if (!user) {
        adminSlot.innerHTML = '';
        return;
      }
      
      try {
        const db = firebase.firestore();
        const adminDoc = await db.collection('admins').doc(user.uid).get();
        
        if (adminDoc.exists) {
          const currentPage = window.location.pathname.split('/').pop() || 'index.html';
          
          // D133 (SC-008): le funzioni admin di ogni giornata a un tocco dal menu;
          // "Calcolo" solo qui (prima lo vedevano tutti). Il resto nel Pannello.
          const ic = d => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--gold)">' + d + '</svg>';
          const ADMIN_ITEMS = [
            { href: 'admin.html', label: 'Pannello admin', icon: '<img src="resources/icons/admin.png" alt="" />' },
            { href: 'admin-convocati.html', label: 'Convocati', icon: ic('<path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M17 11l2 2 4-4"/>') },
            { href: 'live.html', label: 'Partita live', icon: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>') },
            { href: 'matchday.html', label: 'Calcolo giornata', icon: '<img src="resources/icons/calcolo.png" alt="" />' },
            { href: 'admin-calendario.html', label: 'Calendario Athletic', icon: ic('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>') },
            { href: 'admin-contest.html', label: 'Mini-gioco (admin)', icon: ic('<path d="M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9"/>') },
            { href: 'admin-rules.html', label: 'Bonus e malus', icon: ic('<path d="M12 5v14M5 12h14"/>') }
          ];
          adminSlot.innerHTML = `
            <div class="admin-separator">
              <span>Amministrazione</span>
            </div>
            ${ADMIN_ITEMS.map(it => `
            <a href="${it.href}" class="mobile-menu-item mobile-menu-admin ${currentPage === it.href ? 'active' : ''}">
              <span class="menu-icon">${it.icon}</span>
              <span class="menu-label">${it.label}</span>
            </a>`).join('')}
          `;
        } else {
          adminSlot.innerHTML = '';
        }
      } catch (error) {
        console.error('Error checking admin status:', error);
        adminSlot.innerHTML = '';
      }
    });
  }

  // Funzione logout con conferma
  function handleMobileLogout() {
    if (confirm('Sei sicuro di voler uscire?')) {
      if (window.firebase && firebase.auth) {
        firebase.auth().signOut().then(() => {
          closeMenu();
          window.location.href = 'index.html';
        }).catch(err => {
          console.error('Logout error:', err);
          alert('Errore durante il logout. Riprova.');
        });
      }
    }
  }
  
  // Toggle tema dal menu
  function toggleThemeFromMenu() {
    const label = document.getElementById('themeToggleLabel');
    let isDark;

    if (typeof window.toggleTheme === 'function') {
      isDark = window.toggleTheme();
    } else {
      const html = document.documentElement;
      const nextDark = !html.classList.contains('dark');
      html.classList.toggle('dark', nextDark);
      try {
        localStorage.setItem('fantaAthletic_theme', nextDark ? 'dark' : 'light');
      } catch (_) {}
      isDark = nextDark;
    }

    if (label) {
      label.textContent = isDark ? 'Tema Chiaro' : 'Tema Scuro';
    }
  }
  
  // Update tema label on load
  function updateThemeLabel() {
    const label = document.getElementById('themeToggleLabel');
    if (label) {
      const isDark = document.documentElement.classList.contains('dark');
      label.textContent = isDark ? 'Tema Chiaro' : 'Tema Scuro';
    }
    if (typeof window.updateThemeButton === 'function') {
      window.updateThemeButton();
    }
  }

  // Esponi funzioni globali
  window.toggleMobileMenu = toggleMenu;
  window.closeMobileMenu = closeMenu;
  window.handleMobileLogout = handleMobileLogout;
  window.toggleThemeFromMenu = toggleThemeFromMenu;
  
  // Update label quando menu si apre
  const originalToggle = toggleMenu;
  toggleMenu = function() {
    originalToggle();
    setTimeout(updateThemeLabel, 50);
  };

  // Crea menu quando DOM è pronto
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createHamburgerMenu);
  } else {
    createHamburgerMenu();
  }
})();
