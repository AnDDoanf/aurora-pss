import React, { useState } from 'react';
import { Plus, Trash2, Zap, Sword, Crosshair, Sparkles, Package } from 'lucide-react';
import { calculateWeaponMetrics } from '../utils/capacityCalculations';
import { useTranslation } from '../../../i18n/useTranslation';
import { SpriteFrame } from '../../../components/ui/SpriteFrame';
import { projectileShieldDamage, projectileTracking, usesMissileTracking } from '../../../utils/projectileStats';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Dropdown } from '../../../components/ui/Dropdown';
import { Input } from '../../../components/ui/Input';
import { Text } from '../../../components/ui/Text';

export function WeaponConfigurator({
  weapons = [],
  allRooms = [],
  allMissiles = [],
  allCrafts = [],
  bonusStats = {},
  customBonuses = [],
  duration = null,
  onAddWeapon,
  onUpdateWeapon,
  onRemoveWeapon
}) {
  const { t } = useTranslation();
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [selectedRoomName, setSelectedRoomName] = useState('');

  // Filter available weapon room designs from normalized rooms
  const weaponRoomOptions = allRooms.filter(r => {
    const rawType = (r.type || '').toLowerCase();
    const catType = (r.category || '').toLowerCase();
    return (
      rawType.includes('laser') ||
      rawType.includes('cannon') ||
      rawType.includes('missile') ||
      rawType.includes('hangar') ||
      rawType.includes('super') ||
      rawType.includes('emp') ||
      rawType.includes('photon') ||
      rawType.includes('torpedo') ||
      rawType.includes('plasma') ||
      rawType.includes('rail') ||
      rawType.includes('ion') ||
      rawType.includes('droid') ||
      rawType.includes('weapon') ||
      catType.includes('weapon') ||
      catType.includes('offense')
    );
  });

  const handleAddSelectedRoom = () => {
    if (!selectedRoomName) return;
    const room = allRooms.find(r => r.name === selectedRoomName || r.rootId === Number(selectedRoomName));
    if (!room) return;

    const levels = room.levels || [room];
    const topLevel = levels[levels.length - 1] || levels[0];
    const raw = topLevel.raw || topLevel;

    const maxPwr = topLevel.powerRequested || raw.MaxSystemPower || 3;

    const newWeapon = {
      id: `w-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      roomId: room.rootId || room.id,
      roomName: room.name,
      level: topLevel.level || levels.length || 1,
      assignedPower: maxPwr,
      maxPower: maxPwr,
      count: 1,
      craftCount: 1,
      bonusStat: 0,
      haste: 0,
      applySymphony: false,
      symphonyShots: 5,
      symphonyBoost: 25,
      baseStats: {
        ReloadTime: raw.ReloadTime || topLevel.cooldown || 120,
        CooldownTime: raw.CooldownTime || 0,
        ActivationDelay: raw.ActivationDelay || 0,
        Volley: raw.MissileDesign?.Volley || raw.Volley || 1,
        VolleyDelay: raw.VolleyDelay || raw.MissileDesign?.VolleyDelay || 0,
        SystemDamage: raw.MissileDesign?.SystemDamage || 0,
        ShieldDamage: raw.MissileDesign?.ShieldDamage || 0,
        MissileType: raw.MissileDesign?.MissileType,
        CharacterDamage: raw.MissileDesign?.CharacterDamage || 0,
        HullDamage: raw.MissileDesign?.HullDamage || 0,
        DirectSystemDamage: raw.MissileDesign?.DirectSystemDamage || 0,
        RoomType: raw.RoomType || room.type
      },
      selectedAmmo: null,
      selectedCraft: null
    };

    onAddWeapon(newWeapon);
    setSelectedRoomName('');
    setShowRoomPicker(false);
  };

  return (
    <Card variant="raised" className="p-4 space-y-4 backdrop-blur-sm">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/20">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-md bg-rose-950/80 text-rose-400">
            <Sword className="h-4 w-4" />
          </div>
          <div>
            <Text variant="unstyled" as="h3" className="text-sm font-extrabold text-slate-100 uppercase tracking-wider">
              {t('pages.capacity.weaponRoomsTitle')}
            </Text>
            <Text variant="unstyled" as="p" className="text-[11px] text-slate-400">
              {t('pages.capacity.weaponRoomsDescription')}
            </Text>
          </div>
        </div>

        <Button variant="primary" size="compact"
          onClick={() => setShowRoomPicker(!showRoomPicker)}
          className="flex items-center space-x-1.5 text-xs font-semibold transition-all shadow-sm"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{t('pages.capacity.addWeapon')}</span>
        </Button>
      </div>

      {/* Room Picker Drawer */}
      {showRoomPicker && (
        <Card variant="unstyled" className="bg-slate-950/90 p-3 rounded-lg space-y-3 shadow-inner">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-300">{t('pages.capacity.selectWeapon')}</span>
            <Button variant="ghost" onClick={() => setShowRoomPicker(false)} className="text-xs">{t('pages.capacity.close')}</Button>
          </div>

          <div className="flex items-center gap-2">
            <Dropdown variant="unstyled"
              value={selectedRoomName}
              onChange={(e) => setSelectedRoomName(e.target.value)}
              className="flex-1 bg-slate-900 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
            >
              <option value="">{t('pages.capacity.chooseWeapon')}</option>
              {weaponRoomOptions.map(r => (
                <option key={r.name} value={r.name}>
                  {r.name} ({r.type || 'Weapon'})
                </option>
              ))}
            </Dropdown>

            <Button variant="primary" size="large"
              disabled={!selectedRoomName}
              onClick={handleAddSelectedRoom}
              className="disabled:opacity-50 text-xs font-bold transition-all"
            >
              {t('pages.capacity.addRoom')}
            </Button>
          </div>
        </Card>
      )}

      {/* Weapons Table - Each Room a Row */}
      {weapons.length === 0 ? (
        <div className="text-center py-8 text-xs text-slate-500 rounded-lg bg-slate-950/40">
          {t('pages.capacity.noWeapons')}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg bg-slate-950/60 scrollbar-thin">
          <table className="w-full text-left text-xs font-mono border-collapse whitespace-nowrap">
            <thead className="bg-slate-950 text-slate-400 text-[10px] uppercase border-b border-slate-800/30">
              <tr>
                <th className="p-3 min-w-[170px]">{t('pages.capacity.roomDesign')}</th>
                <th className="p-3 w-20">{t('pages.capacity.level')}</th>
                <th className="p-3 min-w-[130px]">{t('pages.capacity.power')}</th>
                <th className="p-3 w-14">{t('pages.capacity.quantity')}</th>
                <th className="p-3 w-20 text-rose-400">{t('pages.capacity.weaponPercent')}</th>
                <th className="p-3 w-20 text-amber-400">{t('pages.capacity.hastePercent')}</th>
                <th className="p-3 min-w-[180px]">{t('pages.capacity.ammoCraft')}</th>
                <th className="p-3 min-w-[140px]">{t('pages.capacity.symphony')}</th>
                <th className="p-3 min-w-[140px]">{t('pages.capacity.baseStats')}</th>
                <th className="p-3 min-w-[100px]">{t('pages.capacity.shotsSecond')}</th>
                <th className="p-3 text-right w-12">{t('pages.capacity.deleteShort')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/20">
              {weapons.map((w, idx) => {
                const metrics = calculateWeaponMetrics(w, bonusStats, customBonuses, duration);
                const matchedRoom = allRooms.find(r => r.name === w.roomName) || allRooms.find(r => r.rootId === w.roomId) || allRooms[0];
                const rawLevels = matchedRoom?.levels || [];

                // Deduplicate levels numerically
                const uniqueLevelsMap = new Map();
                rawLevels.forEach(l => {
                  if (l.level && !uniqueLevelsMap.has(l.level)) {
                    uniqueLevelsMap.set(l.level, l);
                  }
                });
                const uniqueLevels = Array.from(uniqueLevelsMap.values()).sort((a, b) => a.level - b.level);

                const roomTypeLower = (w.baseStats?.RoomType || w.roomName || '').toLowerCase();
                const isHangar = roomTypeLower.includes('hangar') || roomTypeLower.includes('carrier');

                const targetLvlObj = uniqueLevels.find(l => l.level === w.level) || uniqueLevels[uniqueLevels.length - 1] || uniqueLevels[0];
                const roomSpriteId = targetLvlObj?.imageSpriteId || targetLvlObj?.raw?.ImageSpriteId || matchedRoom?.raw?.ImageSpriteId || matchedRoom?.imageSpriteId;

                return (
                  <tr key={w.id || idx} className="hover:bg-slate-900/60 transition-colors">
                    {/* Room Design (Clean Name + Room Sprite Asset) */}
                    <td className="p-3 font-sans">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 rounded bg-slate-900/80 flex items-center justify-center shrink-0 relative overflow-hidden">
                          {roomSpriteId ? (
                            <SpriteFrame spriteId={roomSpriteId} alt={w.roomName} size="xs" borderless className="h-7 w-7 object-contain bg-transparent shrink-0" />
                          ) : (
                            <Crosshair className="h-3.5 w-3.5 text-rose-400" />
                          )}
                          {w.applySymphony && (
                            <Sparkles className="h-2.5 w-2.5 text-amber-400 absolute -top-0.5 -right-0.5" />
                          )}
                        </div>
                        <div className="font-bold text-xs text-slate-100 truncate max-w-[150px]" title={w.roomName}>
                          {w.roomName}
                        </div>
                      </div>
                    </td>

                    {/* Room Level Selector */}
                    <td className="p-3">
                      {uniqueLevels.length > 0 ? (
                        <Dropdown variant="unstyled"
                          value={w.level}
                          onChange={(e) => {
                            const newLv = Number(e.target.value);
                            const targetLvlData = uniqueLevels.find(l => l.level === newLv) || uniqueLevels[0];
                            const raw = targetLvlData.raw || targetLvlData;
                            onUpdateWeapon(w.id, {
                              level: newLv,
                              maxPower: targetLvlData.powerRequested || raw.MaxSystemPower || 3,
                              assignedPower: Math.min(w.assignedPower, targetLvlData.powerRequested || raw.MaxSystemPower || 3),
                              baseStats: {
                                ...w.baseStats,
                                ReloadTime: raw.ReloadTime || targetLvlData.cooldown || 120,
                                CooldownTime: raw.CooldownTime || targetLvlData.CooldownTime || 0,
                                ActivationDelay: raw.ActivationDelay || targetLvlData.ActivationDelay || 0,
                                Volley: raw.MissileDesign?.Volley || raw.Volley || 1,
                                VolleyDelay: raw.VolleyDelay || targetLvlData.VolleyDelay || raw.MissileDesign?.VolleyDelay || 0,
                                SystemDamage: raw.MissileDesign?.SystemDamage || 0,
                                ShieldDamage: raw.MissileDesign?.ShieldDamage || 0,
                                MissileType: raw.MissileDesign?.MissileType,
                                CharacterDamage: raw.MissileDesign?.CharacterDamage || 0,
                                HullDamage: raw.MissileDesign?.HullDamage || 0,
                                DirectSystemDamage: raw.MissileDesign?.DirectSystemDamage || 0,
                              }
                            });
                          }}
                          className="bg-slate-900 text-indigo-300 font-bold rounded px-1.5 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                        >
                          {uniqueLevels.map(l => (
                            <option key={l.level} value={l.level}>Lv {l.level}</option>
                          ))}
                        </Dropdown>
                      ) : (
                        <span className="text-xs font-bold text-indigo-300 font-mono">Lv {w.level}</span>
                      )}
                    </td>

                    {/* Power Allocation Slider */}
                    <td className="p-3">
                      <div className="flex items-center space-x-1.5 text-xs">
                        <Zap className={`h-3.5 w-3.5 ${w.assignedPower > 0 ? 'text-amber-400 fill-amber-400/20' : 'text-slate-600'}`} />
                        <span className="text-slate-300 text-[10px] min-w-[36px]">{w.assignedPower}/{w.maxPower}</span>
                        <Input variant="unstyled"
                          type="range"
                          min="0"
                          max={w.maxPower}
                          value={w.assignedPower}
                          onChange={(e) => onUpdateWeapon(w.id, { assignedPower: Number(e.target.value) })}
                          className="w-16 accent-indigo-500 cursor-pointer"
                        />
                      </div>
                    </td>

                    {/* Quantity */}
                    <td className="p-3">
                      <Input variant="unstyled"
                        type="number"
                        min="1"
                        max="10"
                        value={w.count}
                        onChange={(e) => onUpdateWeapon(w.id, { count: Math.max(1, Number(e.target.value)) })}
                        className="w-10 bg-slate-900 text-slate-200 text-center rounded py-0.5 text-xs focus:outline-none font-mono"
                      />
                    </td>

                    {/* Room Weapon Stat Bonus (%) */}
                    <td className="p-3">
                      <Input variant="unstyled"
                        type="number"
                        placeholder="0%"
                        value={w.bonusStat || ''}
                        onChange={(e) => onUpdateWeapon(w.id, { bonusStat: Number(e.target.value) })}
                        className="w-16 bg-slate-950 text-rose-400 font-bold rounded px-1.5 py-0.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
                      />
                    </td>

                    {/* Room Haste Boost (%) */}
                    <td className="p-3">
                      <Input variant="unstyled"
                        type="number"
                        placeholder="0%"
                        value={w.haste || ''}
                        onChange={(e) => onUpdateWeapon(w.id, { haste: Number(e.target.value) })}
                        className="w-16 bg-slate-950 text-amber-400 font-bold rounded px-1.5 py-0.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                      />
                    </td>

                    {/* Ammo / Hangar Craft Selector */}
                    <td className="p-3 font-sans">
                      {isHangar ? (
                        <div className="space-y-1">
                          <Dropdown variant="table"
                            value={w.selectedCraft?.CraftDesignId || ''}
                            onChange={(e) => {
                              const craft = allCrafts.find(c => c.CraftDesignId === Number(e.target.value)) || null;
                              onUpdateWeapon(w.id, { selectedCraft: craft });
                            }}
                            className="w-full"
                          >
                            <option value="">-- Choose Hangar Craft --</option>
                            {allCrafts.map(c => (
                              <option key={c.CraftDesignId} value={c.CraftDesignId}>
                                {c.CraftName} (Rld:{(c.Reload / 40).toFixed(1)}s)
                              </option>
                            ))}
                          </Dropdown>

                          {/* Carrier Craft Count */}
                          <div className="flex items-center space-x-1 text-[10px] font-mono">
                            <span className="text-slate-400">{t('pages.capacity.craftQuantity')}</span>
                            <Input variant="unstyled"
                              type="number"
                              min="1"
                              max="12"
                              value={w.craftCount || 1}
                              onChange={(e) => onUpdateWeapon(w.id, { craftCount: Math.max(1, Number(e.target.value)) })}
                              className="w-10 bg-slate-950 text-indigo-300 text-center rounded py-0.2 font-bold focus:outline-none"
                            />
                          </div>
                        </div>
                      ) : (
                        <Dropdown variant="table"
                          value={w.selectedAmmo?.MissileDesignId || ''}
                          onChange={(e) => {
                            const ammo = allMissiles.find(m => m.MissileDesignId === Number(e.target.value)) || null;
                            onUpdateWeapon(w.id, { selectedAmmo: ammo });
                          }}
                          className="w-full max-w-[190px] truncate"
                        >
                          <option value="">-- Built-in Ammo --</option>
                          {allMissiles.map(m => (
                            <option key={m.MissileDesignId} value={m.MissileDesignId}>
                              {m.MissileDesignName} ({t('pages.guide.dps.damage.system')} {m.SystemDamage} | {usesMissileTracking(m)
                                ? `${t('pages.guide.dps.tracking')} ${projectileTracking(m)}`
                                : `${t('pages.guide.dps.damage.shield')} ${projectileShieldDamage(m)}`} | {t('pages.guide.dps.damage.hull')} {m.HullDamage})
                            </option>
                          ))}
                        </Dropdown>
                      )}
                    </td>

                    {/* Apply Symphony (+25% power on first N shots) */}
                    <td className="p-3">
                      <div className="flex items-center space-x-1.5">
                        <Input variant="unstyled"
                          type="checkbox"
                          id={`row-sym-${w.id}`}
                          checked={w.applySymphony || false}
                          onChange={(e) => onUpdateWeapon(w.id, { applySymphony: e.target.checked })}
                          className="h-3.5 w-3.5 accent-amber-500 rounded cursor-pointer"
                        />
                        <label htmlFor={`row-sym-${w.id}`} className="text-xs font-sans text-amber-300 font-semibold cursor-pointer">
                          Symphony
                        </label>
                        {w.applySymphony && (
                          <Dropdown variant="unstyled"
                            value={w.symphonyShots || 5}
                            onChange={(e) => onUpdateWeapon(w.id, { symphonyShots: Number(e.target.value) })}
                            className="bg-slate-900 border border-amber-500/50 text-amber-300 font-bold text-[10px] rounded px-1 py-0.5 focus:outline-none font-mono"
                          >
                            <option value="3">3 shots</option>
                            <option value="4">4 shots</option>
                            <option value="5">5 shots</option>
                          </Dropdown>
                        )}
                      </div>
                    </td>

                    {/* API Derived Base Stats */}
                    <td className="p-3">
                      <div className="text-[10px] text-slate-300 space-y-0.5 font-mono">
                        {w.baseStats?.CooldownTime >= 160 && (
                          <div className="text-amber-400 font-bold">
                            Cooldown: {(w.baseStats.CooldownTime / 40).toFixed(1)}s
                          </div>
                        )}
                        <div>
                          Rld: <span className="font-bold text-sky-400">{metrics.effectiveReloadSec ? `${metrics.effectiveReloadSec.toFixed(2)}s` : 'OFF'}</span>
                          {metrics.totalCycleSec > metrics.effectiveReloadSec && (
                            <span className="text-slate-400 text-[9px] ml-1">(Cycle:{metrics.totalCycleSec.toFixed(2)}s)</span>
                          )}
                        </div>
                        <div className="text-slate-400">
                          Volley: <span className="text-amber-300 font-bold">{metrics.volley}</span>
                          {metrics.volleyDelaySec > 0 && (
                            <span className="text-slate-400 text-[9px] ml-1">(Dly:{metrics.volleyDelaySec.toFixed(2)}s)</span>
                          )}
                        </div>
                        <div className="text-slate-400">
                          Sys:<span className="text-orange-400 font-bold">{metrics.sysDmg.toFixed(1)}</span> · Shd:<span className="text-sky-400 font-bold">{metrics.shieldDmg.toFixed(1)}</span> · Hull:<span className="text-rose-400 font-bold">{metrics.hullDmg.toFixed(1)}</span>
                        </div>
                      </div>
                    </td>

                    {/* Shots per Second Output */}
                    <td className="p-3">
                      <div className="font-bold text-amber-400 text-xs">
                        {metrics.shotsPerSec.toFixed(2)}/s
                      </div>
                      <div className="text-[9px] text-slate-400">
                        Sys: {(metrics.systemDmgRate).toFixed(1)}/s
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="p-3 text-right">
                      <Button variant="remove"
                        onClick={() => onRemoveWeapon(w.id)}
                        className="p-1 transition-colors"
                        title={t('pages.capacity.removeWeapon')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
