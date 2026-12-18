import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Heart, ArrowLeft, AlertTriangle, Calendar, Building2, Share2, CheckCircle, Info, Smartphone } from 'lucide-react';
import { medicalRequestsAPI, donationsAPI } from '../services/api';
import DonationModal from './DonationModal';
import { MEDICAL_NEED_LABELS, URGENCY_LABELS, REQUEST_STATUS_LABELS, t } from '../utils/translations';
import { useLang, useTranslation, useCurrencyRates } from '../utils/i18n.jsx';
import { formatConversion } from '../utils/currency';

const WAVE_NUMBER = (import.meta.env.VITE_WAVE_NUMBER || '783767008').toString();
const WAVE_NUMBER_DISPLAY = WAVE_NUMBER.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
const WAVE_PAY_URL = import.meta.env.VITE_WAVE_PAY_URL || 'https://pay.wave.com/m/M_sn_kR4Gqll3seW3/c/sn/?src=p';

const RequestDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [showDonation, setShowDonation] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showHaInfo, setShowHaInfo] = useState(false);
  const [showWave, setShowWave] = useState(false);
  const [waveName, setWaveName] = useState('');
  const [waveAmount, setWaveAmount] = useState('');
  const [waveEmail, setWaveEmail] = useState('');
  const [waveSubmitting, setWaveSubmitting] = useState(false);
  const [waveDone, setWaveDone] = useState(false);
  const [waveErr, setWaveErr] = useState(false);
  const [waveCopied, setWaveCopied] = useState(false);
  const { lang, switchLang } = useLang();
  const { t: tl } = useTranslation(lang);
  const { usdRate } = useCurrencyRates();
  const conv = (fcfa) => formatConversion(fcfa, lang, usdRate);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await medicalRequestsAPI.getById(id);
        setRequest(data);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleShare = () => {
    // Toujours partager l'URL lisible (slug) quand elle existe
    const url = request?.slug
      ? `${window.location.origin}/cas/${request.slug}`
      : window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const submitWave = async (e) => {
    e.preventDefault();
    setWaveErr(false);
    const amount = parseInt(waveAmount, 10);
    if (!waveName.trim() || !amount || amount <= 0) { setWaveErr(true); return; }
    setWaveSubmitting(true);
    try {
      await donationsAPI.declareWave({
        request_id: request.slug || request.id,
        donor_name: waveName.trim(),
        donor_email: waveEmail.trim() || null,
        amount_fcfa: amount,
      });
      setWaveDone(true);
    } catch (err) {
      setWaveErr(true);
    } finally {
      setWaveSubmitting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (notFound) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col items-center justify-center gap-4">
      <p className="text-2xl font-bold text-slate-700">{tl('detail_not_found')}</p>
      <Link to="/" className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
        {tl('detail_back_home')}
      </Link>
    </div>
  );

  const percentage = Math.min((request.amount_raised / request.amount_needed) * 100, 100);
  const daysLeft = request.expiry_date
    ? Math.max(0, Math.ceil((new Date(request.expiry_date) - new Date()) / (1000 * 60 * 60 * 24)))
    : null;
  const canDonate = request.status === 'ACTIVE';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white border-b border-blue-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center">
              <Heart className="text-white" size={18} fill="white" />
            </div>
            <span className="text-lg font-black bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              JAPPOO FAJU
            </span>
          </Link>
          <div className="flex items-center gap-4">
            {/* FR/EN switcher */}
            <div className="flex items-center rounded-xl overflow-hidden border border-blue-200 text-sm font-bold">
              <button
                onClick={() => switchLang('fr')}
                className={`px-3 py-1.5 transition-all ${lang === 'fr' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-blue-50'}`}
              >FR</button>
              <button
                onClick={() => switchLang('en')}
                className={`px-3 py-1.5 transition-all ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-blue-50'}`}
              >EN</button>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium transition-colors"
            >
              <ArrowLeft size={18} />
              {tl('detail_back')}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">

        {/* Bandeau urgence */}
        <div className={`h-2 rounded-full ${
          request.urgency_level === 'CRITICAL' ? 'bg-red-500' :
          request.urgency_level === 'HIGH' ? 'bg-orange-500' :
          request.urgency_level === 'MEDIUM' ? 'bg-yellow-400' : 'bg-blue-400'
        }`}></div>

        {/* Titre + partage */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle size={18} className={
                request.urgency_level === 'CRITICAL' ? 'text-red-600' :
                request.urgency_level === 'HIGH' ? 'text-orange-500' :
                request.urgency_level === 'MEDIUM' ? 'text-yellow-500' : 'text-blue-500'
              } />
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                request.urgency_level === 'CRITICAL' ? 'bg-red-100 text-red-700' :
                request.urgency_level === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                request.urgency_level === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
              }`}>
                {tl('detail_urgency_prefix')} {t(URGENCY_LABELS, request.urgency_level)}
              </span>
            </div>
            <h1 className="text-3xl font-black text-slate-800">
              {t(MEDICAL_NEED_LABELS, request.medical_need)}
            </h1>
            <p className="text-slate-500 mt-1">{tl('detail_patient_label')} {request.patient_pseudonym}</p>
          </div>
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 rounded-xl font-medium text-sm transition-all whitespace-nowrap"
          >
            {copied ? <CheckCircle size={16} className="text-green-500" /> : <Share2 size={16} />}
            {copied ? tl('detail_shared') : tl('detail_share')}
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">

          {/* Colonne principale */}
          <div className="md:col-span-2 space-y-6">

            {/* Description */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-blue-100">
              <h2 className="text-lg font-bold text-slate-800 mb-3">{tl('detail_situation_title')}</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{request.case_summary || request.description}</p>
            </div>

            {/* Infos */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-blue-100 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">{tl('detail_need_type')}</p>
                <p className="font-semibold text-slate-800">{t(MEDICAL_NEED_LABELS, request.medical_need)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">{tl('detail_urgency_level')}</p>
                <p className="font-semibold text-slate-800">{t(URGENCY_LABELS, request.urgency_level)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">{tl('detail_created_at')}</p>
                <p className="font-semibold text-slate-800">
                  {new Date(request.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
              {daysLeft !== null && (
                <div>
                  <p className="text-xs text-slate-500 mb-1">{tl('detail_days_left')}</p>
                  <p className={`font-semibold ${daysLeft <= 3 ? 'text-red-600' : 'text-slate-800'}`}>
                    {daysLeft > 0 ? `${daysLeft} ${daysLeft > 1 ? tl('detail_days') : tl('detail_day')}` : tl('detail_expired')}
                  </p>
                </div>
              )}
            </div>

            {/* Dossier vérifié par DSS — le document médical reste interne
                (confidentialité patient : jamais exposé publiquement) */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-blue-100">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-xl font-medium text-sm">
                <CheckCircle size={18} />
                {tl('detail_verified_badge')}
              </div>
              <p className="text-xs text-slate-500 mt-3">{tl('detail_verified_desc')}</p>
            </div>
          </div>

          {/* Colonne don */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 sticky top-24">
              {/* Progression */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-bold text-blue-600 text-xl">
                    {Number(request.amount_raised).toLocaleString()} FCFA
                    {conv(request.amount_raised) && <span className="text-slate-400 font-normal text-sm ml-2">{conv(request.amount_raised)}</span>}
                  </span>
                  <span className="text-slate-500 font-medium">{Math.round(percentage)}%</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full transition-all"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-500">
                  {tl('detail_goal')} {Number(request.amount_needed).toLocaleString()} FCFA
                  {conv(request.amount_needed) && <span className="ml-1">{conv(request.amount_needed)}</span>}
                </p>
              </div>

              {/* Statut */}
              {!canDonate && (
                <div className={`mb-4 px-3 py-2 rounded-xl text-sm font-semibold text-center ${
                  request.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                  request.status === 'EXPIRED' ? 'bg-slate-100 text-slate-500' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {request.status === 'COMPLETED' ? tl('detail_status_completed') :
                   request.status === 'EXPIRED' ? tl('detail_status_ended') :
                   tl('detail_status_pending')}
                </div>
              )}

              {/* Bouton don */}
              <button
                onClick={() => setShowDonation(true)}
                disabled={!canDonate}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-lg"
              >
                {canDonate ? tl('detail_donate') : tl('detail_closed')}
              </button>

              {canDonate && (
                <div className="mt-3">
                  <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1">
                    {tl('detail_payment_secure')}
                    <button
                      type="button"
                      onClick={() => setShowHaInfo(v => !v)}
                      aria-label={tl('detail_ha_info_aria')}
                      className="inline-flex text-slate-400 hover:text-blue-600"
                    >
                      <Info size={13} />
                    </button>
                  </p>
                  {showHaInfo && (
                    <p className="mt-2 text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg p-3 leading-relaxed">
                      {tl('detail_ha_info')}
                    </p>
                  )}
                </div>
              )}

              {/* Donner par Wave */}
              {canDonate && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setShowWave(v => !v)}
                    className="w-full py-3 border-2 border-blue-500 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Smartphone size={18} />
                    {tl('wave_give_button')}
                  </button>
                  {showWave && (
                    <div className="mt-3 bg-blue-50 border border-blue-100 rounded-xl p-4">
                      {waveDone ? (
                        <p className="text-sm text-green-700 font-medium text-center py-2">{tl('wave_success')}</p>
                      ) : (
                        <>
                          <p className="text-xs text-slate-600 mb-3">{tl('wave_instructions')}</p>
                          <a
                            href={WAVE_PAY_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full mb-3 py-2.5 bg-[#1DC8FF] text-white font-bold rounded-lg hover:brightness-95 transition-all flex items-center justify-center gap-2"
                          >
                            <Smartphone size={16} />
                            {tl('wave_pay_button')}
                          </a>
                          <div className="flex flex-col items-center mb-3">
                            <p className="text-xs text-slate-400 mb-1">{tl('wave_scan_label')}</p>
                            <img src="/wave-qr.png" alt="QR Wave" className="w-32 h-32 rounded-lg border border-blue-100 bg-white p-1" />
                          </div>
                          <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2 mb-3 border border-blue-100">
                            <div>
                              <p className="text-xs text-slate-400">{tl('wave_number_label')}</p>
                              <p className="text-lg font-black text-slate-800 tracking-wide">{WAVE_NUMBER_DISPLAY}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => { navigator.clipboard.writeText(WAVE_NUMBER); setWaveCopied(true); setTimeout(() => setWaveCopied(false), 2000); }}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-800 px-2 py-1"
                            >
                              {waveCopied ? tl('wave_copied') : tl('wave_copy')}
                            </button>
                          </div>
                          <form onSubmit={submitWave} className="space-y-2">
                            <input
                              value={waveName}
                              onChange={e => setWaveName(e.target.value)}
                              placeholder={tl('wave_form_name')}
                              required
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-400 focus:outline-none"
                            />
                            <div>
                              <input
                                value={waveAmount}
                                onChange={e => setWaveAmount(e.target.value.replace(/[^0-9]/g, ''))}
                                inputMode="numeric"
                                placeholder={tl('wave_form_amount')}
                                required
                                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-400 focus:outline-none"
                              />
                              {waveAmount && (
                                <p className="text-xs text-slate-400 mt-1">≈ {(parseInt(waveAmount, 10) / 655.957).toFixed(2)} €</p>
                              )}
                            </div>
                            <input
                              value={waveEmail}
                              onChange={e => setWaveEmail(e.target.value)}
                              type="email"
                              placeholder={tl('wave_form_email')}
                              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-blue-400 focus:outline-none"
                            />
                            {waveErr && <p className="text-xs text-red-500">{tl('wave_error')}</p>}
                            <button
                              type="submit"
                              disabled={waveSubmitting}
                              className="w-full py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all"
                            >
                              {waveSubmitting ? tl('wave_submitting') : tl('wave_submit')}
                            </button>
                          </form>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Partage */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 text-center mb-2">{tl('detail_share_prompt')}</p>
                <button
                  onClick={handleShare}
                  className="w-full flex items-center justify-center gap-2 py-2 border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600 rounded-xl text-sm font-medium transition-all"
                >
                  <Share2 size={14} />
                  {copied ? tl('detail_link_copied') : tl('detail_copy_link')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal donation */}
      {showDonation && (
        <DonationModal
          request={request}
          onClose={() => setShowDonation(false)}
        />
      )}
    </div>
  );
};

export default RequestDetailPage;
