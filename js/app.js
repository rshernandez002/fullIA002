/**
 * SENA Elecciones - Controlador Principal SPA en JavaScript Vanilla (app.js)
 */

class SenaEleccionesApp {
  constructor() {
    this.currentUser = null;
    this.activeTab = 'login';
    this.candidates = [];
    this.census = [];
    this.metrics = null;
    this.results = null;
    this.selectedCandidate = null;
    this.candidatePhotoFile = null;
    this.candidatePhotoPreview = '';
    this.isSubmitting = false;

    this.init();
  }

  async init() {
    this.setupEventListeners();
    await this.loadInitialData();
    this.startClockTicker();
    this.checkSavedSession();
  }

  async loadInitialData() {
    this.candidates = await window.supabaseService.getCandidates();
    this.census = window.dataManager.users;
    this.metrics = window.dataManager.getMetrics();
    this.timeConfig = window.dataManager.getTimeConfig();
  }

  checkSavedSession() {
    const saved = localStorage.getItem(SENA_CONFIG.STORAGE_KEYS.CURRENT_USER);
    if (saved) {
      try {
        const user = JSON.parse(saved);
        // Validar que el usuario sigue existiendo en el censo
        const freshUser = window.dataManager.users.find((u) => u.id === user.id);
        if (freshUser) {
          this.currentUser = freshUser;
          this.routeUser(freshUser);
          return;
        }
      } catch (e) {
        localStorage.removeItem(SENA_CONFIG.STORAGE_KEYS.CURRENT_USER);
      }
    }
    this.navigateTo('login');
  }

  startClockTicker() {
    setInterval(() => {
      this.timeConfig = window.dataManager.getTimeConfig();
      this.updateClockUI();
    }, 1000);
  }

  updateClockUI() {
    const clockEl = document.getElementById('header-time-text');
    if (clockEl) {
      clockEl.textContent = this.timeConfig.formatted_time;
    }
    const badgeSim = document.getElementById('header-time-sim-badge');
    if (badgeSim) {
      badgeSim.style.display = this.timeConfig.is_simulated ? 'inline-block' : 'none';
    }
  }

