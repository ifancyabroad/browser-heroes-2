import type {
	GrantTraitEffect,
	ApplyStatusEffect,
	DamageOverTimeEffect,
	DamageType,
	HealOverTimeEffect,
	ModifyDamageAffinityEffect,
	ModifyDamageEffect,
	ModifyDamageTakenEffect,
	ModifyHealingEffect,
	ModifyRollEffect,
	ModifyStatEffect,
	ShieldEffect,
	StatusEffect,
} from "@app/content";

import type { CombatState } from "../../../schemas";
import type { DamageAffinity } from "../damage/damageAffinity";

export type ActionOutcome =
	| {
			type: "damage";
			targetId: string;
			targetName: string;
			damageType: DamageType;
			hpDamage: number;
			absorbedDamage: number;
			affinity: DamageAffinity;
			critical: boolean;
			halfDamageSave: boolean;
	  }
	| { type: "miss"; targetId: string; targetName: string }
	| { type: "resisted"; targetName: string; subject: string }
	| { type: "immune"; targetName: string; statusId: StatusEffect }
	| { type: "healing"; targetId: string; targetName: string; amount: number }
	| {
			type: "modifier";
			targetName: string;
			effect:
				| ModifyStatEffect
				| ModifyHealingEffect
				| ModifyDamageEffect
				| ModifyDamageTakenEffect
				| ModifyDamageAffinityEffect
				| ModifyRollEffect
				| GrantTraitEffect;
			refreshed: boolean;
	  }
	| {
			type: "status";
			targetName: string;
			effect: ApplyStatusEffect;
			refreshed: boolean;
	  }
	| {
			type: "recurring";
			targetName: string;
			effect: DamageOverTimeEffect | HealOverTimeEffect | ShieldEffect;
			refreshed: boolean;
	  };

export type ActionResolution = {
	combat: CombatState;
	outcomes: ActionOutcome[];
};
