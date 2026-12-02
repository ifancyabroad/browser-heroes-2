# Browser Heroes - Combat Design

## 1. Combat Goals

Combat should be deterministic, readable, low-friction, and strategically expressive.

The intended feel is fast tactical RPG combat. Basic attacks should remain easy to understand, while skills, items, conditions, and enemy behavior add decision depth over time.

Combat should support:

- short decision cycles
- clear combatant state
- readable logs
- deterministic replay
- build synergy discovery
- meaningful variation from seeded randomness

## 2. Current Combat Model

Combat consists of one hero against one enemy, with:

- no positioning system
- no movement system
- no simultaneous action selection
- player-initiated action rounds
- deterministic enemy response during the same resolved round

The player acts through basic attacks, skills, potions, or skipped turns. Surviving enemies respond with a basic attack or an available skill selected according to their tactic.

## 3. Combatants

Combatants are derived from hero, enemy, item, skill, and feat content.

Combatants expose:

- current and maximum HP
- six core attributes
- derived combat stats
- saving throw proficiencies
- basic attack data
- active skills
- passive feat IDs
- equipment-derived modifiers
- active temporary effects
- combat log state

The exact stored shape belongs to code, not this document.

## 4. Attributes, Proficiencies, and Dice

Combat uses six attributes:

- strength
- dexterity
- constitution
- intelligence
- wisdom
- charisma

Attributes and proficiencies influence attacks, saves, damage, mitigation, health, class identity, and enemy identity.

Combat dice and action selection consume seeded RNG from run state. Identical state plus identical
action should produce identical outcomes. Encounter and progression selection instead use stable
context-derived randomness so different combat decisions do not shift later opportunities.

Dice may be used for:

- D20 checks
- attack resolution
- saving throws
- hit dice
- damage rolls
- effect rolls
- random combatant action selection

This document intentionally avoids exact formulas and tuning values.

## 5. Player Combat Round

Combat resolution is round-based from the player's perspective:

1. The player submits a basic attack, skill, potion, or skip-turn action.
2. The engine validates the action and selects the enemy's intended action from round-start state.
3. A combatant with haste acts first unless both have it. Otherwise effective Initiative determines action order; ties favour the hero. Changes during resolution affect the next round.
4. Each combatant acts in that order, unless death ends combat, stun prevents the action, or invisibility makes its target unavailable. If the hero becomes silenced before a selected skill resolves, a basic attack replaces it when its target is available. Interrupted skills and potions consume no resources.
5. After each action or skipped turn, that combatant's active effects advance and combat status is checked. Existing effect-duration rules apply.
6. Victory applies rewards once; defeat ends the run. Otherwise the round advances and the engine awaits the next player action.

## 6. Valid Actions

Engine-supported actions include:

- basic attack while combat is active and the enemy can be targeted
- skill use while combat is active, the hero knows the skill, the skill has uses remaining if limited, and the hero is not silenced
- potion use while combat is active, the hero can act, the potion remains in inventory, and its target is available
- skip turn while combat is active
- continue to next combat after victory
- return to town after victory, or escape during active combat while invisible and not stunned
- select a pending boss reward when required
- complete pending level-up choices when required

If the hero is stunned, skip turn is the only available combat action. Silence prevents skill use but does not itself prevent basic attacks, potions, or skipping the turn.

Only the engine decides whether an action is valid for the current run state.

## 7. Damage and Mitigation

Damage follows this conceptual flow:

```text
Base roll or value
-> offensive modifiers
-> incoming damage modifiers
-> defender affinity
-> final outcome
```

Damage may derive from weapons, skills, attributes, proficiencies, feats, items, and temporary effects.

Every damage component has a damage type and class, and may also have an attack range. Damage type
describes the harm dealt, such as slashing, fire, or necrotic. Damage class describes its source as
physical, magical, or other. Attack range describes delivery as melee or ranged; effects without a
meaningful delivery range leave it unspecified.

