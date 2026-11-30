import type {
	Attribute,
	DamageEffect,
	Effect,
	HealEffect,
	ItemModifier,
	DamageModifierOperation,
	PassiveModifier,
	SavingThrow,
	SavingThrowEffect,
	EffectDuration,
} from "@app/content";
import { isBeneficialStatus, type ActiveCombatEffect } from "@app/engine";
import {
	attributeShortLabels,
	damageTypeLabels,
	modifiableStatFullLabels,
	statusEffectDescriptions,
	statusEffectVerbs,
	traitLabels,
} from "./labels";
import { formatDamageSubject } from "./damage";

export type ModifierTone = "positive" | "negative" | "neutral";

const damageAffinityLabels = {
	resistance: "resistance",
	immunity: "immunity",
	vulnerability: "vulnerability",
} as const;

export function formatTitle(value: string) {
	return value
		.split("_")
		.join(" ")
		.replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatModifierValue(operation: DamageModifierOperation, value: number) {
	if (operation === "multiply") {
		return formatSignedValue(getPercentageChange(value), "%");
	}

	return formatSignedValue(value);
}

export function formatModifier(modifier: ItemModifier | PassiveModifier) {
	switch (modifier.type) {
		case "grantTrait":
			return traitLabels[modifier.trait];
		case "modifyStat":
			return `${formatModifierValue("add", modifier.value)} ${modifiableStatFullLabels[modifier.stat]}`;
		case "modifyHealing":
			return `${formatModifierValue("multiply", modifier.multiplier)} healing`;
		case "modifyDamage":
			return `${formatModifierValue(modifier.operation, modifier.value)} to ${formatDamageSubject(modifier).toLowerCase()} dealt`;
		case "modifyDamageTaken":
			return `${formatModifierValue(modifier.operation, modifier.value)} ${formatDamageTakenSubject(modifier)}`;
		case "modifyDamageAffinity":
			return `${modifier.operation === "add" ? "Gain" : "Lose"} ${damageTypeLabels[modifier.damageType].toLowerCase()} ${damageAffinityLabels[modifier.affinity]}`;
		default:
			return assertNever(modifier);
	}
}

export function getModifierTextClassName(modifier: ItemModifier | PassiveModifier) {
	if (modifier.type === "grantTrait") {
		return "text-success";
	}
	if (modifier.type === "modifyDamageAffinity") {
		return getToneTextClassName(getDamageAffinityTone(modifier.operation, modifier.affinity));
	}
	if (modifier.type === "modifyDamageTaken") {
		return getToneTextClassName(getDamageTakenModifierTone(modifier.operation, modifier.value));
	}
	if (modifier.type === "modifyHealing") {
		return getToneTextClassName(getNumericModifierTone("multiply", modifier.multiplier));
	}

	const tone =
		modifier.type === "modifyStat"
			? getNumericModifierTone("add", modifier.value)
			: getNumericModifierTone(modifier.operation, modifier.value);
	if (tone === "positive") {
		return "text-success";
	}
	if (tone === "negative") {
		return "text-error";
	}
	return "text-text-bright";
}

export function getToneTextClassName(tone: ModifierTone, neutralClassName = "text-text-bright") {
	if (tone === "positive") {
		return "text-success";
	}
	if (tone === "negative") {
		return "text-error";
	}
	return neutralClassName;
}

export function formatEffect(effect: Exclude<Effect, SavingThrowEffect>): string {
	switch (effect.type) {
		case "attack":
			return formatAttackEffect(effect);

		case "damage":
			return formatDamageEffect(effect);
		case "weaponAttack":
			return formatWeaponAttackEffect(effect);
		case "heal":
			return formatHealEffect(effect);
		case "applyStatus":
			return `${statusEffectVerbs[effect.statusId]} ${formatTargetObject(effect.target)} for ${formatEffectDuration(effect.duration)}.`;
		case "grantTrait":
			return formatGrantTraitEffect(effect);
		case "modifyStat":
			return formatTemporaryModifier(
				effect.target,
				modifiableStatFullLabels[effect.stat],
				"add",
				effect.value,
				effect.duration,
			);
		case "modifyHealing":
			return formatTemporaryModifier(
				effect.target,
				"healing",
				"multiply",
				effect.multiplier,
				effect.duration,
			);
		case "modifyDamage":
			return formatTemporaryModifier(
				effect.target,
				formatDamageSubject(effect, "damage").toLowerCase(),
				effect.operation,
				effect.value,
				effect.duration,
			);
		case "modifyDamageTaken":
			return formatTemporaryModifier(
				effect.target,
				formatDamageTakenSubject(effect, "damage taken"),
				effect.operation,
				effect.value,
				effect.duration,
			);
		case "modifyDamageAffinity":
			return formatDamageAffinityEffect(effect);
		case "modifyRoll":
			return formatRollEffect(effect);
		case "damageOverTime":
			return `${effect.target === "self" ? "Take" : "Deal"} ${effect.dice} ${damageTypeLabels[effect.damageType].toLowerCase()} damage per turn for ${formatEffectDuration(effect.duration)}.`;
		case "healOverTime":
			return `Heal for ${effect.dice} per turn for ${formatEffectDuration(effect.duration)}.`;
		case "shield":
			return `Gain a ${effect.amount}-point shield for ${formatEffectDuration(effect.duration)}.`;
		default:
			return assertNever(effect);
	}
}

export function formatActiveEffectDetail(effect: ActiveCombatEffect): string {
	switch (effect.type) {
		case "status":
			return statusEffectDescriptions[effect.statusId];
		case "grantTrait":
			return traitLabels[effect.trait];
		case "modifyStat":
			return `${formatModifierValue("add", effect.value)} ${modifiableStatFullLabels[effect.stat]}`;
		case "modifyHealing":
			return `${formatModifierValue("multiply", effect.multiplier)} healing`;
		case "modifyDamage":
			return `${formatModifierValue(effect.operation, effect.value)} ${formatDamageSubject(effect).toLowerCase()}`;
		case "modifyDamageTaken":
			return `${formatModifierValue(effect.operation, effect.value)} ${formatDamageTakenSubject(effect, "all damage taken")}`;
		case "modifyDamageAffinity":
			return `${damageTypeLabels[effect.damageType]} ${damageAffinityLabels[effect.affinity]}${effect.operation === "remove" ? " removed" : ""}`;
		case "modifyRoll":
			return formatActiveRollModifier(effect);
		case "damageOverTime":
			return `${effect.dice} ${damageTypeLabels[effect.damageType].toLowerCase()} damage per turn`;
		case "healOverTime":
			return `${effect.dice} healing per turn`;
		case "shield":
			return `${effect.remainingAmount}-point shield`;
		default:
			return assertNever(effect);
	}
}

export function getActiveEffectTone(effect: ActiveCombatEffect): ModifierTone {
	switch (effect.type) {
		case "status":
			return isBeneficialStatus(effect.statusId) ? "positive" : "negative";
		case "damageOverTime":
			return "negative";
		case "modifyStat":
			return getNumericModifierTone("add", effect.value);
		case "modifyHealing":
			return getNumericModifierTone("multiply", effect.multiplier);
		case "modifyDamage":
			return getNumericModifierTone(effect.operation, effect.value);
		case "modifyDamageTaken":
			return getDamageTakenModifierTone(effect.operation, effect.value);
		case "modifyDamageAffinity":
			return getDamageAffinityTone(effect.operation, effect.affinity);
		case "modifyRoll":
			return effect.mode === "advantage" ||
				effect.mode === "automaticSuccess" ||
				effect.mode === "automaticCritical"
				? "positive"
				: "negative";
		case "healOverTime":
		case "shield":
		case "grantTrait":
			return "positive";
		default:
			return assertNever(effect);
	}
}

export function formatSavingThrow(save: SavingThrow) {
	return `${attributeShortLabels[save.attribute]} save`;
}

export function getDamageAffinityTone(
	operation: "add" | "remove",
	affinity: "resistance" | "immunity" | "vulnerability",
): ModifierTone {
	const improvesDefense =
		(operation === "add" && affinity !== "vulnerability") ||
		(operation === "remove" && affinity === "vulnerability");
	return improvesDefense ? "positive" : "negative";
}

export function getNumericModifierTone(
	operation: DamageModifierOperation,
	value: number,
): ModifierTone {
	if (operation === "multiply") {
		if (value === 1) {
			return "neutral";
		}
		return value > 1 ? "positive" : "negative";
	}
	if (value === 0) {
		return "neutral";
	}
	return value > 0 ? "positive" : "negative";
}

export function getDamageTakenModifierTone(
	operation: "add" | "multiply",
	value: number,
): ModifierTone {
	const tone = getNumericModifierTone(operation, value);
	if (tone === "positive") {
		return "negative";
	}
	if (tone === "negative") {
		return "positive";
	}
	return "neutral";
}

export function getNumberTone(value: number): ModifierTone {
	if (value > 0) {
		return "positive";
	}
	if (value < 0) {
		return "negative";
	}
	return "neutral";
}

export function formatSavingThrowSuccess(effect: SavingThrowEffect): string | undefined {
	const halfDamage = effect.effects.flatMap((entry) =>
		entry.onSuccess === "halfDamage" && entry.effect.type === "damage" ? [entry.effect] : [],
	);
	if (halfDamage.length === 0) {
		return undefined;
	}

	if (halfDamage.length === effect.effects.length) {
		return "Half damage.";
	}

	const damage = effect.effects.filter((entry) => entry.effect.type === "damage");
	if (halfDamage.length === damage.length) {
		return "Half damage only.";
	}

	const damageTypes = [
		...new Set(halfDamage.map((damage) => damageTypeLabels[damage.damageType].toLowerCase())),
	];

	return `Half ${damageTypes.join(" and ")} damage only.`;
}

function formatAttackEffect(effect: Extract<Effect, { type: "attack" }>): string {
	const attribute = attributeShortLabels[effect.attribute];
	const rollMode = effect.rollMode ? ` with ${effect.rollMode}` : "";
	const damage = effect.damage.map(formatDamageAmount).join(" and ");
	const attackAttribute = effect.damage.every((damage) => damage.attribute === effect.attribute)
		? ""
		: ` using ${attribute}`;

	return `Attack${attackAttribute}${rollMode} for ${damage}.`;
}

function formatWeaponAttackEffect(effect: Extract<Effect, { type: "weaponAttack" }>): string {
	const rollMode = effect.rollMode ? ` with ${effect.rollMode}` : "";
	const multiplier = effect.multiplier === 1 ? "" : `${effect.multiplier}x `;
	const damageType = effect.damageTypeOverride
		? ` as ${damageTypeLabels[effect.damageTypeOverride].toLowerCase()} damage`
		: "";

	return `Attack${rollMode} for ${multiplier}weapon damage${damageType}.`;
}

function formatHealEffect(effect: HealEffect): string {
	if (effect.percent !== undefined) {
		return `Heal for ${effect.percent * 100}% of maximum health.`;
	}
	return `Heal for ${formatDiceFormula(effect.dice!, effect.attribute)}.`;
}

function formatDamageEffect(effect: DamageEffect) {
	return `${effect.target === "self" ? "Take" : "Deal"} ${formatDamageAmount(effect)}.`;
}

function formatDamageAmount(effect: DamageEffect) {
	return `${formatDiceFormula(effect.dice, effect.attribute)} ${damageTypeLabels[effect.damageType].toLowerCase()} damage`;
}

function formatGrantTraitEffect(effect: Extract<Effect, { type: "grantTrait" }>) {
	const action = effect.target === "self" ? "Gain" : "Give the enemy";
	const trait = traitLabels[effect.trait].toLowerCase();
	const duration = formatEffectDuration(effect.duration);

	return `${action} ${trait} for ${duration}.`;
}

function formatDamageAffinityEffect(effect: Extract<Effect, { type: "modifyDamageAffinity" }>) {
	const affinity = `${damageAffinityLabels[effect.affinity]} to ${damageTypeLabels[effect.damageType].toLowerCase()} damage`;
	const duration = formatEffectDuration(effect.duration);
	if (effect.target === "self") {
		return `${effect.operation === "add" ? "Gain" : "Lose"} ${affinity} for ${duration}.`;
	}

	return effect.operation === "add"
		? `Give the enemy ${affinity} for ${duration}.`
		: `Remove ${affinity} from the enemy for ${duration}.`;
}

function formatRollEffect(effect: Extract<Effect, { type: "modifyRoll" }>) {
	const target = effect.target === "self" ? "your" : "the enemy's";
	const rolls = formatRollSubject(effect.roll, effect.attribute);
	const duration = formatEffectDuration(effect.duration);

	if (effect.mode === "advantage" || effect.mode === "disadvantage") {
		const limitedRolls = effect.charges
			? `${target} next ${effect.charges === 1 ? singularizeRollSubject(rolls) : `${effect.charges} ${rolls}`}`
			: `${target} ${rolls}`;
		const action =
			effect.target === "enemy"
				? "The enemy receives"
				: effect.mode === "advantage"
					? "Gain"
					: "Receive";
		const affectedRolls =
			effect.target === "enemy" ? limitedRolls.replace(/^the enemy's /, "") : limitedRolls;
		return `${action} ${effect.mode} on ${affectedRolls} ${effect.charges ? "for up to" : "for"} ${duration}.`;
	}

	const subject = effect.charges
		? `${effect.target === "self" ? "Your" : "The enemy's"} next ${effect.charges === 1 ? singularizeRollSubject(rolls) : `${effect.charges} ${rolls}`}`
		: `${effect.target === "self" ? "Your" : "The enemy's"} ${rolls}`;
	const singular = effect.charges === 1;
	const outcome =
		effect.mode === "automaticCritical"
			? `automatically ${singular ? "results" : "result"} in ${singular ? "a critical hit" : "critical hits"}`
			: effect.mode === "automaticSuccess"
				? effect.roll === "attack"
					? `automatically ${singular ? "hits" : "hit"}`
					: `automatically ${singular ? "succeeds" : "succeed"}`
				: effect.roll === "attack"
					? `automatically ${singular ? "misses" : "miss"}`
					: `automatically ${singular ? "fails" : "fail"}`;

	return `${subject} ${outcome} ${effect.charges ? "within" : "for"} ${duration}.`;
}

function formatActiveRollModifier(effect: Extract<ActiveCombatEffect, { type: "modifyRoll" }>) {
	const subject = formatRollSubject(effect.roll, effect.attribute);
	switch (effect.mode) {
		case "advantage":
		case "disadvantage":
			return `${formatTitle(effect.mode)} on ${subject}`;
		case "automaticSuccess":
			return effect.roll === "attack"
				? "Automatic hits"
				: `${subject === "saves" ? "Saves" : subject} automatically succeed`;
		case "automaticFailure":
			return effect.roll === "attack"
				? "Automatic misses"
				: `${subject === "saves" ? "Saves" : subject} automatically fail`;
		case "automaticCritical":
			return "Automatic critical hits";
	}
}

function singularizeRollSubject(subject: string) {
	return subject.endsWith("s") ? subject.slice(0, -1) : subject;
}

function formatRollSubject(roll: "attack" | "savingThrow", attribute: Attribute | undefined) {
	if (roll === "attack") {
		return "attack rolls";
	}

	return attribute ? `${attributeShortLabels[attribute]} saves` : "saves";
}

function formatTemporaryModifier(
	target: "self" | "enemy",
	subject: string,
	operation: DamageModifierOperation,
	value: number,
	duration: EffectDuration,
) {
	const durationText = formatDurationSuffix(duration);
	const possessiveTarget = target === "self" ? "your" : "the enemy's";

	const change = operation === "multiply" ? getPercentageChange(value) : value;
	if (change === 0) {
		return `${target === "self" ? "Your" : "The enemy's"} ${subject} is unchanged${durationText}.`;
	}

	return `${change > 0 ? "Increase" : "Reduce"} ${possessiveTarget} ${subject} by ${Math.abs(change)}${operation === "multiply" ? "%" : ""}${durationText}.`;
}

function formatDiceFormula(dice: string, attribute: Attribute | undefined) {
	return attribute ? `${dice} + ${attributeShortLabels[attribute]}` : dice;
}

export function formatEffectDuration(duration: EffectDuration) {
	return `${duration.value} ${duration.value === 1 ? duration.unit.slice(0, -1) : duration.unit}`;
}

function formatDurationSuffix(duration: EffectDuration) {
	return ` for ${formatEffectDuration(duration)}`;
}

function formatTargetObject(target: "self" | "enemy") {
	return target === "self" ? "yourself" : "the enemy";
}

function formatDamageTakenSubject(
	selector: Parameters<typeof formatDamageSubject>[0],
	fallback = "damage taken",
) {
	const subject = formatDamageSubject(selector, "").toLowerCase();
	return subject ? `${subject} taken` : fallback;
}

function getPercentageChange(multiplier: number) {
	return Math.round((multiplier - 1) * 100);
}

function formatSignedValue(value: number, suffix = "") {
	return `${value > 0 ? "+" : ""}${value}${suffix}`;
}

function assertNever(value: never): never {
	throw new Error(`Unhandled effect display variant: ${JSON.stringify(value)}`);
}
