const chapters = [
  ['introduction', 'introduction'],
  ['indicators', 'cac-chi-so'],
  ['crew-skills', 'ky-nang-cua-crew', 'skill-usage-mechanism', 'co-che-su-dung-ky-nang'],
  ['roles', 'cac-vai-tro'],
  ['crew-combat-mechanics', 'co-che-combat-cua-crew', 'seniority-index', 'chi-so-tham-nien'],
  ['gear-loadout', 'gear-loadout', 'crew-training-fundamentals', 'nen-tang-train-crew'],
  ['advanced-crew-training', 'phuong-phap-train-crew-nang-cao'],
  ['crews-assets', 'crews-assets'],
  ['crew-collection-and-perk', 'crew-collection-and-perk'],
];

export function localizedCrewGuideSlug(slug, language) {
  const chapter = chapters.find(names => names.includes(slug));
  return chapter ? chapter[language === 'vi' ? 1 : 0] : slug;
}

export function crewGuideSlugs(language) {
  return chapters.map(chapter => chapter[language === 'vi' ? 1 : 0]);
}

export function legacyCrewGuideSlugs(language) {
  return chapters.filter(chapter => chapter.length > 2)
    .map(chapter => chapter[language === 'vi' ? 3 : 2]);
}
