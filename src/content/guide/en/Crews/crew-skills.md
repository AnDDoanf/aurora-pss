---
title: "Crew Skills and AI"
order: 5
level: "beginner"
---

A crew member with a special ability unlocks it at level 10 and ordinarily gets one use per ship battle. Firewalk is a passive exception. ABL below means the final ability stat after training and gear. A timed skill that uses frames has a base duration of **ABL ÷ 40 seconds**. An instant skill instead uses ABL for its amount.

#### Damage and disruption

| Skill | When to trigger it | Effect and ABL | Useful against |
| --- | --- | --- | --- |
| Critical Strike | An eligible enemy crew member is in the room. | Instantly deals about **ABL damage** to one enemy crew member before applicable modifiers. | A lone boarder or a key defender. |
| Lethal Gas, formerly Poison Gas | Enemy crew are in the room. | Instantly deals about **ABL damage per eligible enemy crew member** in the room before modifiers. | Several boarders or repairers grouped together. |
| Cryo Blast / Freeze | Enemies enter the caster’s room. | Freezes eligible enemy crew in the room for **ABL ÷ 40 seconds** before resistance or other effects. | Buying time for reinforcements or keeping defenders from acting. |
| Ultra Dismantle | Caster reaches the chosen enemy room. | Instantly deals **ABL-scale system damage** to the room. | Disabling a damaged reactor or another critical system. |
| System Hack | Caster reaches an enemy room that can be disabled. | Applies EMP for **ABL ÷ 40 seconds** before modifiers. | Delaying a key shield, weapon, or teleporter cycle. |
| Arson | Caster reaches an enemy room where fire can take hold. | Starts a fire with a base duration of **ABL ÷ 40 seconds**. Fire damage depends on the target and fire mechanics. | Pulling repairers away from other rooms. |
| Firewalk | Passively triggers when the crew moves through rooms that can catch fire. | Sets fires with a base duration of **ABL ÷ 40 seconds per affected room**. | Spreading fire while crossing the enemy ship. |

#### Healing, timing, and protection

| Skill | When to trigger it | Effect and ABL | Useful when |
| --- | --- | --- | --- |
| First Aid | The caster is injured. | Instantly restores up to **ABL HP** to the caster, capped by missing HP. | A lone defender needs to survive the next attack. |
| Healing Rain | Friendly crew are gathered in the room and need healing. | Instantly restores up to **ABL HP per eligible ally** in the room, capped by missing HP. | Several allies are injured together. |
| Urgent Repair | The caster is in a friendly room that needs repair. | Instantly restores up to **ABL room HP**. Hull 14 also adds temporary reinforcement of up to **ABL ÷ 4 HP**. | A key reactor, shield, or weapon is close to going down. |
| Rush Command | The caster is inside a friendly room that can charge and still has reload progress to gain. | Adds **(1 + ABL ÷ 50) ÷ room max power** of a reload cycle instantly, up to the progress still needed. | Getting the next shot or teleport charge ready earlier. |
| Bloodlust | The caster is about to fight or repair continuously. | Doubles normal attack and repair action speed for **ABL ÷ 40 seconds**. | A sustained duel or a room under repeated damage. |
| Phase Shift | The caster needs protection while moving or fighting. | Protects the caster from targeting and status effects for **ABL ÷ 40 seconds**. | Crossing a dangerous room or staying alive through a burst. |
| Stasis Shield | A friendly room needs immediate protection. | Temporarily shields the room for **ABL ÷ 40 seconds** and pauses its operation. A reactor in stasis stops supplying power. | Surviving focused fire when you can spare the room’s output. |

**Worked examples.** ABL 240 gives a timed skill a nominal **6 seconds**. Rush with ABL 100 in a room with max power 4 adds **75%** of a full reload cycle. Urgent Repair at ABL 12 can add up to **3 temporary room HP** after the repair effect.

#### Droid-only effects

Assassin Droids apply a timed poison effect. Their ABL is a duration parameter, so use **ABL ÷ 40 seconds** as the base before resistance and other modifiers. Kamikaze Droids self-destruct when their built-in HP trigger is met. V0.999.57 raised that trigger to **50% HP**. Their ABL is a damage parameter. Read the selected droid’s scope and damage in its ability panel. [Droid balance changes](https://blog.pixelstarships.com/2026/07/06/galaxy-patch-notes-v0-999-57/) · [Poison resistance](https://blog.pixelstarships.com/2026/08/17/galaxy-patch-notes-v0-999-60/)

[Official Rush formula](https://blog.pixelstarships.com/2024/03/15/galaxy-community-update-8/) · [Hull 14 skill changes](https://blog.pixelstarships.com/2026/06/17/hull-14-major-update-patch-notes-v0-999-55/) · [Stasis and reactor power](https://blog.pixelstarships.com/2024/04/09/galaxy-patch-notes-v0-998-16/)

#### Skill activation and AI

Set a movement rule to get crew into the intended room. Add a separate **Use Special Power** rule for the moment you want the cast. The skill still needs an eligible target and an available use. In ship battles, manually double-tap the crew to request its skill when eligible. Certain self-targeted skills can be requested while moving. [First Aid and Phase Shift activation](https://blog.pixelstarships.com/2020/10/01/galaxy-patch-notes-v0-961/)

```ai-rules
Current Room Has Enemy Crew => Use Special Power
None => Target Origin Room
```

| Goal | Target choice | Special power rule |
| --- | --- | --- |
| Stop a boarding crew | Hold a defended room or go to the friendly room being boarded. | **Current Room Has Enemy Crew → Use Special Power** for Critical Strike, Lethal Gas, or Freeze. |
| Save a key room | Send the Urgent Repair crew to the room that needs support. | Use a damaged-current-room condition, then **Use Special Power**. Pick a threshold that leaves time to arrive. |
| Time a burst | Start the Rush crew inside the intended friendly room. | Use **Use Special Power** when the room has progress left to gain and you want its next activation. |
| Keep a defender alive | Hold the room it is defending. | **Current HP ≤ 50% → Use Special Power** is a starting point for First Aid. Adjust the threshold for the enemy’s burst damage. |

Put narrower conditions above broad fallbacks. If two allies can cast at the same time, use [Naming and command order](/en/guide/crews/crew-combat-mechanics) to decide which goes first. Give the backup a stricter trigger if you need to save its cast.

#### Check the replay

Compare the timestamp when the condition became true, when crew reached the room, and when the skill fired. If a cast was late, shorten the path or move the crew’s origin. If it fired early, tighten the trigger.