Basic attacks use their weapon or enemy-authored damage class and range. Skills that resolve a
weapon attack inherit that basic-attack profile unless they explicitly override it. Independent
damage components, including attack riders, retain their own authored class and range rather than
implicitly inheriting the triggering attack's range.

Outgoing and incoming damage modifiers may filter by type, class, range, or a combination. When a
modifier supplies more than one filter, the damage must match all of them. An unspecified filter
matches any value, while a melee or ranged modifier does not affect damage whose range is
unspecified.

Incoming damage modifiers and affinities may increase, reduce, or prevent damage. They may derive from attributes, feats, items, saving throws, and temporary effects. Armour class instead affects whether attacks hit.

Damage affinities include normal, resistant, immune, and vulnerable outcomes. Resistance and vulnerability for the same damage type cancel each other out, while immunity still prevents damage. Combat logs should make important outcomes understandable.

## 8. Skills and Consumables

Skills are active combat abilities. Consumables provide limited-use recovery, combat, or utility effects.

Skills can belong to any combatant, be gained through progression, and consume limited charges. Potions provide healing, damage, haste, or invisibility. Using a potion consumes one from inventory, logs the outcome, and completes the normal player round. Healing potions restore a percentage of maximum HP adjusted by healing modifiers.

Skills and consumables should have:

- clear targets
- readable outcomes
- explicit usage limits where applicable
- deterministic resolution
- log entries that explain what happened

Supported skill effect types include explicit attacks, weapon attacks, saving throw groups, direct damage, healing, status application, temporary stat modifiers, temporary healing multipliers, temporary roll modifiers, temporary outgoing damage modifiers, temporary incoming damage modifiers, temporary damage affinity modifiers, damage over time, healing over time, and shields.

An attack rolls once for its damage and on-hit/on-critical riders. A miss skips that attack's
consequences without cancelling later effects in the skill. A saving throw can govern several
effects; a successful save prevents them or halves immediate damage, as authored.

Each weapon-attack effect follows the basic attack sequence: primary hand, then off hand if equipped
and the target survives. Each hand rolls independently and triggers its own weapon and applicable
feat riders. The off hand receives no attribute damage bonus. Enhancements attached to the skill's
weapon-attack effect apply only to the primary hand; the off hand remains an ordinary attack.
Skills with multiple weapon-attack effects repeat this sequence for each effect.

Rider damage temporarily uses normal dice to preserve existing balance; on-critical riders still
trigger on critical hits. Primary attack damage retains critical scaling. Skills resolve their effects
in authored order and complete even after lethal damage, including self-damage.

## 9. Feats and Passive Modifiers

Feats are passive build features and are not selected as combat actions.

Passive modifiers may affect attributes, combat stats, damage, mitigation, affinities, or other derived outcomes.

Passive effects should remain visible through derived state, combat logs, or clear outcomes. Hidden exceptions should be avoided.

Equipment, affixes, and feats can grant passive traits: binary gameplay properties that apply while
at least one source grants them. Traits affect combat rules rather than adding numeric bonuses.
Multiple sources granting the same trait do not stack; losing one source does not remove a trait
that another source still grants.

## 10. Active Effects and Conditions

Active effects are buffs, debuffs, conditions, shields, or recurring effects tracked on combatants. An effect has either a turn duration or a battle duration.

Effects define duration and expiration through explicit combat state. Reapplying an effect from the same source updates the active effect instance rather than relying on hidden stacking behavior.

Turn-duration effects advance after the affected combatant's action or skipped turn. Damage-over-time and healing-over-time effects trigger during that advancement before turn durations are decremented and expired effects are logged.

Battle-duration effects remain active for the whole battle in which they are applied. That battle counts toward their duration. After victory, continuing directly advances their duration and carries surviving effects on the hero into the next combat; returning to town clears all active effects. Effects on a defeated enemy do not carry forward. Effect-specific limits such as shield strength and roll-modifier charges can still end a battle-duration effect early.

