import { Link } from 'react-router-dom';
import { Heart, ArrowLeft } from 'lucide-react';

const PrivacyPolicyPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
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
          <Link to="/" className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium transition-colors">
            <ArrowLeft size={18} />
            Retour à l'accueil
          </Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-8 md:p-12 space-y-8">

          <div>
            <h1 className="text-3xl font-black text-slate-800 mb-2">Politique de confidentialité</h1>
            <p className="text-slate-500 text-sm">Version 1.1 — Dernière mise à jour : 31 décembre 2026</p>
          </div>

          <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-sm text-blue-800">
            <strong>JAPPOO FAJU</strong> est une initiative de l'association{' '}
            <strong>Développement Solidaire et Santé (DSS)</strong>, association française loi 1901,
            engagée dans l'amélioration de l'accès aux soins en Afrique de l'Ouest.{' '}
            <a href="https://www.dss-france.org" target="_blank" rel="noopener noreferrer" className="underline font-semibold">www.dss-france.org</a>
          </div>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">1. Responsable du traitement</h2>
            <p className="text-slate-600 leading-relaxed">Le responsable du traitement des données collectées via la plateforme JAPPOO FAJU est :</p>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li><strong>Association :</strong> Développement Solidaire &amp; Santé (DSS)</li>
              <li><strong>Représentant légal :</strong> Cheikh Mbaye</li>
              <li><strong>Adresse :</strong> SC MBAYE, 8 rue du Cirque, 75008 Paris, France</li>
              <li><strong>Email :</strong> <a href="mailto:cmbaye@dss-france.org" className="text-blue-600 hover:underline">cmbaye@dss-france.org</a></li>
              <li><strong>Site :</strong> <a href="https://jappoo-faju.org" className="text-blue-600 hover:underline">jappoo-faju.org</a></li>
            </ul>
            <p className="text-slate-600 leading-relaxed">
              DSS est soumise au <strong>Règlement Général sur la Protection des Données (RGPD — UE 2016/679)</strong> et,
              pour ses activités au Sénégal, à la <strong>loi n° 2008-12 du 25 janvier 2008</strong> sur la protection des données à caractère personnel.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">2. Données collectées</h2>
            <p className="text-slate-600 leading-relaxed">Selon votre utilisation de JAPPOO FAJU, nous traitons les données suivantes :</p>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li><strong>Donateurs :</strong> nom et adresse e-mail (facultatifs selon le moyen de paiement), montant, date et moyen de paiement du don</li>
              <li><strong>Titulaires d'un compte :</strong> nom, adresse e-mail, numéro de téléphone, mot de passe chiffré de façon irréversible et, sur l'application mobile, identifiant de notification</li>
              <li><strong>Personnel hospitalier :</strong> les mêmes données, ainsi que l'hôpital de rattachement et les validations effectuées</li>
              <li><strong>Patients :</strong> pseudonyme, sexe, tranche d'âge, hôpital, type et résumé du besoin de soins, montants, situation sociale (situation professionnelle, tranche de revenus, personnes à charge, aides) et justificatif médical anonymisé</li>
              <li><strong>Données techniques :</strong> adresse IP, navigateur, pages demandées et erreurs techniques</li>
            </ul>
            <p className="text-slate-600 leading-relaxed">Vos <strong>données bancaires</strong> sont saisies directement chez le prestataire de paiement. DSS ne les reçoit pas.</p>
            <div className="p-3 bg-green-50 rounded-lg border border-green-100 text-sm text-green-800">
              <strong>Protection des patients :</strong> l'identité réelle des patients reste chez l'hôpital partenaire,
              et DSS n'y a pas accès. Un pseudonyme réduit le risque d'identification sans le supprimer : nous traitons donc
              ces informations comme des données personnelles sensibles. La situation sociale et le justificatif ne sont
              visibles que par l'hôpital concerné et par l'administrateur de DSS.
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">3. Finalités du traitement</h2>
            <p className="text-slate-600 leading-relaxed">Vos données sont utilisées pour :</p>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li>Gérer votre compte utilisateur et l'accès à la plateforme</li>
              <li>Traiter et suivre vos dons</li>
              <li>Vous envoyer la confirmation de votre don (ce message n'est pas un reçu fiscal)</li>
              <li>Publier des demandes de financement médical sous pseudonyme</li>
              <li>Assurer la sécurité et le bon fonctionnement de la plateforme</li>
              <li>Respecter nos obligations légales et comptables</li>
              <li>Communiquer sur l'impact des dons (rapports anonymisés)</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">4. Base légale du traitement</h2>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li><strong>Exécution du contrat :</strong> gestion des dons et des comptes</li>
              <li><strong>Consentement explicite :</strong> communications marketing, publication de rapports d'impact</li>
              <li><strong>Intérêt légitime :</strong> sécurité de la plateforme, prévention des abus</li>
              <li><strong>Obligation légale :</strong> obligations comptables et fiscales</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">5. Destinataires des données</h2>
            <p className="text-slate-600 leading-relaxed"><strong>Au sein du projet :</strong> l'administrateur de DSS accède à l'ensemble des données. L'hôpital concerné voit ses propres dossiers, ainsi que le nom des donateurs et le montant de leurs dons, sans leur adresse e-mail.</p>
            <p className="text-slate-600 leading-relaxed"><strong>Prestataires :</strong></p>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li><strong>Stripe</strong> : paiements par carte bancaire</li>
              <li><strong>HelloAsso</strong> (France) : paiements par carte des premières collectes</li>
              <li><strong>Wave</strong> (Afrique de l'Ouest) : paiements mobiles</li>
              <li><strong>Railway</strong> (société américaine) : hébergement de la base de données et du serveur, à Amsterdam (Pays-Bas)</li>
              <li><strong>Backblaze</strong> (société américaine) : sauvegardes et justificatifs médicaux, dans un centre de données européen</li>
              <li><strong>Brevo</strong> (France) : envoi des e-mails, serveurs dans l'Union européenne</li>
              <li><strong>Vercel</strong> (société américaine) : hébergement du site, réseau mondial</li>
              <li><strong>Sentry</strong> (société américaine) : suivi des erreurs techniques</li>
              <li><strong>Expo</strong> (société américaine) : notifications de l'application mobile</li>
            </ul>
            <p className="text-slate-600 font-medium">Aucune donnée personnelle n'est vendue, louée ou cédée à des tiers à des fins commerciales.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">6. Transferts internationaux</h2>
            <p className="text-slate-600 leading-relaxed">Depuis le 30 décembre 2026, la base de données est hébergée dans l'Union européenne. Elle l'était auparavant à Singapour.</p>
            <p className="text-slate-600 leading-relaxed">Certains prestataires sont des sociétés américaines et peuvent traiter ou consulter des données depuis les États-Unis. Ils proposent pour cela des garanties reconnues par le RGPD, comme les clauses contractuelles types de la Commission européenne ou le cadre de protection des données UE–États-Unis.</p>
            <p className="text-slate-600 leading-relaxed">Les hôpitaux partenaires et DSS échangent aussi des données entre la France et le <strong>Sénégal</strong>, où s'applique la loi n° 2008-12 sous le contrôle de la <strong>Commission de Protection des Données Personnelles (CDP)</strong>.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">7. Durée de conservation</h2>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li>Données de compte : durée du compte + 3 ans après clôture</li>
              <li>Données de dons et pièces comptables : 10 ans (obligation légale)</li>
              <li>Justificatifs médicaux anonymisés : durée de la campagne + 1 an</li>
              <li>Journaux techniques du serveur : 7 jours</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">8. Vos droits</h2>
            <p className="text-slate-600 leading-relaxed">Conformément au RGPD et à la loi sénégalaise 2008-12, vous disposez des droits suivants :</p>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li><strong>Droit d'accès :</strong> obtenir une copie de vos données</li>
              <li><strong>Droit de rectification :</strong> corriger des données inexactes</li>
              <li><strong>Droit à l'effacement :</strong> supprimer vos données</li>
              <li><strong>Droit à la portabilité :</strong> recevoir vos données dans un format structuré</li>
              <li><strong>Droit d'opposition :</strong> vous opposer à certains traitements</li>
              <li><strong>Droit à la limitation :</strong> restreindre le traitement</li>
            </ul>
            <p className="text-slate-600 leading-relaxed">
              Pour exercer ces droits :{' '}
              <a href="mailto:cmbaye@dss-france.org" className="text-blue-600 hover:underline">cmbaye@dss-france.org</a>
            </p>
            <p className="text-slate-600 leading-relaxed">
              Vous pouvez également introduire une réclamation auprès de la <strong>CNIL</strong> (France) :{' '}
              <span className="text-blue-600">www.cnil.fr</span> ou auprès de la <strong>CDP</strong> (Sénégal)
              pour les traitements relatifs à des résidents sénégalais.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">9. Sécurité des données</h2>
            <p className="text-slate-600 leading-relaxed">Nous mettons en œuvre les mesures techniques suivantes :</p>
            <ul className="list-disc list-inside text-slate-600 space-y-1 ml-4">
              <li>Chiffrement des communications (HTTPS)</li>
              <li>Hachage des mots de passe (bcrypt)</li>
              <li>Sessions à durée limitée</li>
              <li>Limitation du nombre de tentatives de connexion (protection brute force)</li>
              <li>Accès aux données restreint par rôle (donateur, agent hospitalier, administrateur)</li>
              <li>Justificatifs médicaux conservés dans un espace privé et chiffré, sans lien public</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">10. Cookies et stockage local</h2>
            <p className="text-slate-600 leading-relaxed">
              JAPPOO FAJU n'utilise aucun cookie publicitaire ni outil de suivi. Le site enregistre dans votre navigateur
              les seules informations nécessaires à son fonctionnement : votre session si vous êtes connecté, votre langue
              et un taux de change. Les pages de nos prestataires de paiement appliquent leur propre politique.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-800">11. Modifications</h2>
            <p className="text-slate-600 leading-relaxed">
              Cette politique peut être mise à jour. En cas de modification substantielle, les utilisateurs
              seront informés par email. La date de dernière
              mise à jour est indiquée en haut de cette page.
            </p>
          </section>

          <div className="pt-6 border-t border-slate-100 text-center">
            <p className="text-slate-500 text-sm">
              Contact RGPD :{' '}
              <a href="mailto:cmbaye@dss-france.org" className="text-blue-600 hover:underline font-medium">cmbaye@dss-france.org</a>
              {' '}·{' '}DSS, 8 rue du Cirque, 75008 Paris, France
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicyPage;