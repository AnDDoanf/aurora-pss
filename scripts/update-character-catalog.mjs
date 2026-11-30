import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { XMLParser } from 'fast-xml-parser';

const API_ROOT = 'https://api.pixelstarships.com';
const DATA_DIR = path.resolve('public/data/active');
const SPRITE_DIR = path.resolve('public/assets/sprites');
const LOCAL_ASSET_DIR = 'C:\\Users\\AnDoan\\AppData\\LocalLow\\SavySoda\\Pixel Starships\\AssetFiles\\Prod';
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  parseAttributeValue: true,
  processEntities: false,
  entityExpansionLimit: 100000
});

function findRecords(value, key, records = []) {
  if (!value || typeof value !== 'object') return records;
  if (Array.isArray(value)) {
    value.forEach((item) => findRecords(item, key, records));
    return records;
  }
  Object.entries(value).forEach(([entryKey, entryValue]) => {
    if (entryKey === key) records.push(...(Array.isArray(entryValue) ? entryValue : [entryValue]));
    else findRecords(entryValue, key, records);
  });
  return records;
}

async function fetchRecords(endpoint, recordName) {
  const response = await fetch(`${API_ROOT}/${endpoint}?languageKey=en&deviceType=Windows`);
  if (!response.ok) throw new Error(`${endpoint}: ${response.status}`);
  return findRecords(parser.parse(await response.text()), recordName);
}

function normalizeCharacter(character) {
  return {
    id: character.CharacterDesignId,
    name: character.CharacterDesignName || '',
    title: character.CharacterTitle || '',
    rarity: character.Rarity || 'Common',
    hp: character.Hp || 0,
    finalHp: character.FinalHp || character.Hp || 0,
    attack: character.Attack || 0,
    finalAttack: character.FinalAttack || character.Attack || 0,
    repair: character.Repair || 0,
    finalRepair: character.FinalRepair || character.Repair || 0,
    pilot: character.Pilot || 0,
    finalPilot: character.FinalPilot || character.Pilot || 0,
    weapon: character.Weapon || 0,
    finalWeapon: character.FinalWeapon || character.Weapon || 0,
    science: character.Science || 0,
    finalScience: character.FinalScience || character.Science || 0,
    engine: character.Engine || 0,
    finalEngine: character.FinalEngine || character.Engine || 0,
    research: character.Research || 0,
    finalResearch: character.FinalResearch || character.Research || 0,
    walkSpeed: character.WalkSpeed || 0,
    runSpeed: character.RunSpeed || 0,
    specialAbilityType: character.SpecialAbilityType || '',
    specialAbilityArgument: character.SpecialAbilityArgument || 0,
    specialAbilityFinalArgument: character.SpecialAbilityFinalArgument || 0,
    profileSpriteId: character.ProfileSpriteId || null,
    collectionId: character.CollectionDesignId || null,
    progressionType: character.ProgressionType || '',
    maxLevel: character.MaxLevel || 40,
    parts: {
      head: character.HeadPartId || null,
      body: character.BodyPartId || null,
      leg: character.LegPartId || null
    },
    raw: character
  };
}

const [characters, sprites, files] = await Promise.all([
  fetchRecords('CharacterService/ListAllCharacterDesigns2', 'CharacterDesign'),
  fetchRecords('FileService/ListSprites2', 'Sprite'),
  fetchRecords('FileService/ListFiles4', 'File')
]);
const previousCharacters = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'crew.json'), 'utf8'));
const spriteMap = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'sprites.json'), 'utf8'));
const fileMap = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'files.json'), 'utf8'));
const previousIds = new Set(previousCharacters.map(({ id }) => String(id)));
const addedCharacters = characters.filter(({ CharacterDesignId }) => !previousIds.has(String(CharacterDesignId)));
const spriteById = new Map(sprites.map((sprite) => [String(sprite.SpriteId), sprite]));
const fileById = new Map(files.map((file) => [String(file.Id), file]));

for (const character of characters) {
  const sprite = spriteById.get(String(character.ProfileSpriteId));
  if (!sprite) continue;
  spriteMap[sprite.SpriteId] ||= {
      spriteId: sprite.SpriteId,
      imageFileId: sprite.ImageFileId,
      x: sprite.X || 0,
      y: sprite.Y || 0,
      width: sprite.Width || 0,
      height: sprite.Height || 0,
      spriteKey: sprite.SpriteKey || ''
    };
  const file = fileById.get(String(sprite.ImageFileId));
  if (!file) continue;
  fileMap[file.Id] ||= {
    fileId: file.Id,
    filename: file.Filename || '',
    awsFilename: file.AwsFilename || '',
    size: file.Size || 0,
    category: file.DownloadCategory || ''
  };
}

// Keep the existing normalized schema: ListFiles4 currently calls this field
// FileDownloadCategory, while the full normalizer intentionally leaves it blank.
Object.values(fileMap).forEach((file) => {
  if (file.category === 'None') file.category = '';
});

fs.writeFileSync(path.join(DATA_DIR, 'crew.json'), `${JSON.stringify(characters.map(normalizeCharacter), null, 2)}\n`);
fs.writeFileSync(path.join(DATA_DIR, 'sprites.json'), `${JSON.stringify(spriteMap, null, 2)}\n`);
fs.writeFileSync(path.join(DATA_DIR, 'files.json'), `${JSON.stringify(fileMap, null, 2)}\n`);

fs.mkdirSync(SPRITE_DIR, { recursive: true });
for (const character of addedCharacters) {
  const sprite = spriteById.get(String(character.ProfileSpriteId));
  const file = fileById.get(String(sprite?.ImageFileId));
  const sourcePath = file && path.join(LOCAL_ASSET_DIR, file.AwsFilename || `${file.Id}.png`);
  const outputPath = path.join(SPRITE_DIR, `${character.ProfileSpriteId}.webp`);
  if (!sprite || !sourcePath || !fs.existsSync(sourcePath)) {
    console.warn(`No local profile image for ${character.CharacterDesignName} (${character.ProfileSpriteId})`);
    continue;
  }
  await sharp(sourcePath)
    .extract({ left: sprite.X || 0, top: sprite.Y || 0, width: sprite.Width, height: sprite.Height })
    .webp({ quality: 90, reductionEffort: 4 })
    .toFile(outputPath);
}

console.log(`Updated ${previousCharacters.length} -> ${characters.length} crew; added ${addedCharacters.map(({ CharacterDesignName }) => CharacterDesignName).join(', ')}.`);
