/**
 * SENA Elecciones - Cliente e Integración con Supabase Database & Storage
 */

class SupabaseService {
  constructor() {
    this.client = null;
    this.init();
  }

  init() {
    try {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        this.client = window.supabase.createClient(
          SENA_CONFIG.SUPABASE_URL,
          SENA_CONFIG.SUPABASE_ANON_KEY
        );
        console.log('Cliente Supabase inicializado correctamente.');
      } else {
        console.warn('Librería Supabase JS no detectada globalmente, usando modo local DataManager.');
      }
    } catch (err) {
      console.warn('Error inicializando Supabase:', err);
    }
  }

  isAvailable() {
    return Boolean(this.client && SENA_CONFIG.SUPABASE_URL.includes('supabase.co'));
  }

  async getCandidates() {
    if (this.isAvailable()) {
      try {
        const { data, error } = await this.client
          .from('candidatos')
          .select('*')
          .order('numero_tarjeta', { ascending: true });

        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (err) {
        console.warn('Fallo al obtener candidatos de Supabase, usando DataManager:', err);
      }
    }
    return window.dataManager.candidates;
  }

  async getUserByDocument(tipo_documento, numero_documento) {
    if (this.isAvailable()) {
      try {
        const { data, error } = await this.client
          .from('padron_electoral')
          .select('*')
          .eq('tipo_documento', String(tipo_documento).toUpperCase())
          .eq('numero_documento', String(numero_documento).trim())
          .single();

        if (!error && data) {
          return data;
        }
      } catch (err) {
        console.warn('Usuario no encontrado en Supabase o sin conexión:', err.message);
      }
    }
    return window.dataManager.getUser(tipo_documento, numero_documento);
  }

  async recordVote(userId, candidatoId, candidatoNombre) {
    const fechaVoto = new Date().toLocaleString('es-CO', {
      timeZone: 'America/Bogota',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    if (this.isAvailable()) {
      try {
        // 1. Validar usuario en Supabase
        const { data: user, error: userErr } = await this.client
          .from('padron_electoral')
          .select('*')
          .eq('id', userId)
          .single();

        if (userErr || !user) {
          // Si no está en Supabase, registrar en local
          return window.dataManager.recordLocalVote(userId, candidatoId);
        }

        if (user.voto_ejercido) {
          return { success: false, error: 'El voto para esta identificación ya fue registrado.' };
        }

        // 2. Insertar voto en tabla 'votos'
        const { error: voteErr } = await this.client.from('votos').insert([
          {
            candidato_id: candidatoId,
            candidato_nombre: candidatoNombre,
            created_at: new Date().toISOString(),
          },
        ]);

        if (voteErr) {
          console.error('Error insertando voto en Supabase:', voteErr);
        }

        // 3. Actualizar estado del votante
        const { data: updatedUser } = await this.client
          .from('padron_electoral')
          .update({
            voto_ejercido: true,
            fecha_voto: fechaVoto,
            candidato_votado_nombre: candidatoNombre,
          })
          .eq('id', userId)
          .select()
          .single();

        // Sincronizar en local DataManager
        window.dataManager.recordLocalVote(userId, candidatoId);

        const cand = window.dataManager.candidates.find((c) => c.id === candidatoId) || { nombre_completo: candidatoNombre };
        return {
          success: true,
          user: updatedUser || user,
          candidate: cand,
        };
      } catch (err) {
        console.warn('Error en transacción de voto Supabase, aplicando guardado local:', err);
      }
    }

    return window.dataManager.recordLocalVote(userId, candidatoId);
  }

  async uploadCandidatePhoto(file) {
    if (!file) return '';

    if (this.isAvailable()) {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const cleanName = file.name.replace(/[^a-zA-Z0-9]/g, '_');
      const filePath = `candidatos/${Date.now()}_${cleanName}.${fileExt}`;

      try {
        const { data, error } = await this.client.storage
          .from('candidatos')
          .upload(filePath, file, { cacheControl: '3600', upsert: true });

        if (!error && data) {
          const { data: pubData } = this.client.storage.from('candidatos').getPublicUrl(filePath);
          if (pubData?.publicUrl) return pubData.publicUrl;
        }

        // Intento 2 en bucket fotos
        const { data: data2, error: error2 } = await this.client.storage
          .from('fotos')
          .upload(filePath, file, { cacheControl: '3600', upsert: true });

        if (!error2 && data2) {
          const { data: pubData2 } = this.client.storage.from('fotos').getPublicUrl(filePath);
          if (pubData2?.publicUrl) return pubData2.publicUrl;
        }
      } catch (err) {
        console.warn('Supabase storage upload notice:', err);
      }
    }

    // Fallback alta fidelidad en DataURL Base64
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  async addCandidate(cand) {
    let newCandRecord = null;
    if (this.isAvailable()) {
      try {
        const { data, error } = await this.client
          .from('candidatos')
          .insert([{
            numero_tarjeta: cand.numero_tarjeta,
            nombre_completo: cand.nombre_completo,
            programa_formacion: cand.programa_formacion,
            propuesta_resumen: cand.propuesta_resumen || '',
            foto_url: cand.foto_url || '',
          }])
          .select()
          .single();

        if (!error && data) {
          newCandRecord = data;
        }
      } catch (err) {
        console.warn('Error insertando candidato en Supabase:', err);
      }
    }

    // Sincronizar en memoria / localStorage
    return window.dataManager.addCandidate(newCandRecord || cand);
  }

  async addVoter(voter) {
    if (this.isAvailable()) {
      try {
        const { data, error } = await this.client
          .from('padron_electoral')
          .insert([{
            tipo_documento: voter.tipo_documento,
            numero_documento: String(voter.numero_documento).trim(),
            nombre_completo: voter.nombre_completo,
            ficha: voter.ficha || 'GENERAL',
            rol: voter.rol || 'votante',
            voto_ejercido: false,
          }])
          .select()
          .single();

        if (!error && data) {
          window.dataManager.addVoter(data);
          return data;
        }
      } catch (err) {
        console.warn('Error insertando votante en Supabase:', err);
      }
    }

    return window.dataManager.addVoter(voter);
  }
}

// Exportar servicio global
window.supabaseService = new SupabaseService();
