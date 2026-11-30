import {
  Award, BarChart3, Compass, Cpu, Dumbbell, GitMerge, Grid3X3,
  LayoutGrid, Package, Rocket, Target, Users
} from 'lucide-react';

const guideGroups = [
  { slug: 'crews', icon: Users },
  { slug: 'rooms', icon: LayoutGrid },
  { slug: 'strategies', icon: Compass },
  { slug: 'ais', icon: Cpu }
];

export function getGuideNavItems(lang, t) {
  return guideGroups.map(({ slug, icon }) => ({
    label: t(`pages.guide.sections.${slug}`),
    path: `/${lang}/guide/${slug}`,
    icon
  }));
}

export function getCatalogNavItems(lang, t) {
  return [
    { label: t('nav.crew'), path: `/${lang}/library/crew`, icon: Users, desc: t('layout.crewDesc') },
    { label: t('nav.rooms'), path: `/${lang}/library/rooms`, icon: LayoutGrid, desc: t('layout.roomDesc') },
    { label: t('nav.ships'), path: `/${lang}/library/ships`, icon: Rocket, desc: t('layout.shipDesc') },
    { label: t('nav.items'), path: `/${lang}/library/items`, icon: Package, desc: t('layout.itemDesc') },
    { label: t('layout.craftsMissiles'), path: `/${lang}/library/crafts`, icon: Rocket, desc: t('layout.craftDesc') },
    { label: t('layout.researchTree'), path: `/${lang}/library/research`, icon: Cpu, desc: t('layout.researchDesc') },
    { label: t('layout.collectionsSkins'), path: `/${lang}/library/collections`, icon: Award, desc: t('layout.collectionDesc') }
  ];
}

export function getToolNavItems(lang, t) {
  return [
    { label: t('layout.prestige'), path: `/${lang}/tools/prestige`, icon: GitMerge, desc: t('layout.prestigeDesc') },
    { label: t('nav.shipBuilder'), path: `/${lang}/tools/ship-builder`, icon: Grid3X3, desc: t('layout.shipBuilderDesc') },
    { label: t('nav.capacity'), path: `/${lang}/tools/capacity`, icon: BarChart3, desc: t('layout.capacityDesc') },
    { label: t('layout.training'), path: `/${lang}/tools/training`, icon: Dumbbell, desc: t('layout.trainingDesc') },
    { label: t('layout.targeting'), path: `/${lang}/tools/targeting`, icon: Target, desc: t('layout.targetingDesc') },
    { label: t('layout.fleetIntelligence'), path: `/${lang}/tools/fleet`, icon: Users, desc: t('layout.fleetIntelligenceDesc') },
    { label: t('layout.playerIntelligence'), path: `/${lang}/tools/player`, icon: Target, desc: t('layout.playerIntelligenceDesc') }
  ];
}
