import axios from 'axios';

// ========== CONFIGURATION API URL ==========
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://jappoo-faju-backend-production-b1f1.up.railway.app';

// Instance axios configurée
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Intercepteur requête — injecte le token JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur réponse — rafraîchit automatiquement l'access token sur 401
let _isRefreshing = false;
let _queue = [];
const _processQueue = (error, token = null) => {
  _queue.forEach(p => error ? p.reject(error) : p.resolve(token));
  _queue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (_isRefreshing) {
        return new Promise((resolve, reject) => _queue.push({ resolve, reject }))
          .then(token => { original.headers.Authorization = `Bearer ${token}`; return api(original); })
          .catch(err => Promise.reject(err));
      }
      original._retry = true;
      _isRefreshing = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        _isRefreshing = false;
        localStorage.removeItem('token');
        window.location.href = '/auth';
        return Promise.reject(error);
      }
      try {
        const resp = await axios.post(`${API_BASE_URL}/api/auth/refresh`, { refresh_token: refreshToken });
        const { access_token, refresh_token } = resp.data;
        localStorage.setItem('token', access_token);
        localStorage.setItem('refresh_token', refresh_token);
        _processQueue(null, access_token);
        original.headers.Authorization = `Bearer ${access_token}`;
        return api(original);
      } catch (err) {
        _processQueue(err, null);
        localStorage.removeItem('token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/auth';
        return Promise.reject(err);
      } finally {
        _isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

// ========== AUTHENTIFICATION ==========

export const authAPI = {
  // Inscription
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Connexion
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    if (response.data.refresh_token) {
      localStorage.setItem('refresh_token', response.data.refresh_token);
    }
    // Démarre proprement le minuteur d'inactivité : sans ça, un lastActivity
    // périmé d'une session précédente déconnecte immédiatement après le login.
    localStorage.setItem('lastActivity', Date.now().toString());
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    const response = await api.post('/auth/reset-password', { token, new_password: newPassword });
    return response.data;
  },
  getUsers: async (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const token = localStorage.getItem('token');
  const response = await axios.get(
    `${API_BASE_URL}/admin/users${query ? '?' + query : ''}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
},

  // Récupérer l'utilisateur connecté
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  changePassword: async (currentPassword, newPassword) => {
    const response = await api.patch('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
    return response.data;
  },

  verifyEmail: async (token) => {
    const response = await api.get(`/auth/verify-email?token=${token}`);
    return response.data;
  },

  resendVerification: async (email) => {
    const response = await api.post('/auth/resend-verification', { email });
    return response.data;
  },

  // Déconnexion (révoque le refresh token côté serveur)
  logout: async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (refreshToken) {
      try { await api.post('/auth/logout', { refresh_token: refreshToken }); } catch {}
    }
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('lastActivity');
  },
};

// ========== DEMANDES MÉDICALES ==========

export const medicalRequestsAPI = {
  // Récupérer toutes les demandes (avec filtres optionnels)
  getAll: async (params = {}) => {
    const response = await api.get('/medical-requests/', { params });
    return response.data;
  },

  // Récupérer une demande spécifique
  getById: async (id) => {
    const response = await api.get(`/medical-requests/${id}`);
    return response.data;
  },

  // Créer une demande (HOSPITAL_AGENT seulement)
  create: async (requestData) => {
    const response = await api.post('/medical-requests/', requestData);
    return response.data;
  },

  // Valider une demande CSS+RM (ADMIN bypasse les deux) → VALIDATED
  validate: async (requestId) => {
    const response = await api.patch(`/medical-requests/${requestId}/validate`);
    return response.data;
  },

  // Publier une demande VALIDATED → ACTIVE (visible donateurs)
  publish: async (requestId) => {
    const response = await api.patch(`/medical-requests/${requestId}/publish`);
    return response.data;
  },

  // Masquer ou réafficher un cas sur le site public (ADMIN seulement)
  setHidden: async (requestId, hidden) => {
    const response = await api.patch(`/medical-requests/${requestId}/visibility`, { hidden });
    return response.data;
  },

  // Rejeter une demande (ADMIN seulement)
  reject: async (requestId) => {
    const response = await api.patch(`/medical-requests/${requestId}/reject`);
    return response.data;
  },

  // Uploader un document de preuve sur une demande existante
  uploadProof: async (requestId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/medical-requests/${requestId}/upload-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Télécharger le justificatif. Passe par axios et non par un simple lien : la
  // route exige le jeton de connexion.
  downloadProof: async (proofUrl, pseudonym) => {
    try {
      const response = await api.get(proofUrl, { baseURL: API_BASE_URL, responseType: 'blob' });
      const objectUrl = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = objectUrl;
      // Nom lisible (Justificatif_Dk-2026-001.pdf) au lieu de l'identifiant technique
      const ref = (pseudonym || 'patient').trim().replace(/[^\p{L}\p{N}._-]+/gu, '-');
      link.download = `Justificatif_${ref}.${proofUrl.split('.').pop()}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
    } catch (err) {
      // Le corps d'erreur arrive en Blob : en extraire le message de l'API
      let message = 'Impossible de télécharger le document.';
      try {
        message = JSON.parse(await err.response.data.text()).detail || message;
      } catch { /* réponse non JSON : message par défaut */ }
      throw new Error(message);
    }
  },

  // Alias sémantique utilisé depuis le formulaire de création
  uploadFile: async (requestId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/medical-requests/${requestId}/upload-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Prolonger la date limite (ADMIN seulement)
  extend: async (requestId, newExpiryDate) => {
    // FastAPI n'accepte pas le format avec Z (UTC suffix) — on strip le Z
    const dateStr = newExpiryDate.replace('Z', '');
    const response = await api.patch(`/medical-requests/${requestId}/extend`, {
      new_expiry_date: dateStr
    });
    return response.data;
  },
};

// ========== DONATIONS ==========

export const donationsAPI = {
  // Créer une donation
  create: async (donationData) => {
    const response = await api.post('/donations/', donationData);
    return response.data;
  },

  // Récupérer une donation
  getById: async (id) => {
    const response = await api.get(`/donations/${id}`);
    return response.data;
  },

  // Lister les dons reçus pour une demande médicale
  getByRequest: async (requestId) => {
    const response = await api.get(`/donations/by-request/${requestId}`);
    return response.data;
  },

  // Déclarer un don effectué par Wave (hors plateforme)
  declareWave: async (data) => {
    const response = await api.post('/donations/wave-declaration', data);
    return response.data;
  },

  // Admin : confirmer un don Wave déclaré
  confirmWave: async (id) => {
    const response = await api.post(`/donations/${id}/confirm-wave`);
    return response.data;
  },

  // Admin : rejeter une déclaration Wave
  rejectWave: async (id) => {
    const response = await api.post(`/donations/${id}/reject-wave`);
    return response.data;
  },

  // Admin : enregistrer manuellement un don Wave reçu (réconciliation historique Wave)
  manualWave: async (data) => {
    const response = await api.post('/donations/wave-manual', data);
    return response.data;
  },
};

// ========== PAYMENTS API ==========

export const paymentsAPI = {
  /**
   * Créer une donation (étape 1)
   */
  createDonation: async (donationData) => {
    const response = await api.post('/donations/', donationData);
    return response.data;
  },

  /**
   * Initier un paiement PayDunya (Wave ou Orange Money — choix sur la page PayDunya)
   */
  initiatePayDunyaPayment: async (paymentData) => {
    const response = await api.post('/payments/paydunya/initiate', paymentData);
    return response.data;
  },

  /**
   * Créer une session Stripe Checkout (paiement par carte)
   */
  createStripeCheckout: async (paymentData) => {
    const response = await api.post('/payments/stripe/create-checkout', paymentData);
    return response.data;
  },

  /**
   * Créer un checkout-intent HelloAsso (don en EUR, donateurs européens)
   * Retourne { checkout_intent_id, redirect_url }
   */
  createHelloAssoCheckout: async (medicalRequestId, amountEur, donorEmail) => {
    const response = await api.post('/payments/helloasso/create-checkout', {
      medical_request_id: medicalRequestId,
      amount_eur: amountEur,
      donor_email: donorEmail || undefined,
    });
    return response.data;
  },

  /**
   * Vérifier le statut d'un paiement
   */
  getPaymentStatus: async (paymentId) => {
    const response = await api.get(`/payments/${paymentId}`);
    return response.data;
  },

  /**
   * Obtenir toutes les donations d'un utilisateur
   */
  getMyDonations: async () => {
    const response = await api.get('/donations/');
    return response.data;
  }
};

// ========== HÔPITAUX ==========

export const hospitalsAPI = {
  // Créer le profil hôpital de l'agent connecté
  create: async (hospitalData) => {
    const response = await api.post('/hospitals/', hospitalData);
    return response.data;
  },

  // Récupérer l'hôpital de l'agent connecté
  getMyHospital: async () => {
    const response = await api.get('/hospitals/me');
    return response.data;
  },

  // Récupérer un hôpital par ID
  getById: async (id) => {
    const response = await api.get(`/hospitals/${id}`);
    return response.data;
  },

  // Lister tous les hôpitaux (ADMIN)
  getAll: async () => {
    const response = await api.get('/hospitals/');
    return response.data;
  },

  // Vérifier un hôpital (ADMIN)
  verify: async (id) => {
    const response = await api.patch(`/hospitals/${id}/verify`);
    return response.data;
  },

  // Rejeter un hôpital (ADMIN)
  reject: async (id) => {
    const response = await api.patch(`/hospitals/${id}/reject`);
    return response.data;
  },
};

// ========== STATISTIQUES (pour la landing page) ==========

export const statsAPI = {
  // Bilan public réel pour la page d'accueil (sans montants)
  getPublicStats: async () => {
    const response = await api.get('/stats/public');
    return response.data;
  },

  // Récupérer les stats globales
  getGlobalStats: async () => {
    try {
      // Récupérer toutes les demandes ACTIVE
      const activeRequests = await medicalRequestsAPI.getAll({ status: 'ACTIVE' });
      
      // Calculer les stats
      const totalRequests = activeRequests.length;
      const totalNeeded = activeRequests.reduce((sum, req) => sum + req.amount_needed, 0);
      const totalRaised = activeRequests.reduce((sum, req) => sum + req.amount_raised, 0);
      
      return {
        totalRequests,
        totalNeeded,
        totalRaised,
        percentageRaised: totalNeeded > 0 ? (totalRaised / totalNeeded) * 100 : 0,
      };
    } catch (error) {
      console.error('Error fetching stats:', error);
      return {
        totalRequests: 0,
        totalNeeded: 0,
        totalRaised: 0,
        percentageRaised: 0,
      };
    }
  },
};

export default api;