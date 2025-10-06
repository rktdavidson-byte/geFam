import React, { useState } from 'react';
import { PiggyBankIcon } from './icons/PiggyBankIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { ShoppingBagIcon } from './icons/ShoppingBagIcon';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { TrendingUpIcon } from './icons/TrendingUpIcon';
import { HeartIcon } from './icons/HeartIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { CogIcon } from './icons/CogIcon';
import { ScaleIcon } from './icons/ScaleIcon';
import { AcademicCapIcon } from './icons/AcademicCapIcon';
import { LightBulbIcon } from './icons/LightBulbIcon';
import { CalculatorIcon } from './icons/CalculatorIcon';
import { BuildingStorefrontIcon } from './icons/BuildingStorefrontIcon';

const buffettAdviceData = [
  {
    title: "Étape 1 : Payez-vous en premier",
    icon: <PiggyBankIcon className="w-6 h-6 text-emerald-400" />,
    fonction: 'Prélèvement automatique d’au moins 10% du salaire pour épargne prioritaire.',
    citation: '« Payez-vous en premier. Dès que votre salaire arrive, mettez immédiatement 10% de côté. C’est votre ticket pour la liberté financière ».',
    conseil: 'Ne considérez pas l’épargne comme ce qu’il reste à la fin du mois. Il ne reste jamais rien à la fin si vous ne la placez pas en priorité.',
    author: 'Warren Buffett',
  },
  {
    title: 'Étape 2 : Remboursez vos dettes',
    icon: <XCircleIcon className="w-6 h-6 text-red-400" />,
    fonction: 'Classement automatique des dettes par taux d’intérêt pour rembourser en priorité les plus coûteuses.',
    citation: '« Les dettes sont le poison de votre richesse future. Chaque euro d’intérêt que vous payez est un euro qui ne travaille jamais pour vous ».',
    conseil: "Attaquez vos dettes comme un guerrier, en commençant par celles avec les taux d'intérêt les plus élevés.",
    author: 'Warren Buffett',
  },
  {
    title: 'Étape 3 : Maîtrisez vos dépenses',
    icon: <ShoppingBagIcon className="w-6 h-6 text-purple-400" />,
    fonction: 'Questions avant chaque achat pour vérifier si l’achat est nécessaire, apporte une valeur durable et est réellement désiré.',
    citation: '« La richesse n’est pas dans ce que vous achetez, mais dans ce que vous gardez ».',
    conseil: '« Avant chaque achat, demandez-vous : est-ce que j’en ai vraiment besoin ? Est-ce que ça va m’apporter une valeur durable ? Est-ce que je peux m’en passer ? »',
    author: 'Warren Buffett',
  },
  {
    title: 'Étape 4 : Investissez dans votre éducation',
    icon: <BookOpenIcon className="w-6 h-6 text-cyan-400" />,
    fonction: 'Recommandations régulières de contenus éducatifs personnalisés.',
    citation: '« L\'éducation est le seul investissement que personne ne pourra jamais vous voler ».',
    conseil: 'Warren Buffett passe 80% de son temps à lire. Investissez au moins 30 minutes par jour dans votre éducation financière.',
    author: 'Warren Buffett',
  },
  {
    title: 'Étape 5 : Diversifiez vos sources de revenu',
    icon: <BriefcaseIcon className="w-6 h-6 text-blue-400" />,
    fonction: 'Gestion multi-sources de revenus et suggestions pour créer des revenus passifs.',
    citation: '« Ne mettez pas tous vos œufs dans le même panier. Chaque nouvelle source de revenu devient comme un petit employé qui travaille pour vous 24h/24 ».',
    conseil: '« Construisez votre propre écosystème financier pour plus de sécurité et de liberté. »',
    author: 'Warren Buffett',
  },
  {
    title: 'Étape 6 : Soyez un investisseur discipliné',
    icon: <TrendingUpIcon className="w-6 h-6 text-yellow-400" />,
    fonction: 'Plan d’investissement à long terme avec alertes contre décisions impulsives liées aux émotions.',
    citation: '« Le marché boursier est un mécanisme qui transfère l’argent des impatients aux patients ».',
    conseil: '« L’investissement n’est pas un sprint mais un marathon. Restez discipliné et gardez votre plan. »',
    author: 'Warren Buffett',
  },
  {
    title: 'Étape 7 : Apprenez à donner au suivant',
    icon: <HeartIcon className="w-6 h-6 text-pink-400" />,
    fonction: 'Suivi des dons et recommandations d’actions caritatives.',
    citation: '« Donner crée un cercle vertueux. La vraie richesse ne se mesure pas à ce que vous possédez, mais à l’impact que vous avez sur les autres ».',
    conseil: 'Warren Buffett a promis de donner 99% de sa fortune. Même un petit geste de générosité peut déclencher une réaction en chaîne de bonté.',
    author: 'Warren Buffett',
  },
  {
    title: 'Étape 8 : Cultivez votre sagesse',
    icon: <SparklesIcon className="w-6 h-6 text-indigo-400" />,
    fonction: 'Espace de réflexion sur ses valeurs, objectifs personnels et bien-être.',
    citation: '« La vraie richesse, c’est pouvoir dormir paisiblement, rire sincèrement, et vivre selon ses valeurs ».',
    conseil: '« Plus vous développez votre sagesse, plus vos décisions financières deviennent justes et alignées avec qui vous êtes ».',
    author: 'Warren Buffett',
  },
];

