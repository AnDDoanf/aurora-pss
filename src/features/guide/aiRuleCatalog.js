export function normalizeAiRules(records, type) {
  const prefix = `${type}Type`;
  return records.map(record => ({
    id: Number(record[`${prefix}Id`]),
    name: record[`${prefix}Name`],
    description: record[`${prefix}Description`],
    category: record[`${prefix}Category`],
    key: record[`${prefix}Key`],
    roomType: record.RoomType === 'None' ? '' : record.RoomType,
    roomCategory: record.RoomCategoryType === 'None' ? '' : record.RoomCategoryType,
    researchId: Number(record.RequiredResearchDesignId) || 0,
  }));
}
