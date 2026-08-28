/**
 * SENA Elecciones - Datos Iniciales y Gestor de Almacenamiento Local / Fallback
 */

const INITIAL_CANDIDATES = [
  {
    id: 'cand-01',
    numero_tarjeta: 1,
    nombre_completo: 'Carlos Mendoza',
    programa_formacion: 'Tecnólogo en Análisis y Desarrollo de Software',
    propuesta_resumen: 'Propone mejorar la infraestructura tecnológica y crear grupos de estudio extracurriculares liderados por aprendices avanzados.',
    foto_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    is_blanco: false,
  },
  {
    id: 'cand-02',
    numero_tarjeta: 2,
    nombre_completo: 'Ana Lucía Rojas',
    programa_formacion: 'Tecnóloga en Gestión Administrativa',
    propuesta_resumen: 'Enfoque en el bienestar del aprendiz, buscando alianzas para mejorar los servicios de cafetería y espacios de descanso.',
    foto_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    is_blanco: false,
  },
  {
    id: 'cand-03',
    numero_tarjeta: 3,
    nombre_completo: 'David Ramírez',
    programa_formacion: 'Técnico en Mantenimiento de Equipos',
    propuesta_resumen: 'Promueve la actualización constante de los talleres y laboratorios, asegurando herramientas modernas para todos.',
    foto_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    is_blanco: false,
  },
  {
    id: 'cand-04',
    numero_tarjeta: 4,
    nombre_completo: 'Voto en Blanco',
    programa_formacion: 'Opción Institucional',
    propuesta_resumen: 'Ninguno de los candidatos anteriores representa su intención de voto en este proceso electoral.',
    foto_url: '',
    is_blanco: true,
  },
];

const INITIAL_USERS = [
  {
    id: 'usr-001',
    tipo_documento: 'CC',
    numero_documento: '1020304050',
    nombre_completo: 'Carlos Alberto Pérez',
    ficha: '2671234',
    rol: 'votante',
    voto_ejercido: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-002',
    tipo_documento: 'CC',
    numero_documento: '1098765432',
    nombre_completo: 'Ana María García',
    ficha: '2671235',
    rol: 'votante',
    voto_ejercido: true,
    fecha_voto: '24 Oct 2024 - 10:45 AM',
    candidato_votado_nombre: 'Ana Lucía Rojas',
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-003',
    tipo_documento: 'CC',
    numero_documento: '80123456',
    nombre_completo: 'Juan Carlos Gestor',
    ficha: 'GESTOR-SENA',
    rol: 'gestor',
    voto_ejercido: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-004',
    tipo_documento: 'CC',
    numero_documento: '11223344',
    nombre_completo: 'Administrador Electoral SENA',
    ficha: 'ADMIN-SENA',
    rol: 'admin',
    voto_ejercido: false,
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-005',
    tipo_documento: 'TI',
    numero_documento: '1032456789',
    nombre_completo: 'Mateo Rodríguez',
    ficha: '2671234',
    rol: 'votante',
    voto_ejercido: true,
    fecha_voto: '24 Oct 2024 - 11:15 AM',
    candidato_votado_nombre: 'Carlos Mendoza',
    created_at: new Date().toISOString(),
  },
  {
    id: 'usr-006',
    tipo_documento: 'CC',
    numero_documento: '1015432678',
    nombre_completo: 'Laura Sofía Benítez',
    ficha: '2671236',
    rol: 'votante',
    voto_ejercido: true,
    fecha_voto: '24 Oct 2024 - 09:30 AM',
    candidato_votado_nombre: 'Ana Lucía Rojas',
    created_at: new Date().toISOString(),
  },
];

function generateInitialVotes() {
  const votes = [];
  // Candidate 2 (Ana Lucía Rojas): 1245
  // Candidate 1 (Carlos Mendoza): 850
  // Candidate 3 (David Ramírez): 420
  // Blanco (4): 251
  // Total: 2766
  for (let i = 0; i < 1245; i++) {
    votes.push({
      id: `vote-a-${i}`,
      candidato_id: 'cand-02',
      candidato_nombre: 'Ana Lucía Rojas',
      created_at: '2024-10-24T10:45:00.000Z',
    });
  }
  for (let i = 0; i < 850; i++) {
    votes.push({
      id: `vote-b-${i}`,
      candidato_id: 'cand-01',
      candidato_nombre: 'Carlos Mendoza',
      created_at: '2024-10-24T11:20:00.000Z',
    });
  }
  for (let i = 0; i < 420; i++) {
    votes.push({
      id: `vote-c-${i}`,
      candidato_id: 'cand-03',
      candidato_nombre: 'David Ramírez',
      created_at: '2024-10-24T14:10:00.000Z',
    });
  }
  for (let i = 0; i < 251; i++) {
    votes.push({
      id: `vote-w-${i}`,
      candidato_id: 'cand-04',
      candidato_nombre: 'Voto en Blanco',
      created_at: '2024-10-24T15:05:00.000Z',
    });
  }
  return votes;
}