  routeUser(user) {
    this.currentUser = user;
    localStorage.setItem(SENA_CONFIG.STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    this.renderHeader();
    this.renderMobileNav();

    if (user.rol === 'votante') {
      if (user.voto_ejercido) {
        this.navigateTo('bloqueado');
      } else {
        this.navigateTo('votacion');
      }
    } else if (user.rol === 'gestor') {
      this.navigateTo('monitoreo');
    } else if (user.rol === 'admin') {
      this.navigateTo('admin');
    }
  }

  navigateTo(viewId) {
    this.activeTab = viewId;

    // Ocultar todas las vistas
    document.querySelectorAll('.view-container').forEach((el) => {
      el.classList.remove('active');
    });

    const header = document.getElementById('main-header');
    const mobileNav = document.getElementById('mobile-bottom-nav');

    if (viewId === 'login') {
      if (header) header.style.display = 'none';
      if (mobileNav) mobileNav.style.display = 'none';
      const viewLogin = document.getElementById('view-login');
      if (viewLogin) viewLogin.classList.add('active');
      return;
    }

    if (header) header.style.display = 'flex';
    if (mobileNav && this.currentUser) mobileNav.style.display = 'flex';

    // Mostrar vista activa
    const activeViewEl = document.getElementById(`view-${viewId}`);
    if (activeViewEl) {
      activeViewEl.classList.add('active');
    }

    // Actualizar navbars
    this.updateNavButtons(viewId);

    // Renderizar contenidos según la vista
    if (viewId === 'votacion') {
      this.renderVotingView();
    } else if (viewId === 'comprobante') {
      this.renderReceiptView();
    } else if (viewId === 'bloqueado') {
      this.renderBlockedView();
    } else if (viewId === 'monitoreo') {
      this.renderGestorView();
    } else if (viewId === 'resultados') {
      this.renderResultsView();
    } else if (viewId === 'admin') {
      this.renderAdminView();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateNavButtons(viewId) {
    document.querySelectorAll('.nav-link-btn, .mobile-nav-btn').forEach((btn) => {
      if (btn.dataset.view === viewId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // =========================================================================
  // RENDERIZADO DE COMPONENTES
  // =========================================================================

  renderHeader() {
    if (!this.currentUser) return;
    const userNameEl = document.getElementById('header-user-name');
    const userRoleEl = document.getElementById('header-user-role');
    const navDesktop = document.getElementById('header-nav-desktop');

    if (userNameEl) userNameEl.textContent = this.currentUser.nombre_completo.split(' ')[0];
    if (userRoleEl) userRoleEl.textContent = this.currentUser.rol.toUpperCase();

    if (navDesktop) {
      let navHtml = '';
      if (this.currentUser.rol === 'votante') {
        navHtml += `
          <button class="nav-link-btn" data-view="votacion" onclick="app.navigateTo('votacion')">
            <span class="material-symbols-outlined">how_to_vote</span> Votación
          </button>
        `;
      }
      if (this.currentUser.rol === 'gestor' || this.currentUser.rol === 'admin') {
        navHtml += `
          <button class="nav-link-btn" data-view="monitoreo" onclick="app.navigateTo('monitoreo')">
            <span class="material-symbols-outlined">insights</span> Monitoreo
          </button>
          <button class="nav-link-btn" data-view="resultados" onclick="app.navigateTo('resultados')">
            <span class="material-symbols-outlined">bar_chart</span> Resultados
          </button>
        `;
      }
      if (this.currentUser.rol === 'admin') {
        navHtml += `
          <button class="nav-link-btn" data-view="admin" onclick="app.navigateTo('admin')">
            <span class="material-symbols-outlined">admin_panel_settings</span> Administración
          </button>
        `;
      }
      navDesktop.innerHTML = navHtml;
    }
    this.updateClockUI();
  }

  renderMobileNav() {
    if (!this.currentUser) return;
    const mobileNav = document.getElementById('mobile-bottom-nav');
    if (!mobileNav) return;

    let navHtml = '';
    if (this.currentUser.rol === 'votante') {
      navHtml += `
        <button class="mobile-nav-btn" data-view="votacion" onclick="app.navigateTo('votacion')">
          <span class="material-symbols-outlined">how_to_vote</span>
          <span>Votación</span>
        </button>
      `;
    }
    if (this.currentUser.rol === 'gestor' || this.currentUser.rol === 'admin') {
      navHtml += `
        <button class="mobile-nav-btn" data-view="monitoreo" onclick="app.navigateTo('monitoreo')">
          <span class="material-symbols-outlined">insights</span>
          <span>Monitoreo</span>
        </button>
        <button class="mobile-nav-btn" data-view="resultados" onclick="app.navigateTo('resultados')">
          <span class="material-symbols-outlined">bar_chart</span>
          <span>Resultados</span>
        </button>
      `;
    }
    if (this.currentUser.rol === 'admin') {
      navHtml += `
        <button class="mobile-nav-btn" data-view="admin" onclick="app.navigateTo('admin')">
          <span class="material-symbols-outlined">admin_panel_settings</span>
          <span>Admin</span>
        </button>
      `;
    }
    mobileNav.innerHTML = navHtml;
  }

  // =========================================================================
  // VISTA: VOTACIÓN
  // =========================================================================
  renderVotingView() {
    const container = document.getElementById('voting-candidates-grid');
    const voterInfoName = document.getElementById('voter-info-name');
    const voterInfoFicha = document.getElementById('voter-info-ficha');

    if (voterInfoName && this.currentUser) voterInfoName.textContent = this.currentUser.nombre_completo;
    if (voterInfoFicha && this.currentUser) voterInfoFicha.textContent = `Ficha: ${this.currentUser.ficha}`;

    if (!container) return;

    let html = '';
    this.candidates.forEach((cand) => {
      if (cand.is_blanco) {
        html += `
          <div class="glass-card candidate-card blanco-card">
            <div class="w-24 h-24 rounded-full border-2 border-glass-border p-1 mb-4 flex items-center justify-center text-on-surface-variant bg-surface-container">
              <span class="material-symbols-outlined text-4xl">check_box_outline_blank</span>
            </div>
            <h3 class="candidate-name">${cand.nombre_completo}</h3>
            <p class="candidate-program uppercase">${cand.programa_formacion}</p>
            <p class="candidate-proposal">${cand.propuesta_resumen}</p>
            <button type="button" onclick="app.openConfirmationModal('${cand.id}')" class="btn-secondary-glass w-full mt-auto">
              Votar
            </button>
          </div>
        `;
      } else {
        html += `
          <div class="glass-card candidate-card">
            <div class="tarjeton-number-badge">0${cand.numero_tarjeta}</div>
            <div class="candidate-photo-frame">
              <img src="${cand.foto_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'}" alt="${cand.nombre_completo}">
            </div>
            <h3 class="candidate-name">${cand.nombre_completo}</h3>
            <p class="candidate-program">${cand.programa_formacion}</p>
            <p class="candidate-proposal">${cand.propuesta_resumen}</p>
            <button type="button" onclick="app.openConfirmationModal('${cand.id}')" class="btn-primary-glass w-full mt-auto">
              Votar
            </button>
          </div>
        `;
      }
    });

    container.innerHTML = html;
  }

  openConfirmationModal(candidateId) {
    const cand = this.candidates.find((c) => c.id === candidateId);
    if (!cand) return;
    this.selectedCandidate = cand;

    const nameEl = document.getElementById('modal-cand-name');
    const extraEl = document.getElementById('modal-cand-extra');
    if (nameEl) nameEl.textContent = cand.nombre_completo;
    if (extraEl) {
      extraEl.textContent = cand.is_blanco ? '(Opción Institucional)' : cand.programa_formacion;
    }

    const modal = document.getElementById('modal-confirm-vote');
    if (modal) modal.classList.add('active');
  }

  closeConfirmationModal() {
    const modal = document.getElementById('modal-confirm-vote');
    if (modal) modal.classList.remove('active');
    this.selectedCandidate = null;
  }

  async confirmVote() {
    if (!this.selectedCandidate || !this.currentUser) return;
    this.isSubmitting = true;

    const confirmBtn = document.getElementById('btn-confirm-vote-action');
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = '<span class="material-symbols-outlined animate-spin">sync</span> Procesando...';
    }

    try {
      const result = await window.supabaseService.recordVote(
        this.currentUser.id,
        this.selectedCandidate.id,
        this.selectedCandidate.nombre_completo
      );

      if (result.success) {
        this.currentUser = result.user || this.currentUser;
        this.currentUser.voto_ejercido = true;
        this.currentUser.candidato_votado_nombre = this.selectedCandidate.nombre_completo;
        localStorage.setItem(SENA_CONFIG.STORAGE_KEYS.CURRENT_USER, JSON.stringify(this.currentUser));

        this.closeConfirmationModal();
        this.navigateTo('comprobante');
      } else {
        alert(result.error || 'No se pudo registrar el voto.');
      }
    } catch (err) {
      alert('Error en la conexión al votar: ' + err.message);
    } finally {
      this.isSubmitting = false;
      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = 'Confirmar';
      }
    }
  }

  // =========================================================================
  // VISTA: COMPROBANTE DE VOTO
  // =========================================================================
  renderReceiptView() {
    if (!this.currentUser) return;
    const candNameEl = document.getElementById('receipt-candidate-name');
    const dateEl = document.getElementById('receipt-date');
    const timeEl = document.getElementById('receipt-time');

    const candName = this.currentUser.candidato_votado_nombre || this.selectedCandidate?.nombre_completo || 'Ana Lucía Rojas';
    if (candNameEl) candNameEl.textContent = candName;

    const dateStr = this.currentUser.fecha_voto ? this.currentUser.fecha_voto.split('-')[0] : new Date().toLocaleDateString('es-CO');
    const timeStr = this.currentUser.fecha_voto ? (this.currentUser.fecha_voto.split('-')[1] || '10:45 AM') : new Date().toLocaleTimeString('es-CO');

    if (dateEl) dateEl.textContent = dateStr;
    if (timeEl) timeEl.textContent = timeStr;
  }

  downloadReceiptPDF() {
    if (!this.currentUser) return;
    const candName = this.currentUser.candidato_votado_nombre || this.selectedCandidate?.nombre_completo || 'Ana Lucía Rojas';
    window.generateVoteReceiptPDF(this.currentUser, candName);
  }

  // =========================================================================
  // VISTA: BLOQUEADO
  // =========================================================================
  renderBlockedView() {
    if (!this.currentUser) return;
    const timeEl = document.getElementById('blocked-timestamp-text');
    if (timeEl) {
      timeEl.textContent = this.currentUser.fecha_voto || '24 Oct 2024 - 10:45 AM (UTC-5)';
    }
  }

  // =========================================================================
  // VISTA: GESTOR (MONITOREO)
  // =========================================================================
  renderGestorView() {
    this.metrics = window.dataManager.getMetrics();
    const pct = this.metrics.porcentaje_participacion;

    const pctText = document.getElementById('gestor-pct-text');
    const countsText = document.getElementById('gestor-counts-text');
    const arcFill = document.getElementById('gestor-arc-gauge-fill');
    const resultsBtn = document.getElementById('btn-gestor-view-results');
    const isLocked = !this.timeConfig.results_released;

    if (pctText) pctText.textContent = `${pct}%`;
    if (countsText) countsText.textContent = `${this.metrics.votos_emitidos} / ${this.metrics.total_padron} Aprendices`;

    if (arcFill) {
      const maxOffset = 251.2;
      const offset = maxOffset - (maxOffset * pct) / 100;
      arcFill.setAttribute('stroke-dashoffset', offset);
    }

    if (resultsBtn) {
      if (isLocked) {
        resultsBtn.disabled = true;
        resultsBtn.className = 'btn-secondary-glass';
        resultsBtn.style.opacity = '0.5';
        resultsBtn.style.cursor = 'not-allowed';
      } else {
        resultsBtn.disabled = false;
        resultsBtn.className = 'btn-primary-glass';
        resultsBtn.style.opacity = '1';
        resultsBtn.style.cursor = 'pointer';
      }
    }
  }

  // =========================================================================
  // VISTA: RESULTADOS OFICIALES
  // =========================================================================
  renderResultsView() {
    this.results = window.dataManager.getElectionResults();
    const res = this.results;

    // Disparar confeti
    if (window.confetti) {
      window.confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6fdf43', '#66d6e7', '#FF6B00', '#ffd700'],
      });
    }

    // Ganador
    const winnerName = document.getElementById('results-winner-name');
    const winnerProg = document.getElementById('results-winner-program');
    const winnerVotes = document.getElementById('results-winner-votes');
    const winnerPct = document.getElementById('results-winner-pct');
    const winnerPhoto = document.getElementById('results-winner-photo');
    const totalVotes = document.getElementById('results-total-votes');
    const totalPct = document.getElementById('results-total-pct');
    const totalPctBar = document.getElementById('results-total-pct-bar');
    const breakdownList = document.getElementById('results-breakdown-list');

    if (winnerName) winnerName.textContent = res.candidato_electo.nombre_completo;
    if (winnerProg) winnerProg.textContent = res.candidato_electo.programa_formacion;
    if (winnerVotes) winnerVotes.textContent = `${res.candidato_electo.votos} Votos`;
    if (winnerPct) winnerPct.textContent = `${res.candidato_electo.porcentaje}%`;
    if (winnerPhoto && res.candidato_electo.foto_url) winnerPhoto.src = res.candidato_electo.foto_url;

    if (totalVotes) totalVotes.textContent = res.total_votos;
    if (totalPct) totalPct.textContent = `${res.participacion_porcentaje}%`;
    if (totalPctBar) totalPctBar.style.width = `${res.participacion_porcentaje}%`;

    if (breakdownList) {
      let bHtml = '';
      res.breakdown.forEach((item) => {
        bHtml += `
          <div style="margin-bottom: 18px;">
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; margin-bottom: 6px;">
              <div style="display: flex; align-items: center; gap: 8px; font-weight: 600; color: #fff;">
                <span class="badge badge-primary">0${item.numero_tarjeta}</span>
                <span>${item.nombre_completo}</span>
              </div>
              <div>
                <strong style="color: #fff;">${item.votos} votos</strong>
                <span style="color: var(--text-secondary); font-size: 11px; margin-left: 4px;">(${item.porcentaje}%)</span>
              </div>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar-fill" style="width: ${item.porcentaje}%; background-color: ${item.color};"></div>
            </div>
          </div>
        `;
      });
      breakdownList.innerHTML = bHtml;
    }
  }

  downloadOfficialActPDF() {
    if (!this.results) {
      this.results = window.dataManager.getElectionResults();
    }
    window.generateOfficialActPDF(this.results);
  }

  // =========================================================================
  // VISTA: ADMINISTRACIÓN ELECTORAL
  // =========================================================================
  renderAdminView() {
    this.switchAdminSubtab('padron');
    this.renderCensusTable();
    this.renderAdminCandidatesList();
  }

  switchAdminSubtab(subtabName) {
    document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
      if (btn.dataset.subtab === subtabName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    document.querySelectorAll('.admin-subtab-content').forEach((content) => {
      content.classList.remove('active');
    });

    const activeContent = document.getElementById(`admin-tab-${subtabName}`);
    if (activeContent) activeContent.classList.add('active');
  }

  renderCensusTable(filterText = '') {
    const tbody = document.getElementById('admin-census-table-body');
    const countBadge = document.getElementById('admin-census-count-badge');
    if (!tbody) return;

    const term = filterText.toLowerCase().trim();
    const filtered = window.dataManager.users.filter((u) => {
      return (
        u.nombre_completo.toLowerCase().includes(term) ||
        u.numero_documento.includes(term) ||
        u.ficha.toLowerCase().includes(term)
      );
    });

    if (countBadge) countBadge.textContent = `${filtered.length}`;

    let html = '';
    filtered.slice(0, 30).forEach((usr) => {
      const stateBadge = usr.voto_ejercido
        ? '<span class="badge badge-orange">VOTÓ</span>'
        : '<span class="badge badge-primary">PENDIENTE</span>';

      html += `
        <tr>
          <td style="font-family: monospace; font-weight: 600; color: #fff;">${usr.tipo_documento} ${usr.numero_documento}</td>
          <td style="font-weight: 600; color: #fff;">${usr.nombre_completo}</td>
          <td>${usr.ficha}</td>
          <td><span class="badge badge-secondary">${usr.rol}</span></td>
          <td>${stateBadge}</td>
          <td style="font-size: 11px;">${usr.fecha_voto || '-'}</td>
        </tr>
      `;
    });

    tbody.innerHTML = html || '<tr><td colspan="6" style="text-align: center; padding: 24px;">No se encontraron aprendices.</td></tr>';
  }

  renderAdminCandidatesList() {
    const listEl = document.getElementById('admin-candidates-preview-list');
    const countBadge = document.getElementById('admin-cand-count-badge');
    if (!listEl) return;

    if (countBadge) countBadge.textContent = `${this.candidates.length}`;

    let html = '';
    this.candidates.forEach((cand) => {
      html += `
        <div class="glass-card" style="padding: 16px; display: flex; gap: 12px; align-items: center;">
          ${
            cand.foto_url
              ? `<img src="${cand.foto_url}" style="width: 52px; height: 52px; border-radius: 9999px; object-fit: cover; border: 1px solid var(--primary);">`
              : `<div style="width: 52px; height: 52px; border-radius: 9999px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; color: var(--text-secondary);"><span class="material-symbols-outlined">check_box_outline_blank</span></div>`
          }
          <div>
            <span style="font-size: 10px; color: var(--primary); font-family: monospace; font-weight: bold; display: block;">
              Tarjetón #0${cand.numero_tarjeta}
            </span>
            <h4 style="font-size: 14px; font-weight: 700; color: #fff;">${cand.nombre_completo}</h4>
            <p style="font-size: 11px; color: var(--secondary-fixed);">${cand.programa_formacion}</p>
          </div>
        </div>
      `;
    });
    listEl.innerHTML = html;
  }

  // =========================================================================
  // HANDLERS DE FORMULARIOS Y ACCIONES
  // =========================================================================

  async handleLoginSubmit(e) {
    e.preventDefault();
    const tipoDoc = document.getElementById('login-tipo-doc').value;
    const numDoc = document.getElementById('login-num-doc').value.trim();
    const btnSubmit = document.getElementById('btn-login-submit');

    if (!numDoc) return;

    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span class="material-symbols-outlined animate-spin">sync</span> Verificando...';

    try {
      const user = await window.supabaseService.getUserByDocument(tipoDoc, numDoc);

      if (!user) {
        // Disparar Modal Rojo de No Registrado
        this.openUnregisteredModal(tipoDoc, numDoc);
        return;
      }

      this.routeUser(user);
    } catch (err) {
      alert('Error en conexión al iniciar sesión.');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = 'INGRESAR <span class="material-symbols-outlined">login</span>';
    }
  }

  openUnregisteredModal(tipoDoc, numDoc) {
    const docText = document.getElementById('modal-unregistered-doc');
    if (docText) docText.textContent = `${tipoDoc} - ${numDoc || 'Sin número'}`;

    const banner = document.getElementById('login-error-banner');
    const bannerMsg = document.getElementById('login-error-message');
    if (banner && bannerMsg) {
      bannerMsg.textContent = `La identificación ${tipoDoc} ${numDoc} no está en el padrón electoral.`;
      banner.style.display = 'flex';
    }

    const modal = document.getElementById('modal-unregistered-error');
    if (modal) modal.classList.add('active');
  }

  closeUnregisteredModal() {
    const modal = document.getElementById('modal-unregistered-error');
    if (modal) modal.classList.remove('active');
  }

  async handleAddSingleVoter(e) {
    e.preventDefault();
    const tipo = document.getElementById('add-voter-tipo').value;
    const num = document.getElementById('add-voter-num').value.trim();
    const nombre = document.getElementById('add-voter-nombre').value.trim();
    const ficha = document.getElementById('add-voter-ficha').value.trim();

    if (!num || !nombre) return;

    const res = await window.supabaseService.addVoter({
      tipo_documento: tipo,
      numero_documento: num,
      nombre_completo: nombre,
      ficha: ficha || 'GENERAL',
      rol: 'votante',
    });

    if (res) {
      alert('Aprendiz añadido con éxito al padrón electoral.');
      document.getElementById('add-voter-num').value = '';
      document.getElementById('add-voter-nombre').value = '';
      document.getElementById('add-voter-ficha').value = '';
      this.renderCensusTable();
    } else {
      alert('El número de documento ya existe en el padrón.');
    }
  }

  async handleBulkExcelUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.XLSX) {
      alert('La librería SheetJS (XLSX) no está cargada.');
      return;
    }

    try {
      const data = await file.arrayBuffer();
      const workbook = window.XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const rows = window.XLSX.utils.sheet_to_json(worksheet);

      let imported = 0;
      let skipped = 0;

      rows.forEach((row) => {
        const tipo = row.tipo_documento || row.TIPO || row.Tipo || 'CC';
        const num = String(row.numero_documento || row.DOCUMENTO || row.Documento || row.cedula || row.ID || '').trim();
        const nombre = row.nombre_completo || row.NOMBRE || row.Nombre || row.Aprendiz || '';
        const ficha = String(row.ficha || row.FICHA || row.Ficha || 'BULK-2024').trim();

        if (num && nombre) {
          const added = window.dataManager.addVoter({
            tipo_documento: tipo,
            numero_documento: num,
            nombre_completo: nombre,
            ficha: ficha,
            rol: 'votante',
          });
          if (added) imported++;
          else skipped++;
        }
      });

      const reportBox = document.getElementById('admin-bulk-summary-box');
      if (reportBox) {
        reportBox.style.display = 'block';
        reportBox.innerHTML = `
          <h4 style="color: var(--primary); font-weight: bold; margin-bottom: 6px;">✓ Importación Completada</h4>
          <p style="font-size: 12px; color: #fff;">Importados: <strong>${imported}</strong> | Omitidos (Duplicados): <strong>${skipped}</strong></p>
        `;
      }

      this.renderCensusTable();
      alert(`Importación completada: ${imported} aprendices agregados, ${skipped} omitidos.`);
    } catch (err) {
      alert('Error procesando archivo Excel: ' + err.message);
    } finally {
      e.target.value = '';
    }
  }

  // Candidato Photo Handlers
  handlePhotoSelect(file) {
    if (!file || !file.type.startsWith('image/')) {
      alert('Por favor selecciona una imagen válida (PNG, JPG, WEBP).');
      return;
    }
    this.candidatePhotoFile = file;
    const reader = new FileReader();
    reader.onloadend = () => {
      this.candidatePhotoPreview = reader.result;
      this.renderPhotoPreviewUI();
    };
    reader.readAsDataURL(file);
  }

  renderPhotoPreviewUI() {
    const previewContainer = document.getElementById('candidate-photo-preview-box');
    const emptyContainer = document.getElementById('candidate-photo-empty-box');
    const imgEl = document.getElementById('candidate-photo-preview-img');
    const nameEl = document.getElementById('candidate-photo-file-name');

    if (this.candidatePhotoPreview) {
      if (previewContainer) previewContainer.style.display = 'flex';
      if (emptyContainer) emptyContainer.style.display = 'none';
      if (imgEl) imgEl.src = this.candidatePhotoPreview;
      if (nameEl) nameEl.textContent = this.candidatePhotoFile?.name || 'Foto seleccionada';
    } else {
      if (previewContainer) previewContainer.style.display = 'none';
      if (emptyContainer) emptyContainer.style.display = 'flex';
    }
  }

  clearPhotoSelection() {
    this.candidatePhotoFile = null;
    this.candidatePhotoPreview = '';
    this.renderPhotoPreviewUI();
  }

  async handleAddCandidateSubmit(e) {
    e.preventDefault();
    const nombre = document.getElementById('add-cand-nombre').value.trim();
    const programa = document.getElementById('add-cand-programa').value.trim();
    const propuesta = document.getElementById('add-cand-propuesta').value.trim();
    const directUrl = document.getElementById('add-cand-foto-url').value.trim();
    const btnSubmit = document.getElementById('btn-add-cand-submit');

    if (!nombre || !programa) {
      alert('Nombre y programa son obligatorios.');
      return;
    }

    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span class="material-symbols-outlined animate-spin">sync</span> Subiendo e inscribiendo en Supabase...';

    try {
      let finalFotoUrl = directUrl;
      if (this.candidatePhotoFile) {
        finalFotoUrl = await window.supabaseService.uploadCandidatePhoto(this.candidatePhotoFile);
      }

      await window.supabaseService.addCandidate({
        nombre_completo: nombre,
        programa_formacion: programa,
        propuesta_resumen: propuesta,
        foto_url: finalFotoUrl,
      });

      this.candidates = await window.supabaseService.getCandidates();
      this.renderAdminCandidatesList();

      document.getElementById('add-cand-nombre').value = '';
      document.getElementById('add-cand-programa').value = '';
      document.getElementById('add-cand-propuesta').value = '';
      document.getElementById('add-cand-foto-url').value = '';
      this.clearPhotoSelection();

      alert('¡Candidato inscrito exitosamente en el tarjetón y sincronizado con Supabase!');
    } catch (err) {
      alert('Error inscribiendo candidato: ' + err.message);
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = '<span class="material-symbols-outlined">cloud_upload</span> Inscribir Candidato en Supabase';
    }
  }

  // Simulación de Reloj
  setTimeMode(mode) {
    window.dataManager.timeSimulationMode = mode;
    window.dataManager.saveState();
    this.timeConfig = window.dataManager.getTimeConfig();
    this.updateClockUI();

    document.querySelectorAll('.time-mode-btn').forEach((btn) => {
      if (btn.dataset.mode === mode) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    if (this.activeTab === 'monitoreo') this.renderGestorView();
    if (this.activeTab === 'resultados') this.renderResultsView();
  }

  resetDatabase() {
    if (confirm('¿Deseas restaurar la base de datos a los valores iniciales y limpiar los votos?')) {
      window.dataManager.resetToSeed();
      this.candidates = [...window.dataManager.candidates];
      this.census = [...window.dataManager.users];
      this.logout();
      alert('Base de datos reiniciada con éxito.');
    }
  }

  logout() {
    this.currentUser = null;
    this.selectedCandidate = null;
    localStorage.removeItem(SENA_CONFIG.STORAGE_KEYS.CURRENT_USER);
    this.navigateTo('login');
  }

  // Demo Toolbar Drawer
  openDemoToolbar() {
    const drawer = document.getElementById('modal-demo-toolbar');
    if (drawer) drawer.classList.add('active');
  }

  closeDemoToolbar() {
    const drawer = document.getElementById('modal-demo-toolbar');
    if (drawer) drawer.classList.remove('active');
  }

  loginWithPreset(numDoc) {
    const user = window.dataManager.users.find((u) => u.numero_documento === numDoc);
    if (user) {
      this.closeDemoToolbar();
      this.closeUnregisteredModal();
      this.routeUser(user);
    }
  }

  // Event Listeners Setup
  setupEventListeners() {
    // Formulario de Login
    const loginForm = document.getElementById('form-login');
    if (loginForm) loginForm.addEventListener('submit', (e) => this.handleLoginSubmit(e));

    // Formulario de Aprendiz Individual
    const voterForm = document.getElementById('form-add-voter');
    if (voterForm) voterForm.addEventListener('submit', (e) => this.handleAddSingleVoter(e));

    // Input Excel Masivo
    const excelInput = document.getElementById('bulk-excel-input');
    if (excelInput) excelInput.addEventListener('change', (e) => this.handleBulkExcelUpload(e));

    // Búsqueda en Censo
    const searchInput = document.getElementById('admin-census-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.renderCensusTable(e.target.value));
    }

    // Formulario de Candidatos
    const candForm = document.getElementById('form-add-candidate');
    if (candForm) candForm.addEventListener('submit', (e) => this.handleAddCandidateSubmit(e));

    // Drag & Drop Foto Candidato
    const dropzone = document.getElementById('candidate-photo-dropzone');
    const photoInput = document.getElementById('candidate-photo-file-input');

    if (dropzone && photoInput) {
      dropzone.addEventListener('click', () => photoInput.click());
      photoInput.addEventListener('change', (e) => this.handlePhotoSelect(e.target.files?.[0]));

      ['dragenter', 'dragover'].forEach((eventName) => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.add('drag-over');
        });
      });

      ['dragleave', 'drop'].forEach((eventName) => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.remove('drag-over');
        });
      });

      dropzone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
          this.handlePhotoSelect(files[0]);
        }
      });
    }
  }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  window.app = new SenaEleccionesApp();
});
