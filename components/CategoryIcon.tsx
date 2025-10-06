import React from 'react';
import { FoodIcon } from './icons/FoodIcon';
import { TransportIcon } from './icons/TransportIcon';
import { HousingIcon } from './icons/HousingIcon';
import { BillsIcon } from './icons/BillsIcon';
import { LeisureIcon } from './icons/LeisureIcon';
import { HealthIcon } from './icons/HealthIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { TagIcon } from './icons/TagIcon';
import { QuestionMarkCircleIcon } from './icons/QuestionMarkCircleIcon';
import { CogIcon } from './icons/CogIcon';
import { FolderIcon } from './icons/FolderIcon';

interface CategoryIconProps {
  category: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ category, className }) => {
  switch (category) {
    case 'Alimentation':
      return <FoodIcon className={className} />;
    case 'Transport':
      return <TransportIcon className={className} />;
    case 'Logement':
      return <HousingIcon className={className} />;
    case 'Factures':
      return <BillsIcon className={className} />;
    case 'Loisirs':
      return <LeisureIcon className={className} />;
    case 'Santé':
      return <HealthIcon className={className} />;
    case 'Projets':
        return <FolderIcon className={className} />;
    case 'Salaire':
    case 'Freelance':
      return <BriefcaseIcon className={className} />;
    case 'Vente':
        return <TagIcon className={className} />;
    case 'Brico':
        return <CogIcon className={className} />;
    case 'Autre':
    default:
      return <QuestionMarkCircleIcon className={className} />;
  }
};