/**
 * Gestor Central de Estado en Memoria y Persistencia Local
 */
class DataManager {
  constructor() {
    this.init();
  }

  init() {
    const storedUsers = localStorage.getItem(SENA_CONFIG.STORAGE_KEYS.USERS);
    const storedCandidates = localStorage.getItem(SENA_CONFIG.STORAGE_KEYS.CANDIDATES);
    const storedVotes = localStorage.getItem(SENA_CONFIG.STORAGE_KEYS.VOTES);
    const storedMode = localStorage.getItem(SENA_CONFIG.STORAGE_KEYS.TIME_MODE);

    this.users = storedUsers ? JSON.parse(storedUsers) : [...INITIAL_USERS];
    this.candidates = storedCandidates ? JSON.parse(storedCandidates) : [...INITIAL_CANDIDATES];
    this.votes = storedVotes ? JSON.parse(storedVotes) : generateInitialVotes();
    this.timeSimulationMode = storedMode || SENA_CONFIG.DEFAULT_SIMULATION_MODE;

    this.saveState();
  }

  saveState() {
    localStorage.setItem(SENA_CONFIG.STORAGE_KEYS.USERS, JSON.stringify(this.users));
    localStorage.setItem(SENA_CONFIG.STORAGE_KEYS.CANDIDATES, JSON.stringify(this.candidates));
    localStorage.setItem(SENA_CONFIG.STORAGE_KEYS.VOTES, JSON.stringify(this.votes));
    localStorage.setItem(SENA_CONFIG.STORAGE_KEYS.TIME_MODE, this.timeSimulationMode);
  }

  resetToSeed() {
    this.users = [...INITIAL_USERS];
    this.candidates = [...INITIAL_CANDIDATES];
    this.votes = generateInitialVotes();
    this.timeSimulationMode = 'VOTING';
    this.saveState();
  }

  getUser(tipoDoc, numDoc) {
    const cleanNum = String(numDoc).trim();
    const cleanTipo = String(tipoDoc).trim().toUpperCase();
    return this.users.find(
      (u) => u.tipo_documento === cleanTipo && String(u.numero_documento).trim() === cleanNum
    ) || null;
  }

