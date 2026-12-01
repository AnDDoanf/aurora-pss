---
title: "Crew Training and Gear Loadout"
order: 10
level: "beginner"
---

#### Training points and capacity

Use Gym and Academy exercises or training consumables to allocate points to the stats the crew uses. HP, ATK, RPR, ABL, STA, PLT, SCI, ENG, and WPN share one training budget. Check the selected crew’s capacity and current allocation in [Crew Training](/en/tools/training).

![Crew training bar](/guide-images/en/gear-loadout-training-bar.png)

Typical capacities run from 50 for Common through 100 for Special. Legendary has a 130-point default at 1.0. Individual designs can vary. The planner adds **6 TP** after one CRISPR and **10 TP total** after two. For example, a 90-point crew with two uses has **100 TP**. [Legendary training capacity](https://blog.pixelstarships.com/2026/10/16/sneak-peek-pixel-starships-1-0/) · [CRISPR upgrades](https://blog.pixelstarships.com/2024/05/13/sneak-peek-v0-999-feature-update/)

#### Pick a program

1. Choose the stat your job needs. A gunner usually starts with WPN, a roving repairer with RPR or STA, and an ability specialist with ABL.
2. Compare the program’s possible gains, duration, fatigue, and room requirements. A listed maximum is a possible roll. Programs with a guaranteed minimum award their primary stat first. [Minimum training guarantees](https://blog.pixelstarships.com/2022/01/08/galaxy-patch-notes-v0-988/)
3. Leave enough unspent TP for the main stat and let fatigue recover before another lengthy session. Use the [advanced training guide](/en/guide/crews/advanced-crew-training) for late-cap strategies and consumables.

#### Fatigue and diminishing gains

Repeated training raises fatigue, and gains on a heavily trained stat can become smaller as it approaches the crew’s cap. Check the program’s expected range and minimum guarantee before spending a rare consumable. Reserve enough capacity for the result you want.

![In-game fatigue indicators from rested to exhausted](/guide-images/en/gear-loadout-fatigue.png)

#### Equipment bonuses

Open [Gear Loadout](/en/inventory), add the crew member, and enter their training and equipment. Use the exact stats on your item copy, including rerolled bonuses. Each crew member has their own combination of head, body, legs, weapon, accessory, and pet slots.

An item contributes its main enhancement plus its rolled bonuses. Heroic gear can have one bonus roll and Legendary gear can have two. Version 1.0 caps the second Legendary roll at half the first roll’s cap. Keep fractional HP and Stamina gear values such as **+1.5 HP** or **+2.4 STA**. [Version 1.0 equipment changes](https://blog.pixelstarships.com/2026/11/12/version-1-0-is-now-available-galaxy-patch-notes-v1-0/)

#### Final-stat formula

In the planner, **base** is the crew design’s max-level stat. **TP** is the number of training points allocated to that stat. **Gear** is the sum of the item enhancements and rolls for the same stat.

| Stat | Calculation used by Gear Loadout |
| --- | --- |
| HP | Round `base × (1 + TP / 100)` to a whole HP value, then add the decimal gear bonuses. |
| ATK, RPR, ABL, PLT, SCI, ENG, WPN | Round `base × (1 + TP / 100)` to one decimal place, then add gear. |
| STA | Add the whole-number STA training points to the STA gear bonuses. The planner treats STA training as direct points. |
| FR | Add FR gear to the base fire resistance. FR has no training allocation in the planner. |

![Base HP 12 with 15 training points rounds to 14, then +1.5 HP from gear makes 15.5 HP.](/guide-images/en/gear-loadout-hp-example.webp)

**Examples.** Base HP 12 with 15 TP becomes `round(12 × 1.15) = 14`. Gear giving +1.5 HP makes **15.5 HP**. Base SCI 24 with 25 TP and +6.5 gear gives **36.5 SCI**. With 8 STA points and +2.4 STA gear, the total is **10.4 STA**.

For an ABL build, calculate the total first and then apply the [skill’s formula](/en/guide/crews/crew-skills). Base ABL 240 with 20 TP and +12 gear gives **300 ABL**, or **7.5 seconds** for a skill timed in frames at 40 frames per second.
