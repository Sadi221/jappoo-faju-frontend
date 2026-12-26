import { Link } from 'react-router-dom';
import { Heart, CheckCircle, ArrowRight } from 'lucide-react';
import { useLang } from '../utils/i18n.jsx';

// Page de remerciement pour un don LIBRE (non fléché) à DSS / JAPPOO FAJU.
// Cible de la redirection après paiement du Payment Link Stripe (hors campagne).
const SupportThankYouPage = () => {
  const { lang } = useLang();
  const fr = lang !== 'en';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 flex flex-col items-center justify-center px-6 py-16 font-['Inter']">
      <div className="max-w-lg w-full bg-white rounded-3xl shadow-xl shadow-blue-500/10 border border-blue-100 p-8 sm:p-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center">
            <Heart size={20} fill="white" className="text-white" />
          </div>
          <span className="text-lg font-black text-slate-800">JAPPOO FAJU</span>
        </div>

        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle size={36} className="text-green-600" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-800 mb-3">
          {fr ? 'Merci pour votre soutien 🙏' : 'Thank you for your support 🙏'}
        </h1>

        <p className="text-slate-600 leading-relaxed mb-2">
          {fr
            ? 'Votre don libre à Développement Solidaire & Santé (DSS) aide à faire vivre la plateforme JAPPOO FAJU et à soigner des patients hospitalisés à faibles revenus au Sénégal.'
            : 'Your donation to Développement Solidaire & Santé (DSS) helps keep the JAPPOO FAJU platform running and care for low-income hospitalized patients in Senegal.'}
        </p>
        <p className="text-sm text-slate-400 mb-8">
          {fr
            ? 'Un reçu de paiement vous a été envoyé par email.'
            : 'A payment receipt has been sent to your email.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="/#urgences"
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all flex items-center justify-center gap-2"
          >
            {fr ? 'Voir les patients à aider' : 'See patients to help'}
            <ArrowRight size={18} />
          </a>
          <Link
            to="/"
            className="px-6 py-3 bg-white border-2 border-blue-200 text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-all flex items-center justify-center"
          >
            {fr ? 'Retour à l\'accueil' : 'Back to home'}
          </Link>
        </div>
      </div>

      <p className="mt-6 text-xs text-slate-400 text-center">
        {fr ? 'Une initiative de ' : 'An initiative by '}
        <a href="https://www.dss-france.org" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-600">
          Développement Solidaire et Santé — DSS
        </a>
      </p>
    </div>
  );
};

export default SupportThankYouPage;