  addVoter(voter) {
    const existing = this.getUser(voter.tipo_documento, voter.numero_documento);
    if (existing) return false;

    const newVoter = {
      id: `usr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      tipo_documento: voter.tipo_documento || 'CC',
      numero_documento: String(voter.numero_documento).trim(),
      nombre_completo: voter.nombre_completo,
      ficha: voter.ficha || 'GENERAL',
      rol: voter.rol || 'votante',
      voto_ejercido: false,
      created_at: new Date().toISOString(),
    };

    this.users.unshift(newVoter);
    this.saveState();
    return newVoter;
  }

  addCandidate(cand) {
    const maxNum = this.candidates.reduce((max, c) => Math.max(max, c.numero_tarjeta || 0), 0);
    const newCand = {
      id: `cand-${Date.now()}`,
      numero_tarjeta: cand.numero_tarjeta || maxNum + 1,
      nombre_completo: cand.nombre_completo,
      programa_formacion: cand.programa_formacion,
      propuesta_resumen: cand.propuesta_resumen || '',
      foto_url: cand.foto_url || '',
      is_blanco: Boolean(cand.is_blanco),
    };

    // Insert before Voto en Blanco if present
    const blancoIndex = this.candidates.findIndex((c) => c.is_blanco);
    if (blancoIndex !== -1 && !newCand.is_blanco) {
      this.candidates.splice(blancoIndex, 0, newCand);
    } else {
      this.candidates.push(newCand);
    }

    this.saveState();
    return newCand;
  }

  recordLocalVote(userId, candidateId) {
    const user = this.users.find((u) => u.id === userId);
    if (!user) return { success: false, error: 'Usuario no encontrado.' };
    if (user.voto_ejercido) return { success: false, error: 'El voto para este documento ya fue registrado.' };

    const candidate = this.candidates.find((c) => c.id === candidateId);
    if (!candidate) return { success: false, error: 'Candidato inválido.' };

    const fechaVoto = new Date().toLocaleString('es-CO', {
      timeZone: 'America/Bogota',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    user.voto_ejercido = true;
    user.fecha_voto = fechaVoto;
    user.candidato_votado_nombre = candidate.nombre_completo;

    const voteRecord = {
      id: `vote-${Date.now()}`,
      candidato_id: candidate.id,
      candidato_nombre: candidate.nombre_completo,
      created_at: new Date().toISOString(),
    };

    this.votes.push(voteRecord);
    this.saveState();

    return { success: true, user, candidate };
  }

  getTimeConfig() {
    const now = new Date();
    if (this.timeSimulationMode === 'VOTING') {
      return {
        server_time: new Date('2024-10-24T10:45:00-05:00').toISOString(),
        formatted_time: '10:45 AM (UTC-5)',
        is_simulated: true,
        simulated_hour: 10,
        is_voting_window: true,
        results_released: false,
      };
    } else if (this.timeSimulationMode === 'POST_VOTING') {
      return {
        server_time: new Date('2024-10-24T16:01:00-05:00').toISOString(),
        formatted_time: '04:01 PM (UTC-5)',
        is_simulated: true,
        simulated_hour: 16,
        is_voting_window: false,
        results_released: true,
      };
    } else {
      // REAL mode UTC-5
      const colombiaOffsetHours = -5;
      const utcHours = now.getUTCHours();
      let colombiaHour = (utcHours + colombiaOffsetHours + 24) % 24;
      const isVotingWindow = colombiaHour >= 8 && colombiaHour < 16;
      const resultsReleased = colombiaHour >= 16 || colombiaHour < 8;

      const hours12 = colombiaHour % 12 || 12;
      const ampm = colombiaHour >= 12 ? 'PM' : 'AM';
      const mins = now.getUTCMinutes().toString().padStart(2, '0');

      return {
        server_time: now.toISOString(),
        formatted_time: `${hours12}:${mins} ${ampm} (UTC-5)`,
        is_simulated: false,
        simulated_hour: colombiaHour,
        is_voting_window: isVotingWindow,
        results_released: resultsReleased,
      };
    }
  }

  getMetrics() {
    const totalPadron = this.users.filter((u) => u.rol === 'votante').length || 3524;
    const votosEmitidos = this.votes.length || 2766;
    const porcentaje = Number(((votosEmitidos / totalPadron) * 100).toFixed(1));

    return {
      total_padron: totalPadron,
      votos_emitidos: votosEmitidos,
      porcentaje_participacion: porcentaje,
      incremento_ultima_hora: 4.2,
      hourly_data: [
        { hour_label: '10:00 AM', sede_a_percentage: 22, sede_b_percentage: 18 },
        { hour_label: '12:00 PM', sede_a_percentage: 48, sede_b_percentage: 42 },
        { hour_label: '02:00 PM', sede_a_percentage: 68, sede_b_percentage: 64 },
        { hour_label: '04:00 PM', sede_a_percentage: 78.5, sede_b_percentage: 76.2 },
      ],
    };
  }

  getElectionResults() {
    const totalVotos = this.votes.length;
    const counts = {};

    this.candidates.forEach((c) => {
      counts[c.id] = { candidate: c, votos: 0 };
    });

    this.votes.forEach((v) => {
      if (counts[v.candidato_id]) {
        counts[v.candidato_id].votos++;
      }
    });

    const colors = ['#6fdf43', '#66d6e7', '#ff6b00', '#ffd700', '#c084fc', '#f472b6'];
    const breakdown = Object.values(counts).map((item, idx) => {
      const pct = totalVotos > 0 ? Number(((item.votos / totalVotos) * 100).toFixed(1)) : 0;
      return {
        candidato_id: item.candidate.id,
        nombre_completo: item.candidate.nombre_completo,
        numero_tarjeta: item.candidate.numero_tarjeta,
        votos: item.votos,
        porcentaje: pct,
        color: colors[idx % colors.length],
      };
    });

    breakdown.sort((a, b) => b.votos - a.votos);

    const winnerItem = breakdown.find((b) => !b.nombre_completo.includes('Blanco')) || breakdown[0];
    const winnerCandidate = this.candidates.find((c) => c.id === winnerItem?.candidato_id) || this.candidates[1];

    const totalPadron = this.users.filter((u) => u.rol === 'votante').length || 3524;
    const participacion = totalPadron > 0 ? Number(((totalVotos / totalPadron) * 100).toFixed(1)) : 78.5;

    return {
      total_votos: totalVotos,
      participacion_porcentaje: participacion,
      candidato_electo: {
        ...winnerCandidate,
        votos: winnerItem?.votos || 1245,
        porcentaje: winnerItem?.porcentaje || 45.0,
      },
      breakdown,
      hora_consolidacion: '04:01 PM (UTC-5)',
    };
  }
}

// Exportar instancia global
window.INITIAL_CANDIDATES = INITIAL_CANDIDATES;
window.INITIAL_USERS = INITIAL_USERS;
window.dataManager = new DataManager();
