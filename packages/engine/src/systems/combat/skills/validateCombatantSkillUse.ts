import { SKILLS_BY_ID, type Skill, type SkillId } from "@app/content";
import type { CombatantSkillState, CombatantState, EngineErrorCode } from "../../../schemas";
import { canTargetCombatant } from "../combatants/canTargetCombatant";
import { effectTargetsEnemy } from "../effects/targeting/effectTargetsEnemy";

export type ValidatedCombatantSkillUse = {
	skill: Skill;
	skillState: CombatantSkillState;
};

type ValidateCombatantSkillUseResult =
	| {
			ok: true;
			value: ValidatedCombatantSkillUse;
	  }
	| {
			ok: false;
			error: EngineErrorCode;
	  };

export function validateCombatantSkillUse(
	combatant: CombatantState,
	skillId: SkillId,
	opponent: CombatantState,
): ValidateCombatantSkillUseResult {
	const skillState = combatant.skills.find((skill) => skill.skillId === skillId);

	if (!skillState) {
		return {
			ok: false,
			error: "SKILL_NOT_KNOWN",
		};
	}

	if (skillState.chargesRemaining !== undefined && skillState.chargesRemaining <= 0) {
		return {
			ok: false,
			error: "SKILL_HAS_NO_USES_REMAINING",
		};
	}

	const skill = SKILLS_BY_ID[skillId];

	if (skill.effects.some(effectTargetsEnemy) && !canTargetCombatant(combatant, opponent)) {
		return { ok: false, error: "TARGET_NOT_AVAILABLE" };
	}

	return {
		ok: true,
		value: {
			skill,
			skillState,
		},
	};
}