const kiyosakiAdviceData = [
  {
    title: "Différence entre actifs et passifs",
    icon: <ScaleIcon className="w-6 h-6 text-green-400" />,
    fonction: "Classifier automatiquement les entrées de l’utilisateur en actifs (apportant de l’argent) et passifs (générant des charges).",
    citation: "« Les pauvres et la classe moyenne travaillent pour de l’argent. Les riches font en sorte que l’argent travaille pour eux. »",
    conseil: "« Investissez dans des actifs qui génèrent des revenus passifs. »",
    author: "Robert T. Kiyosaki",
  },
  {
    title: "Faire travailler l’argent pour soi",
    icon: <TrendingUpIcon className="w-6 h-6 text-yellow-400" />,
    fonction: "Module éducatif et simulateur illustrant comment l’argent peut générer des revenus sans travail actif.",
    citation: "« Si tu travailles pour de l’argent, tu abandons le pouvoir à ton employeur. Si ton argent travaille pour toi, tu gardes et contrôles le pouvoir. »",
    conseil: "« Ne dépendez pas uniquement de votre salaire. Diversifiez vos sources de revenus ! »",
    author: "Robert T. Kiyosaki",
  },
  {
    title: "Éducation financière continue",
    icon: <AcademicCapIcon className="w-6 h-6 text-cyan-400" />,
    fonction: "Parcours interactif d’apprentissage incluant notions fiscales, lecture des états financiers, gestion du risque.",
    citation: "« L’éducation financière est plus puissante que l’argent lui-même. »",
    conseil: "« Apprenez sans cesse pour mieux contrôler votre avenir financier. »",
    author: "Robert T. Kiyosaki",
  },
  {
    title: "Mentalité d’abondance et prise de risque calculée",
    icon: <LightBulbIcon className="w-6 h-6 text-orange-400" />,
    fonction: "Notifications motivationnelles encourageant une pensée positive et raisonnée sur l’argent.",
    citation: "« Je ne peux pas me le permettre » devient « Comment puis-je me le permettre ? ».",
    conseil: "« Changez votre mindset pour saisir les opportunités financières. »",
    author: "Robert T. Kiyosaki",
  },
  {
    title: "Gestion rigoureuse des flux de trésorerie",
    icon: <CalculatorIcon className="w-6 h-6 text-indigo-400" />,
    fonction: "Tableau de bord clair montrant recettes, dépenses, et solde disponible en temps réel.",
    citation: "« Le facteur le plus important pour devenir riche est de commencer. »",
    conseil: "« Suivez vos flux d’argent de près et évitez le découvert. »",
    author: "Robert T. Kiyosaki",
  },
  {
    title: "Se payer en premier",
    icon: <PiggyBankIcon className="w-6 h-6 text-emerald-400" />,
    fonction: "Configuration d’épargne automatique dès la réception des revenus.",
    citation: "« Payez-vous en premier, toujours. »",
    conseil: "« Automatisez votre épargne pour construire votre richesse sans y penser. »",
    author: "Robert T. Kiyosaki",
  },
  {
    title: "Encourager l’entrepreneuriat",
    icon: <BuildingStorefrontIcon className="w-6 h-6 text-blue-400" />,
    fonction: "Simulateur multi-sources de revenus avec mises en situation.",
    citation: "« Le millionnaire d’à côté ressemble souvent à un voisin discret. »",
    conseil: "« Diversifiez vos revenus pour sécuriser votre avenir financier. »",
    author: "Robert T. Kiyosaki",
  },
];


const AdviceSection: React.FC<{ title: string; icon: React.ReactNode; citation: string; conseil: string; author: string; fonction: string; }> = ({ title, icon, citation, conseil, author, fonction }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="bg-mokafi-black/30 rounded-lg">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-4 text-left"
                aria-expanded={isOpen}
            >
                <div className="flex items-center space-x-3">
                    {icon}
                    <h4 className="font-semibold text-mokafi-text-light">{title}</h4>
                </div>
                <ChevronDownIcon className={`w-5 h-5 text-mokafi-text-dark transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="px-4 pb-4 space-y-4">
                    <div className="bg-mokafi-slate/50 p-3 rounded-lg">
                        <p className="text-xs font-bold uppercase text-mokafi-emerald mb-1 flex items-center space-x-2">
                            <CogIcon className="w-4 h-4"/>
                            <span>Fonctionnalité Suggérée</span>
                        </p>
                        <p className="text-mokafi-text-light text-sm">{fonction}</p>
                    </div>

                    <blockquote className="border-l-4 border-mokafi-purple pl-4">
                        <p className="italic text-mokafi-text-dark">{citation}</p>
                        <footer className="text-right text-sm text-mokafi-text-light font-semibold mt-1">— {author}</footer>
                    </blockquote>

                    <div className="bg-mokafi-slate/50 p-3 rounded-lg">
                        <p className="text-xs font-bold uppercase text-mokafi-text-dark mb-1">Conseil Pratique</p>
                        <p className="text-mokafi-text-light text-sm">{conseil}</p>
                    </div>
                </div>
            )}
        </div>
    );
};


export const FinancialAdvice: React.FC = () => {
    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-xl font-bold text-mokafi-text-light mb-4">Par Warren Buffett</h3>
                <div className="space-y-3">
                    {buffettAdviceData.map((section, index) => (
                        <AdviceSection 
                            key={`buffett-${index}`}
                            {...section}
                        />
                    ))}
                </div>
            </div>
            
            <div className="border-t border-mokafi-border pt-8">
                <h3 className="text-xl font-bold text-mokafi-text-light mb-4">Par Robert T. Kiyosaki</h3>
                <div className="space-y-3">
                    {kiyosakiAdviceData.map((section, index) => (
                        <AdviceSection 
                            key={`kiyosaki-${index}`}
                            {...section}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};