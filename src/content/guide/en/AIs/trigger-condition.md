---
title: "Trigger condition"
order: 12
level: "beginner"
---

### Trigger condition {#trigger-condition}

Each AI rule pairs a condition with an action. The game checks rows from top to bottom. **None** is always true, so it works as a fallback at the bottom of a list. The first eligible action of each type takes priority. Power, ammunition, and targeting are separate action types.

![In-game AI condition picker](/guide-images/en/trigger-condition.png)

#### Rule order

Turn the room off during its cooldown and restore power when it can work again.

```ai-rules
Current Room On Cooldown => Set Zero Power
None => Set Maximum Power
```

Reversing the order gives maximum power priority in every pass. The cooldown check loses its chance to set power.

```ai-rules
None => Set Maximum Power
Current Room On Cooldown => Set Zero Power
```

#### Basic missile room

These three rows set power, select the cheapest available ammunition, and target a valid random enemy room in the same pass.

```ai-rules
None => Set Maximum Power
None => Set Cheapest Items
None => Target Random Enemy Room
```

#### Prioritize enemy missile rooms

Line 3 checks whether any enemy missile room still has HP. Line 4 takes over when no eligible missile room remains.

```ai-rules
None => Set Maximum Power
None => Set Cheapest Items
Enemy Missile Room HP > 0% => Target Enemy Missile Room
None => Target Random Enemy Room
```

#### Switch targets after hull damage

The missile room targets a valid random enemy room at full hull HP. Once your ship drops below its starting HP, line 3 prioritizes an enemy missile room when one is eligible. Line 4 is the fallback.

```ai-rules
None => Set Maximum Power
None => Set Cheapest Items
Your Ship HP < 100% => Target Enemy Missile Room
None => Target Random Enemy Room
```

See the [Condition and Action List](/en/guide/ais/condition-action-list) for game API labels and requirements.

#### Current condition groups

Research and later patches added conditions beyond the original HP and room-presence checks:

- **Ship:** shields, available power, crew presence, and ship side.
- **Room:** HP, EMP, assigned power, reload, queue state, queued crew, and collective **all rooms** checks.
- **Crew:** HP, stamina, combat, healing, queue, destination arrival, and current ship.
- **Ammunition:** selected ammo, ammo count, depleted/reloading state, active missiles, and charge-weapon ammo.
- **Craft:** friendly or enemy counts, separated into assault, defensive, and default craft.
- **Status and targets:** target-room type, superweapons, Bridge, freeze, weaken, vulnerability, suppression, poison, and healing.

Availability depends on research and the selected room or entity. Invalid checks are hidden when the entity has no matching power, target, ammunition, or queue property.

Sources: [V0.999](https://blog.pixelstarships.com/2024/05/16/galaxy-patch-notes-v0-999/), [V0.999.20](https://blog.pixelstarships.com/2025/04/15/galaxy-patch-notes-v0-999-20/), [V0.999.50](https://blog.pixelstarships.com/2026/04/10/galaxy-patch-notes-v0-999-50/), and [V0.999.57](https://blog.pixelstarships.com/2026/07/06/galaxy-patch-notes-v0-999-57/).