Current statuses are `stunned`, `silenced`, `haste`, and `invisible`. Stun prevents acting. Silence prevents skill use. Haste gives priority in turn order. Invisibility prevents opponents from targeting the affected combatant. Statuses and other active effects should remain understandable through visible state and combat logs.

Temporary roll modifiers can grant advantage or disadvantage on the affected combatant's own attack rolls or saving throws. Saving-throw modifiers may be limited to one attribute. Advantage rolls two D20s and uses the higher result, disadvantage uses the lower result, and having both resolves as a normal single roll regardless of how many sources provide either mode.

Roll modifiers may have a limited number of charges as well as a duration. A matching attack roll or saving throw consumes one charge, and the modifier expires when its final charge is consumed or its duration ends. Modifiers without charges apply to every matching roll until their duration ends. Modifiers can also force an attack to hit, miss, or critically hit, or force a saving throw to succeed or fail, with or without a charge limit. Conflicting forced success and failure outcomes cancel, while a forced critical hit includes a successful hit. Each hand of a weapon attack and each attack in a multi-attack skill resolves its own roll.

Newly applied effects do not advance on the action that applies them. A self-targeted effect lasting 3 turns therefore remains active for the user's next 3 actions or skipped turns; recurring damage starts after the first of those subsequent actions. Critical hits normally roll twice the base damage dice; critical damage dice multiplier bonuses add to that multiplier rather than adding a fixed number of dice. Flat damage bonuses are not multiplied by this critical dice rule.

## 11. Death and Combat End

When a combatant reaches 0 HP, combat status is checked immediately.

On enemy death:

- combat enters a victory state
- rewards are applied
- a pending boss reward choice may be created
- pending level-up may be created
- the player may continue forward or return to town after required choices
- final-boss victory also allows victorious retirement

On player death:

- combat ends in defeat
- the run moves to the dead phase

## 12. Combat Logging

Combat logs are part of authoritative combat state.

Logs should make outcomes understandable by recording important events such as combat start, attacks, misses, damage, skill use, potion use, effect application, effect triggers, effect expiration, victory, defeat, and rewards.

Logs should explain what happened without exposing fragile internal implementation detail.

## 13. Enemy Behavior

Enemies select between useful attacks and skills using the combat state at the start of the round. They do not reconsider that choice after seeing the player's action, although death, stun, silence, or invisibility can still prevent or constrain its resolution. Mechanical validation first excludes skills that cannot resolve, then effect-aware checks avoid actions such as using recovery above half health, reapplying an existing effect without another useful outcome, or dealing only immune damage. Above half health, a recovery skill remains available only when it also has a useful enemy-targeting effect. A wholly ineffective basic attack is excluded when a useful skill is available, but remains the fallback when its target is available and no useful skill exists.

Tactics weight the remaining actions while preserving seeded deterministic selection. Default and caster enemies strongly favor useful buffs, protection, debuffs, and damage over time, with a higher preference for useful recovery. Mixed skills lose that preference while only their damage remains useful. Casters additionally deprioritize basic attacks, and random enemies choose uniformly from useful actions. Legacy aggressive and defensive tactics use default behavior. Some bosses use scripted opening or conditional actions before falling back to a standard tactic; intentional self-harm is otherwise not treated as useful general behavior.

Stunned enemies skip their action, while silenced enemies use their basic attack if its target is available. Enemies with no available action skip their turn. Skill charges and active effects constrain which skills are valid.

Ghosts enter combat as enemy-side snapshots of fallen heroes. They use the same combatant derivation, equipment, skills, effects, and class tactic as other combatants, so the normal round and logging rules apply.

Enemy decisions should remain learnable, deterministic, and strategically exploitable.

Avoid opaque exceptions and arbitrary outcomes.

## 14. Scope Boundaries

This document does not define:

- exact combat formulas
- exact stat scaling
- exact critical hit behavior
- exact enemy AI implementation
- content schemas
- generated registry contents
