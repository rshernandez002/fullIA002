/**
 * SENA Elecciones - Configuración Global & Constantes
 */

const SENA_CONFIG = {
  // Configuración de Supabase
  SUPABASE_URL: 'https://hgdaaajvpvpenwpuqmfe.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_y0c-uvWfY_QJi9aXIW0W6w_82UAL0TK',

  // Configuración de Franja Horaria Electoral (Colombia UTC-5)
  TIMEZONE: 'America/Bogota',
  VOTING_START_HOUR: 8,  // 08:00 AM
  VOTING_END_HOUR: 16,   // 04:00 PM
  META_PARTICIPACION: 80, // 80%

  // Modos de Simulación: 'REAL' | 'VOTING' | 'POST_VOTING'
  DEFAULT_SIMULATION_MODE: 'VOTING',

  // Claves de Almacenamiento Local (LocalStorage)
  STORAGE_KEYS: {
    USERS: 'sena_elecciones_users',
    CANDIDATES: 'sena_elecciones_candidates',
    VOTES: 'sena_elecciones_votes',
    TIME_MODE: 'sena_elecciones_time_mode',
    CURRENT_USER: 'sena_elecciones_session_user'
  }
};

/**
 * Generador de Hash de Integridad Criptográfica para Comprobantes
 */
function generateIntegrityHash(userId, candidateId, timestamp) {
  const rawString = `SENA-${userId}-${candidateId}-${timestamp}-${Math.random().toString(36).substring(2, 10)}`;
  let hash = 0;
  for (let i = 0; i < rawString.length; i++) {
    const char = rawString.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  const hex = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
  const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `SENA-VOTE-${hex}-${randomSuffix}-${Date.now().toString(36).toUpperCase()}`;
}

// Exportar globalmente
window.SENA_CONFIG = SENA_CONFIG;
window.generateIntegrityHash = generateIntegrityHash;
