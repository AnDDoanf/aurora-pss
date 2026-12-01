---
title: "How to install AI"
order: 11
level: "beginner"
---

## AI basics {#ai-basics}

Everything in the game is controlled by AI (artificial intelligence), of course we can still adjust and coordinate the sailors, but AI is not only convenient but also helps us shape our fighting style.

### How to install AI {#how-to-install-ai}

At level 4, you have the CMD room, this room has a Capacity value and that is the number of AI commands you can place for your rooms or crew.

![PSS guide illustration 22](/guide-images/en/how-to-install-ai.png)

The number of AI command lines here is 2:

![PSS guide illustration 23](/guide-images/en/how-to-install-ai-2.png)

#### Read AI rules in priority order

The Shield Overcharger example shows how to read a room’s script. The conditions are on the left and the actions are on the right. The AI evaluates the numbered rows from top to bottom.

```ai-rules
Current Room On Cooldown => Set Zero Power
Your Ship Power Reduced > 25% => Set Zero Power
Enemy Cannon HP > 0% => Skip Next Power Action
Your Ship Shields > 75% => Set Power To 1
Enemy Cannon HP > 0% => Skip Next Power Action
Your Ship Has No Available Power => Set Power To 1
Your Ship Has Available Power => Increase Power By 1
Your Ship Shields > 75% => Skip Next Power Action
None => Increase Power By 1
None => Set Power To 1
```

The first two lines cut power during cooldown or after heavy power loss. If neither applies and the enemy cannon is still functional, line 3 can skip the one-power instruction on line 4. The later lines handle available power and provide fallbacks. **None** is an unconditional rule, so keep it below the conditions it would override. Power, targeting, and other action types can be decided in the same pass. [Official AI changes](https://blog.pixelstarships.com/2024/05/13/sneak-peak-v0-999-feature-update/)

Look up exact command names and requirements in the [Condition and Action List](/en/guide/ais/condition-action-list).
