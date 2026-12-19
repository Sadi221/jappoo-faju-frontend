import { useState } from 'react';
import { Smartphone } from 'lucide-react';
import { donationsAPI } from '../services/api';
import { useLang, useTranslation } from '../utils/i18n.jsx';

const WAVE_NUMBER = (import.meta.env.VITE_WAVE_NUMBER || '783767008').toString();
const WAVE_NUMBER_DISPLAY = WAVE_NUMBER.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
const WAVE_PAY_URL = import.meta.env.VITE_WAVE_PAY_URL || 'https://pay.wave.com/m/M_sn_kR4Gqll3seW3/c/sn/?src=p';

// Panneau de don par Wave, partagé entre la page détail et la modale "Faire un don".
// withToggle=true : bouton repliable "Donner par Wave" (page détail).
// withToggle=false : panneau toujours ouvert (onglet Wave de la modale).
const WavePanel = ({ request, withToggle = true }) => {
  const { lang } = useLang();
  const { t: tl } = useTranslation(lang);
  const [showWave, setShowWave] = useState(false);
  const [waveName, setWaveName] = useState('');
  const [waveAmount, setWaveAmount] = useState('');
  const [waveEmail, setWaveEmail] = useState('');
  const [waveSubmitting, setWaveSubmitting] = useState(false);
  const [waveDone, setWaveDone] = useState(false);
  const [waveErr, setWaveErr] = useState(false);
  const [waveCopied, setWaveCopied] = useState(false);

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

  // Étape paiement : révélée APRÈS la déclaration, pour que le don soit
  // enregistré avant que le donateur quitte le site vers l'app Wave.
  const payStep = (
    <>
      <a
        href={WAVE_PAY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full mb-3 py-2.5 bg-[#1DC8FF] text-white font-bold rounded-lg hover:brightness-95 transition-all flex items-center justify-center gap-2"
      >
        <Smartphone size={16} />
        {tl('wave_pay_button')}
      </a>
      <div className="flex flex-col items-center mb-1">
        <p className="text-xs text-slate-400 mb-1">{tl('wave_scan_label')}</p>
        <img src="/wave-qr.png" alt="QR Wave" className="w-32 h-32 rounded-lg border border-blue-100 bg-white p-1" />
      </div>
      <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2 mt-3 border border-blue-100">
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
    </>
  );

  const panel = (
    <div className={`${withToggle ? 'mt-3 ' : ''}bg-blue-50 border border-blue-100 rounded-xl p-4`}>
      {waveDone ? (
        <>
          <p className="text-sm text-green-700 font-medium mb-3">{tl('wave_success')}</p>
          {payStep}
        </>
      ) : (
        <>
          <p className="text-xs text-slate-600 mb-3">{tl('wave_instructions')}</p>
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
  );

  if (!withToggle) return panel;

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setShowWave(v => !v)}
        className="w-full py-3 border-2 border-blue-500 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
      >
        <Smartphone size={18} />
        {tl('wave_give_button')}
      </button>
      {showWave && panel}
    </div>
  );
};

export default WavePanel;
