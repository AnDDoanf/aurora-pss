---
title: "Crew Combat and Command Order"
order: 8
level: "beginner"
---

#### Starting positions and room slots

The **origin room** is where a crew member starts. The **current room** is where they are standing. The **target room** is where their current order sends them. A crew member can be in one room while targeting another.

Rooms have limited standing positions. Allies and enemies can occupy opposing positions in the same room. A crew member who reaches a position can contribute to room support, repair, or normal attacks as eligible. Keep an open route from the origin room to the target. Check doors, lifts, and how many crew you are sending into the same space.

![Opposing crew positions in a room](/guide-images/en/crew-combat-mechanics.png)

Treat a crowded room as a separate skill threat. Room-wide effects can reach crew who are still moving through the room even when the normal duel has yet to start. Pre-position defenders near likely entry points, and account for travel time and enemy control effects when boarding.

#### Command patterns

| Job | Starting position | Example target rules, in priority order |
| --- | --- | --- |
| Gunner | Inside the weapon room it supports. | Use the room as the origin. End with **None → Target Origin Room**. Add an emergency reassignment only if it is part of your plan. |
| Repairer | One short route away from the priority system. | **Origin Room HP < 100% → Target Origin Room** for a dedicated repairer. A roving repairer can use **Friendly Room HP ≤ 50% → Target Condition Room**, followed by **None → Target Origin Room**. |
| Anti-board defender | Near your teleporter, reactor, or likely landing room. | **Friendly Room Has Enemy Crew → Target Condition Room**, followed by **None → Target Origin Room**. Give stationary defenders an origin-room rule to keep them at the intended chokepoint. |
| Utility Crew | In the friendly room they support, or near a powered teleporter for an enemy-room assignment. | For friendly support, use **None → Target Origin Room** as the fallback and time **Use Special Power** separately. For a utility boarder, target the enemy room and hold the cast until arrival. Athletes trigger Team Spirit by attacking or repairing in the affected room. |
| Boarder | Near a powered teleporter with an open approach. | Target a chosen enemy room. A target on the enemy ship sends the crew via the teleporter when the route is available. Coordinate the lead crew’s arrival with the rest of the squad. |

Check opposing crew activity and first arrival in a replay. [Teleport and anti-teleport](/en/guide/rooms/teleport-and-anti-teleport) covers the boarding route.

#### Naming and command order

Crew seniority determines which eligible crew member acts first when several allies are ready to take the same action. The game sorts seniority by the crew member’s name in alphanumeric order. Use a Name Tag to change the name. The developer specifies that number characters rank above letters. [Official seniority changes](https://blog.pixelstarships.com/2022/10/31/introducing-the-galactic-council/)

If both **Z Repair** and **A Repair** have the same repair target rule and become eligible on the same tick, **Z Repair** has higher alphabetical priority and is processed first. Both may still respond if the condition remains true. To reserve a backup, give the second crew a lower HP threshold or a different target.

![Both repairers qualify for the same command on the same tick. Z Repair is processed before A Repair.](/guide-images/en/crew-combat-mechanics-command-order.webp)

Rule order also matters inside each crew’s AI. Put more specific rules before broad fallbacks. Travel distance, the current target, and the ability’s own requirements can change when each crew becomes eligible. Check the result in a test battle with both crew starting from the positions you intend to use.

#### When to use skills

![Two opposing crew in the same room with their HP visible](/guide-images/en/crew-combat-mechanics-2.png)

- **One boarder arrives first.** Save Critical Strike for the first enemy in the defended room. Use First Aid when your defender has lost enough HP to benefit and can survive until the cast.
- **Several enemies pile into a reactor.** Use Lethal Gas for area damage or Cryo Blast to buy time for nearby repairers. Give the defender a short route so they arrive while the enemies are still grouped.
- **A reactor is under focused fire.** Send the priority repairer first and reserve Urgent Repair until the room has lost meaningful HP. Put a second repairer on a lower threshold so your other systems stay staffed.
- **Your crew needs to cross a dangerous room.** Phase Shift protects the moving crew.

See [Skill activation and AI](/en/guide/crews/crew-skills) for separate targeting and casting rules. [Official crew and stasis changes](https://blog.pixelstarships.com/2024/04/09/galaxy-patch-notes-v0-998-16/)

#### Utility counterplay

| Enemy plan | Utility setup | Timing |
| --- | --- | --- |
| Opening burst into a key room | Start a **Stasis Shield** crew in the expected target room. | Cast just before the burst lands. Stasis also pauses the room’s output, so let it use an important activation first if the timing allows. A reactor in stasis stops supplying power. |
| Their cloak, boarding wave, or opening volley comes online first | Start a **Rush Command** crew in your Cloak Generator, Teleport (TPL), or Ion Cannon. | Rush while the room still has reload progress to gain. Use the earlier activation to cloak before the volley, get your boarders across before the enemy shuts down TPL, or fire Ion Cannon before their defensive cycle. |
| EMP shuts down your Cloak, TPL, or Ion Cannon | Field **three Athletes** to unlock **Team Spirit**. Assign an Athlete to the room you need back online. | An eligible attack or repair action in that room clears its debuffs, including EMP, on an **8-second cooldown**. Give the Athlete a way to repair the damaged room or fight an intruder there. An idle Athlete needs an eligible action to trigger the cleanse. |
| Enemy shield generator is about to recharge the shield in the opening exchange | Board the Shield Generator with **System Hack** or **Ultra Dismantle**. Focus your opening volley on the same window. | Use **System Hack** to hold the room’s reload while EMP lasts. Stored progress is retained, so stagger follow-up disables if you need to keep the room locked. Use **Ultra Dismantle** after your boarders or weapons soften the room to take it offline until the enemy repairs it. |

[Athletes trigger and cooldown](https://blog.pixelstarships.com/2025/06/18/galaxy-patch-notes-v0-999-25/) · [EMP and room progress](https://blog.pixelstarships.com/2025/04/15/galaxy-patch-notes-v0-999-20/)
