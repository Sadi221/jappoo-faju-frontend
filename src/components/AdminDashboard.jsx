import React, { useState, useEffect } from 'react';
import { Heart, LogOut, User, Users, CheckCircle, XCircle, AlertTriangle, TrendingUp, Clock, Ban, Building2, CalendarClock, Eye, EyeOff, Lock, Send, Paperclip } from 'lucide-react';
import { medicalRequestsAPI, authAPI, hospitalsAPI, donationsAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useInactivityLogout } from '../hooks/useInactivityLogout';

const CARE_TYPE_LABELS = {
  MEDICAMENTS: 'Médicaments', EXAMENS: 'Examens médicaux', IMAGERIE: 'Imagerie',
  CHIRURGIE: 'Chirurgie', CONSOMMABLES: 'Consommables', AUTRE: 'Autre',
};

const FCFA_TO_EUR_RATE = 655.957; // taux fixe CFA — Wave est natif en FCFA, on réaffiche dans sa devise

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [allRequests, setAllRequests] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [showConfirm, setShowConfirm] = useState(null); // { id, action }
  const [showExtend, setShowExtend] = useState(null);
  const [extendDate, setExtendDate] = useState('');
  const [activeTab, setActiveTab] = useState('PENDING_VALIDATION');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: '', next: '', confirm: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [openDonors, setOpenDonors] = useState(null);
  const [donorsMap, setDonorsMap] = useState({});
  const [donorsLoading, setDonorsLoading] = useState(false);
  const [waveAddFor, setWaveAddFor] = useState(null);
  const [proofUploading, setProofUploading] = useState(null);
  const [waveAddName, setWaveAddName] = useState('');
  const [waveAddAmount, setWaveAddAmount] = useState('');
  const [waveAddEmail, setWaveAddEmail] = useState('');
  const [waveAddSubmitting, setWaveAddSubmitting] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await authAPI.getCurrentUser();
        setUser(userData);
        if (userData.role !== 'ADMIN') navigate('/');
      } catch {
        navigate('/auth');
      }
    };
    fetchUser();
  }, [navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [requestsData, hospitalsData, agentsData] = await Promise.all([
          medicalRequestsAPI.getAll({ status: 'ALL', limit: 100 }),
          hospitalsAPI.getAll(),
          authAPI.getUsers({ role: 'HOSPITAL_AGENT' }),
        ]);
        setAllRequests(requestsData);
        setHospitals(hospitalsData);
        setAgents(agentsData.users || []);
      } catch (err) {
        console.error('Erreur chargement:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  const reload = async () => {
    const data = await medicalRequestsAPI.getAll({ status: 'ALL', limit: 100 });
    setAllRequests(data);
  };

  const handleValidate = async (requestId) => {
    setActionLoading(requestId);
    try {
      await medicalRequestsAPI.validate(requestId);
      await reload();
      setShowConfirm(null);
    } catch (err) {
      alert(err.response?.data?.detail || 'Erreur lors de la validation');
    } finally {
      setActionLoading(null);
    }
  };

  const handlePublish = async (requestId) => {
    setActionLoading(requestId);
    try {
      await medicalRequestsAPI.publish(requestId);
      await reload();
      setShowConfirm(null);
    } catch (err) {
      alert(err.response?.data?.detail || 'Erreur lors de la publication');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (requestId) => {
    setActionLoading(requestId);
    try {
      await medicalRequestsAPI.reject(requestId);
      await reload();
      setShowConfirm(null);
    } catch (err) {
      alert(err.response?.data?.detail || 'Erreur lors du rejet');
    } finally {
      setActionLoading(null);
    }
  };

  const handleVerifyHospital = async (hospitalId) => {
    setActionLoading(hospitalId + '_verify');
    try {
      await hospitalsAPI.verify(hospitalId);
      setHospitals(prev => prev.map(h => h.id === hospitalId ? { ...h, is_verified: true, is_rejected: false } : h));
    } catch {
      alert('Erreur lors de la vérification');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectHospital = async (hospitalId) => {
    setActionLoading(hospitalId + '_reject');
    try {
      await hospitalsAPI.reject(hospitalId);
      setHospitals(prev => prev.map(h => h.id === hospitalId ? { ...h, is_rejected: true, is_verified: false } : h));
    } catch {
      alert('Erreur lors du rejet');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExtend = async () => {
    if (!extendDate || !showExtend) return;
    setActionLoading(showExtend.id);
    try {
      const updated = await medicalRequestsAPI.extend(showExtend.id, new Date(extendDate).toISOString());
      setAllRequests(prev => prev.map(r => r.id === showExtend.id ? { ...r, expiry_date: updated.expiry_date } : r));
      setShowExtend(null);
      setExtendDate('');
    } catch (err) {
      alert(err.response?.data?.detail || 'Erreur lors de la prolongation');
    } finally {
      setActionLoading(null);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (passwordData.next !== passwordData.confirm) { setPasswordError('Les nouveaux mots de passe ne correspondent pas'); return; }
    if (passwordData.next.length < 8) { setPasswordError('Minimum 8 caractères'); return; }
    setPasswordLoading(true);
    try {
      await authAPI.changePassword(passwordData.current, passwordData.next);
      setPasswordSuccess('Mot de passe modifié avec succès !');
      setTimeout(() => { setShowPasswordModal(false); setPasswordData({ current: '', next: '', confirm: '' }); setPasswordSuccess(''); }, 2000);
    } catch (err) {
      setPasswordError(err.response?.data?.detail || 'Erreur lors du changement');
    } finally {
      setPasswordLoading(false);
    }
  };

  // ── Stats avec les bons statuts ───────────────────────────────────────────
  const stats = {
    pendingValidation: allRequests.filter(r => r.status === 'PENDING_VALIDATION').length,
    validated:         allRequests.filter(r => r.status === 'VALIDATED').length,
    active:            allRequests.filter(r => r.status === 'ACTIVE').length,
    rejected:          allRequests.filter(r => r.status === 'REJECTED').length,
    completed:         allRequests.filter(r => r.status === 'COMPLETED').length,
  };

  // La clé de l'onglet = valeur exacte du statut → filteredRequests marche sans adaptation
  const filteredRequests = ['HOSPITALS', 'AGENTS'].includes(activeTab)
    ? []
    : activeTab === 'ALL'
      ? allRequests
      : allRequests.filter(r => r.status === activeTab);

  const handleLogout = () => { authAPI.logout(); navigate('/'); };

  // Déconnexion auto après 30 min d'inactivité (sécurité : argent + données patients)
  useInactivityLogout(30, handleLogout);

  const toggleDonors = async (requestId) => {
    if (openDonors === requestId) { setOpenDonors(null); return; }
    setOpenDonors(requestId);
    if (!donorsMap[requestId]) {
      setDonorsLoading(true);
      try {
        const list = await donationsAPI.getByRequest(requestId);
        setDonorsMap(prev => ({ ...prev, [requestId]: Array.isArray(list) ? list : [] }));
      } catch (e) {
        setDonorsMap(prev => ({ ...prev, [requestId]: [] }));
      } finally {
        setDonorsLoading(false);
      }
    }
  };

  const refreshDonors = async (requestId) => {
    try {
      const list = await donationsAPI.getByRequest(requestId);
      setDonorsMap(prev => ({ ...prev, [requestId]: Array.isArray(list) ? list : [] }));
    } catch (e) { /* ignore */ }
  };

  const handleConfirmWave = async (donationId, requestId) => {
    try {
      await donationsAPI.confirmWave(donationId);
      await refreshDonors(requestId);
    } catch (e) {
      alert('Erreur lors de la confirmation du don Wave.');
    }
  };

  const handleRejectWave = async (donationId, requestId) => {
    if (!window.confirm('Rejeter cette déclaration Wave ? (le don ne sera pas comptabilisé)')) return;
    try {
      await donationsAPI.rejectWave(donationId);
      await refreshDonors(requestId);
    } catch (e) {
      alert('Erreur lors du rejet.');
    }
  };

  const handleToggleHidden = async (request) => {
    const hidden = !request.is_hidden;
    const question = hidden
      ? 'Masquer ce cas du site public ? Les chiffres de la page d\'accueil ne changent pas.'
      : 'Réafficher ce cas sur le site ? À faire seulement si le patient a donné son accord écrit.';
    if (!window.confirm(question)) return;
    try {
      const updated = await medicalRequestsAPI.setHidden(request.id, hidden);
      setAllRequests(prev => prev.map(r => (r.id === request.id ? { ...r, is_hidden: updated.is_hidden } : r)));
    } catch (err) {
      alert(err.response?.data?.detail || 'Erreur lors du changement de visibilité.');
    }
  };

  const handleProofUpload = async (request, file) => {
    if (!file) return;
    if (request.proof_document_url && !window.confirm('Remplacer le justificatif ? L\'ancien fichier sera supprimé définitivement.')) return;
    setProofUploading(request.id);
    try {
      const { proof_document_url } = await medicalRequestsAPI.uploadProof(request.id, file);
      setAllRequests(prev => prev.map(r => (r.id === request.id ? { ...r, proof_document_url } : r)));
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de l'envoi du document.");
    } finally {
      setProofUploading(null);
    }
  };

  const handleAddWaveManual = async (requestId) => {
    const amount = parseInt(waveAddAmount, 10);
    if (!waveAddName.trim() || !amount || amount <= 0) { alert('Nom et montant (FCFA) requis.'); return; }
    setWaveAddSubmitting(true);
    try {
      await donationsAPI.manualWave({
        request_id: requestId,
        donor_name: waveAddName.trim(),
        donor_email: waveAddEmail.trim() || null,
        amount_fcfa: amount,
      });
      setWaveAddFor(null); setWaveAddName(''); setWaveAddAmount(''); setWaveAddEmail('');
      await refreshDonors(requestId);
      await reload();
    } catch (e) {
      alert('Erreur lors de l\'ajout du don Wave.');
    } finally {
      setWaveAddSubmitting(false);
    }
  };

  const tabs = [
    { key: 'PENDING_VALIDATION', label: 'À valider',   count: stats.pendingValidation, color: 'yellow' },
    { key: 'VALIDATED',          label: 'À publier',    count: stats.validated,         color: 'purple' },
    { key: 'ACTIVE',             label: 'Actives',      count: stats.active,            color: 'green'  },
    { key: 'COMPLETED',          label: 'Complétées',   count: stats.completed,         color: 'blue'   },
    { key: 'REJECTED',           label: 'Archives',     count: stats.rejected,          color: 'red'    },
    { key: 'HOSPITALS',          label: 'Hôpitaux',     count: hospitals.length,        color: 'indigo' },
    { key: 'AGENTS',             label: 'Agents',       count: agents.length,           color: 'slate'  },
  ];

  const STATUS_BADGE = {
    PENDING_VALIDATION: 'bg-yellow-100 text-yellow-700',
    VALIDATED:          'bg-purple-100 text-purple-700',
    ACTIVE:             'bg-green-100 text-green-700',
    COMPLETED:          'bg-blue-100 text-blue-700',
    REJECTED:           'bg-red-100 text-red-700',
    EXPIRED:            'bg-slate-100 text-slate-500',
  };
  const STATUS_LABEL = {
    PENDING_VALIDATION: 'En attente de validation',
    VALIDATED:          'Validée — à publier',
    ACTIVE:             'Active',
    COMPLETED:          'Complétée',
    REJECTED:           'Rejetée',
    EXPIRED:            'Expirée',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-white border-b border-purple-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-500 rounded-xl flex items-center justify-center">
              <Heart className="text-white" size={20} fill="white" />
            </div>
            <div>
              <h1 className="text-xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">JAPPOO FAJU</h1>
              <p className="text-xs text-slate-500">Dashboard Admin</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3 bg-purple-50 px-4 py-2 rounded-xl">
              <User size={20} className="text-purple-600" />
              <span className="font-semibold text-purple-700">{user?.full_name || 'Admin'}</span>
            </div>
            <button onClick={handleLogout} className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all" title="Déconnexion">
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="mb-8">
          <h2 className="text-3xl font-black text-slate-800 mb-6">Tableau de bord</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-lg border-l-4 border-yellow-500">
              <div className="flex items-center justify-between mb-1">
                <Clock className="text-yellow-600" size={28} />
                <span className="text-3xl font-black text-yellow-600">{stats.pendingValidation}</span>
              </div>
              <p className="text-slate-600 font-semibold text-sm">À valider</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-lg border-l-4 border-purple-500">
              <div className="flex items-center justify-between mb-1">
                <Send className="text-purple-600" size={28} />
                <span className="text-3xl font-black text-purple-600">{stats.validated}</span>
              </div>
              <p className="text-slate-600 font-semibold text-sm">À publier</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-lg border-l-4 border-green-500">
              <div className="flex items-center justify-between mb-1">
                <TrendingUp className="text-green-600" size={28} />
                <span className="text-3xl font-black text-green-600">{stats.active}</span>
              </div>
              <p className="text-slate-600 font-semibold text-sm">Actives</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-lg border-l-4 border-red-500">
              <div className="flex items-center justify-between mb-1">
                <Ban className="text-red-600" size={28} />
                <span className="text-3xl font-black text-red-600">{stats.rejected}</span>
              </div>
              <p className="text-slate-600 font-semibold text-sm">Rejetées</p>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-lg border-l-4 border-blue-500">
              <div className="flex items-center justify-between mb-1">
                <CheckCircle className="text-blue-600" size={28} />
                <span className="text-3xl font-black text-blue-600">{stats.completed}</span>
              </div>
              <p className="text-slate-600 font-semibold text-sm">Complétées</p>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(({ key, label, count, color }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`px-4 py-2 rounded-xl font-semibold text-sm transition-all flex items-center gap-2 ${
                activeTab === key ? 'bg-purple-600 text-white shadow-lg' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
              }`}>
              {label}
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                activeTab === key ? 'bg-white/20 text-white' : `bg-${color}-100 text-${color}-700`
              }`}>{count}</span>
            </button>
          ))}
        </div>

        {/* Contenu onglets demandes */}
        {!['HOSPITALS', 'AGENTS'].includes(activeTab) && (
          <div>
            <h2 className="text-2xl font-black text-slate-800 mb-6">
              {tabs.find(t => t.key === activeTab)?.label} ({filteredRequests.length})
            </h2>

            {loading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2].map(i => (
                  <div key={i} className="bg-white rounded-2xl p-6 shadow-lg animate-pulse">
                    <div className="h-4 bg-slate-200 rounded mb-4"></div>
                    <div className="h-6 bg-slate-200 rounded mb-2"></div>
                    <div className="h-3 bg-slate-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                <CheckCircle className="mx-auto mb-4 text-green-400" size={64} />
                <p className="text-slate-600 text-lg">Aucune demande ici</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredRequests.map((request) => {
                  const goal = parseFloat(request.amount_requested || request.amount_needed || 0);
                  const raised = parseFloat(request.amount_raised || 0);
                  const pct = goal > 0 ? Math.min((raised / goal) * 100, 100) : 0;
                  const careLabel = CARE_TYPE_LABELS[request.care_type] || request.care_type || request.medical_need || '—';

                  return (
                    <div key={request.id} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all border border-slate-100">
                      <div className="p-6 space-y-4">
                        {/* Header */}
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-slate-800 mb-1">{careLabel}</h3>
                            <p className="text-sm text-slate-500">{request.patient_pseudonym}</p>
                            {request.hospital_name && <p className="text-xs text-slate-400 mt-0.5">{request.hospital_name}</p>}
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ml-2 ${STATUS_BADGE[request.status] || 'bg-slate-100 text-slate-600'}`}>
                            {STATUS_LABEL[request.status] || request.status}
                          </span>
                        </div>

                        {/* Résumé */}
                        {(request.case_summary || request.description) && (
                          <p className="text-sm text-slate-600 line-clamp-2">{request.case_summary || request.description}</p>
                        )}

                        {/* Urgence + contexte */}
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1.5">
                            <AlertTriangle size={15} className={request.urgency_level === 'CRITIQUE' ? 'text-red-500' : 'text-orange-400'} />
                            <span className="text-slate-600">{request.urgency_level === 'CRITIQUE' ? 'Urgence critique' : request.urgency_level === 'RELATIVE' ? 'Urgence relative' : request.urgency_level || '—'}</span>
                          </div>
                          <span className="text-slate-300">|</span>
                          <span className="text-slate-500">{new Date(request.created_at).toLocaleDateString('fr-FR')}</span>
                        </div>

                        {/* Montant */}
                        <div className="bg-slate-50 rounded-xl p-3">
                          <div className="flex justify-between items-baseline mb-2">
                            <p className="text-xs text-slate-500">Montant demandé</p>
                            <p className="text-xl font-black text-purple-600">{goal.toLocaleString('fr-FR')} FCFA</p>
                          </div>
                          {request.status === 'ACTIVE' && (
                            <>
                              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full" style={{ width: `${pct}%` }}></div>
                              </div>
                              <p className="text-xs text-slate-400 mt-1">{raised.toLocaleString('fr-FR')} FCFA collectés ({Math.round(pct)}%)</p>
                            </>
                          )}
                        </div>

                        {/* Donateurs (campagnes actives ou terminées) */}
                        {['ACTIVE', 'COMPLETED'].includes(request.status) && (
                          <div>
                            <button
                              onClick={() => toggleDonors(request.id)}
                              className="flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-800 font-semibold"
                            >
                              <Users size={15} />
                              {openDonors === request.id ? 'Masquer les donateurs' : 'Voir les donateurs'}
                            </button>
                            {openDonors === request.id && (
                              <>
                              <div className="mt-2 bg-slate-50 rounded-xl p-3 space-y-1.5 max-h-60 overflow-auto">
                                {donorsLoading && !donorsMap[request.id] ? (
                                  <p className="text-xs text-slate-400">Chargement…</p>
                                ) : (donorsMap[request.id] || []).length === 0 ? (
                                  <p className="text-xs text-slate-400">Aucun don pour l'instant.</p>
                                ) : (
                                  (donorsMap[request.id] || []).map((d) => (
                                    <div key={d.id} className="border-b border-slate-100 last:border-0 pb-1.5 last:pb-0">
                                      <div className="flex items-center justify-between text-sm">
                                        <div className="min-w-0">
                                          <p className="font-medium text-slate-700 truncate">
                                            {d.donor_name}
                                            {d.source === 'WAVE' && (
                                              <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded-full font-bold ${d.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : d.status === 'CANCELLED' ? 'bg-slate-100 text-slate-400' : 'bg-blue-100 text-blue-700'}`}>
                                                Wave{d.status === 'PENDING' ? ' · à confirmer' : d.status === 'CANCELLED' ? ' · rejeté' : ''}
                                              </span>
                                            )}
                                          </p>
                                          {d.donor_email && <p className="text-xs text-slate-400 truncate">{d.donor_email}</p>}
                                        </div>
                                        <div className="text-right whitespace-nowrap ml-2">
                                          <p className={`font-bold ${d.status === 'CANCELLED' ? 'text-slate-300 line-through' : 'text-purple-600'}`}>
                                            {d.source === 'WAVE'
                                              ? `${(d.amount_fcfa != null ? Number(d.amount_fcfa) : Math.round(Number(d.amount) * FCFA_TO_EUR_RATE)).toLocaleString('fr-FR')} FCFA`
                                              : `${Number(d.amount).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €`}
                                          </p>
                                          <p className="text-xs text-slate-400">{new Date(d.created_at).toLocaleDateString('fr-FR')}</p>
                                        </div>
                                      </div>
                                      {d.source === 'WAVE' && d.status === 'PENDING' && (
                                        <div className="flex gap-2 mt-1.5">
                                          <button onClick={() => handleConfirmWave(d.id, request.id)} className="flex-1 py-1 text-xs font-bold bg-green-600 text-white rounded-lg hover:bg-green-700">Confirmer</button>
                                          <button onClick={() => handleRejectWave(d.id, request.id)} className="flex-1 py-1 text-xs font-bold bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50">Rejeter</button>
                                        </div>
                                      )}
                                    </div>
                                  ))
                                )}
                              </div>
                              {/* Réconciliation : enregistrer un don Wave reçu mais jamais déclaré */}
                              {waveAddFor === request.id ? (
                                <div className="mt-2 bg-blue-50 border border-blue-100 rounded-xl p-3 space-y-2">
                                  <p className="text-xs font-semibold text-slate-600">Enregistrer un don Wave reçu (depuis l'historique Wave Business)</p>
                                  <input value={waveAddName} onChange={e => setWaveAddName(e.target.value)} placeholder="Nom du donateur" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-400 focus:outline-none" />
                                  <div>
                                    <input value={waveAddAmount} onChange={e => setWaveAddAmount(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric" placeholder="Montant en FCFA" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-400 focus:outline-none" />
                                    {waveAddAmount && <p className="text-xs text-slate-400 mt-1">≈ {(parseInt(waveAddAmount, 10) / FCFA_TO_EUR_RATE).toFixed(2)} €</p>}
                                  </div>
                                  <input value={waveAddEmail} onChange={e => setWaveAddEmail(e.target.value)} type="email" placeholder="Email (optionnel — pour le remerciement)" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-400 focus:outline-none" />
                                  <div className="flex gap-2">
                                    <button onClick={() => handleAddWaveManual(request.id)} disabled={waveAddSubmitting} className="flex-1 py-1.5 text-xs font-bold bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">{waveAddSubmitting ? 'Enregistrement…' : 'Enregistrer le don'}</button>
                                    <button onClick={() => setWaveAddFor(null)} className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700">Annuler</button>
                                  </div>
                                </div>
                              ) : (
                                <button onClick={() => { setWaveAddFor(request.id); setWaveAddName(''); setWaveAddAmount(''); setWaveAddEmail(''); }} className="mt-2 w-full py-1.5 text-xs font-bold text-blue-600 border border-dashed border-blue-300 rounded-lg hover:bg-blue-50">+ Ajouter un don Wave reçu</button>
                              )}
                              </>
                            )}
                          </div>
                        )}

                        {/* Visibilité sur le site public */}
                        {['ACTIVE', 'COMPLETED', 'EXPIRED'].includes(request.status) && (
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-semibold ${request.is_hidden ? 'text-orange-600' : 'text-green-600'}`}>
                              {request.is_hidden ? 'Masqué du site public' : 'Visible sur le site public'}
                            </span>
                            <button type="button" onClick={() => handleToggleHidden(request)}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200">
                              {request.is_hidden ? <><Eye size={13} /> Réafficher</> : <><EyeOff size={13} /> Masquer</>}
                            </button>
                          </div>
                        )}

                        {/* Justificatif médical (téléchargement protégé) */}
                        <div className="flex items-center justify-between gap-2">
                          {request.proof_document_url ? (
                            <button type="button"
                              onClick={() => medicalRequestsAPI.downloadProof(request.proof_document_url, request.patient_pseudonym).catch(err => alert(err.message))}
                              className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline">
                              <Paperclip size={14} /> Télécharger le justificatif
                            </button>
                          ) : (
                            <p className="text-xs text-slate-400">Aucun justificatif joint</p>
                          )}
                          <label className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${proofUploading === request.id ? 'bg-slate-100 text-slate-400 cursor-wait' : 'bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer'}`}>
                            {proofUploading === request.id ? 'Envoi…' : request.proof_document_url ? 'Remplacer' : 'Joindre'}
                            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="hidden"
                              disabled={proofUploading === request.id}
                              onChange={e => { const f = e.target.files[0]; e.target.value = ''; handleProofUpload(request, f); }} />
                          </label>
                        </div>

                        {/* Validation CSS/RM pour PENDING_VALIDATION */}
                        {request.status === 'PENDING_VALIDATION' && (
                          <div className="flex gap-4 text-xs">
                            <span className={`flex items-center gap-1 font-semibold ${request.css_validator_id ? 'text-green-600' : 'text-slate-400'}`}>
                              {request.css_validator_id ? '✓' : '○'} CSS
                            </span>
                            <span className={`flex items-center gap-1 font-semibold ${request.rm_validator_id ? 'text-green-600' : 'text-slate-400'}`}>
                              {request.rm_validator_id ? '✓' : '○'} RM
                            </span>
                          </div>
                        )}

                        {/* Date limite + prolonger */}
                        {['ACTIVE', 'PENDING_VALIDATION'].includes(request.status) && (
                          <div className="flex items-center justify-between text-sm bg-slate-50 rounded-xl px-4 py-2">
                            <span className="text-slate-500">
                              {request.expiry_date
                                ? `Expire le ${new Date(request.expiry_date).toLocaleDateString('fr-FR')}`
                                : 'Pas de date limite'}
                            </span>
                            <button onClick={() => { setShowExtend({ id: request.id, patient_pseudonym: request.patient_pseudonym }); setExtendDate(''); }}
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold">
                              <CalendarClock size={15} />
                              Prolonger
                            </button>
                          </div>
                        )}

                        {/* Actions — À VALIDER */}
                        {request.status === 'PENDING_VALIDATION' && (
                          <div className="flex gap-3 pt-2">
                            <button onClick={() => setShowConfirm({ id: request.id, action: 'reject' })}
                              disabled={actionLoading === request.id}
                              className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-100 text-red-700 font-semibold rounded-xl hover:bg-red-200 transition-all disabled:opacity-50">
                              <XCircle size={18} /> Rejeter
                            </button>
                            <button onClick={() => setShowConfirm({ id: request.id, action: 'validate' })}
                              disabled={actionLoading === request.id}
                              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                              <CheckCircle size={18} /> Valider CSS+RM
                            </button>
                          </div>
                        )}

                        {/* Actions — À PUBLIER */}
                        {request.status === 'VALIDATED' && (
                          <div className="flex gap-3 pt-2">
                            <button onClick={() => setShowConfirm({ id: request.id, action: 'reject' })}
                              disabled={actionLoading === request.id}
                              className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-100 text-red-700 font-semibold rounded-xl hover:bg-red-200 transition-all disabled:opacity-50">
                              <XCircle size={18} /> Rejeter
                            </button>
                            <button onClick={() => setShowConfirm({ id: request.id, action: 'publish' })}
                              disabled={actionLoading === request.id}
                              className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-600 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all disabled:opacity-50">
                              <Send size={18} /> Publier
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Onglet Hôpitaux */}
        {activeTab === 'HOSPITALS' && (
          <div>
            <h2 className="text-2xl font-black text-slate-800 mb-6">Hôpitaux enregistrés ({hospitals.length})</h2>
            {hospitals.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                <Building2 className="mx-auto mb-4 text-slate-400" size={64} />
                <p className="text-slate-600">Aucun hôpital enregistré</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {hospitals.map(hospital => (
                  <div key={hospital.id} className="bg-white rounded-2xl p-6 shadow-lg border-2 border-slate-100">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Building2 size={20} className="text-purple-600" />
                          <h3 className="text-lg font-bold text-slate-800">{hospital.name}</h3>
                        </div>
                        <p className="text-sm text-slate-500">{hospital.address}</p>
                        <p className="text-sm text-slate-500">{hospital.phone}</p>
                        <p className="text-xs text-slate-400 mt-1">N° {hospital.registration_number}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                        hospital.is_verified ? 'bg-green-100 text-green-700' :
                        hospital.is_rejected ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {hospital.is_verified ? '✓ Vérifié' : hospital.is_rejected ? '✗ Rejeté' : 'En attente'}
                      </span>
                    </div>
                    {!hospital.is_verified && !hospital.is_rejected && (
                      <div className="flex gap-3">
                        <button onClick={() => handleRejectHospital(hospital.id)} disabled={!!actionLoading}
                          className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-100 text-red-700 font-semibold rounded-xl hover:bg-red-200 transition-all disabled:opacity-50">
                          <XCircle size={18} />
                          {actionLoading === hospital.id + '_reject' ? 'Rejet...' : 'Rejeter'}
                        </button>
                        <button onClick={() => handleVerifyHospital(hospital.id)} disabled={!!actionLoading}
                          className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-600 to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                          <CheckCircle size={18} />
                          {actionLoading === hospital.id + '_verify' ? 'Validation...' : 'Valider'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Onglet Agents */}
        {activeTab === 'AGENTS' && (
          <div>
            <h2 className="text-2xl font-black text-slate-800 mb-6">Agents hospitaliers ({agents.length})</h2>
            {agents.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                <User className="mx-auto mb-4 text-slate-400" size={64} />
                <p className="text-slate-600">Aucun agent enregistré</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {agents.map(agent => (
                  <div key={agent.id} className="bg-white rounded-2xl p-6 shadow-lg border-2 border-slate-100">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <User size={20} className="text-indigo-600" />
                          <h3 className="text-lg font-bold text-slate-800">{agent.full_name}</h3>
                        </div>
                        <p className="text-sm text-slate-500">{agent.email}</p>
                        <p className="text-sm text-slate-500">{agent.phone_number}</p>
                        <p className="text-xs text-slate-400 mt-1">Inscrit le {new Date(agent.created_at).toLocaleDateString('fr-FR')}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                        agent.is_verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {agent.is_verified ? '✓ Vérifié' : 'En attente'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bouton mot de passe */}
      <div className="max-w-4xl mx-auto px-4 pb-8 text-center">
        <button onClick={() => setShowPasswordModal(true)}
          className="text-slate-500 hover:text-blue-600 text-sm font-medium transition-colors flex items-center gap-2 mx-auto">
          <Lock size={16} /> Modifier mon mot de passe
        </button>
      </div>

      {/* Modal prolongation */}
      {showExtend && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-6 text-white">
              <h2 className="text-xl font-bold">Prolonger la date limite</h2>
              <p className="text-blue-100 text-sm mt-1">{showExtend.patient_pseudonym}</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nouvelle date limite</label>
                <input type="date" value={extendDate} onChange={e => setExtendDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none" />
              </div>
              <div className="flex gap-3">
                <button onClick={() => { setShowExtend(null); setExtendDate(''); }}
                  className="flex-1 py-3 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition-all">
                  Annuler
                </button>
                <button onClick={handleExtend} disabled={!extendDate || !!actionLoading}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                  {actionLoading ? 'Enregistrement...' : 'Confirmer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmation action */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className={`p-6 text-white rounded-t-3xl ${
              showConfirm.action === 'publish'  ? 'bg-gradient-to-r from-green-600 to-emerald-500' :
              showConfirm.action === 'validate' ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
              'bg-gradient-to-r from-red-600 to-pink-500'
            }`}>
              <h2 className="text-2xl font-bold">
                {showConfirm.action === 'publish'  ? 'Publier la demande ?' :
                 showConfirm.action === 'validate' ? 'Valider la demande ?' :
                 'Rejeter la demande ?'}
              </h2>
            </div>
            <div className="p-6">
              <p className="text-slate-600 mb-6">
                {showConfirm.action === 'publish'
                  ? 'La demande sera publiée et visible par tous les donateurs sur la plateforme.'
                  : showConfirm.action === 'validate'
                  ? 'La demande recevra les validations CSS et RM. Elle passera en statut "À publier" et devra ensuite être publiée manuellement.'
                  : 'La demande sera définitivement rejetée.'}
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowConfirm(null)}
                  className="flex-1 py-3 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition-all">
                  Annuler
                </button>
                <button
                  onClick={() =>
                    showConfirm.action === 'publish'  ? handlePublish(showConfirm.id)  :
                    showConfirm.action === 'validate' ? handleValidate(showConfirm.id) :
                    handleReject(showConfirm.id)
                  }
                  disabled={!!actionLoading}
                  className={`flex-1 py-3 text-white font-semibold rounded-xl transition-all disabled:opacity-50 ${
                    showConfirm.action === 'publish'  ? 'bg-gradient-to-r from-green-600 to-emerald-500 hover:shadow-lg' :
                    showConfirm.action === 'validate' ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:shadow-lg' :
                    'bg-gradient-to-r from-red-600 to-pink-500 hover:shadow-lg'
                  }`}>
                  {actionLoading ? 'Traitement...' : 'Confirmer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal mot de passe */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
            <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
              <Lock size={20} className="text-blue-600" /> Modifier mon mot de passe
            </h2>
            {passwordError && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">{passwordError}</div>}
            {passwordSuccess && <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">{passwordSuccess}</div>}
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Mot de passe actuel</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type={showCurrent ? 'text' : 'password'} required value={passwordData.current}
                    onChange={e => setPasswordData({ ...passwordData, current: e.target.value })}
                    className="w-full pl-11 pr-12 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nouveau mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type={showNew ? 'text' : 'password'} required minLength={8} value={passwordData.next}
                    onChange={e => setPasswordData({ ...passwordData, next: e.target.value })}
                    className="w-full pl-11 pr-12 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowNew(!showNew)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">Minimum 8 caractères</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Confirmer le nouveau mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input type="password" required value={passwordData.confirm}
                    onChange={e => setPasswordData({ ...passwordData, confirm: e.target.value })}
                    className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="••••••••" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button"
                  onClick={() => { setShowPasswordModal(false); setPasswordError(''); setPasswordData({ current: '', next: '', confirm: '' }); }}
                  className="flex-1 py-3 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition-all">
                  Annuler
                </button>
                <button type="submit" disabled={passwordLoading}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                  {passwordLoading ? 'Modification...' : 'Modifier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
