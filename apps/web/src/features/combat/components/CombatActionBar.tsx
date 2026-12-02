import { SKILLS_BY_ID, type ConsumableId, type SkillId } from "@app/content";
import type { CombatantSkillState, CombatantState, ConsumableInventoryView } from "@app/engine";
import {
	ActionBarGroup,
	ActionBarTray,
	ActionSlotButton,
	getRemainingUsesClassName,
} from "../../../components/ActionBar";
import continueIcon from "../../../assets/images/actions/Skill_Swords.png";
import townIcon from "../../../assets/images/actions/Town_01.png";
import skipTurnIcon from "../../../assets/images/actions/Skill_Cancel_nb.png";
import { resolveImageUrl } from "../../../utils/image";
import { CombatPotionBag } from "./CombatPotionBag";

type CombatActionBarProps = {
	player: CombatantState;
	isPending: boolean;
	canBasicAttack: boolean;
	canSkipTurn: boolean;
	availableConsumableIds: ReadonlySet<ConsumableId>;
	availableSkillIds: ReadonlySet<SkillId>;
	consumables: ConsumableInventoryView;
	canContinue: boolean;
	canReturnToTown: boolean;
	isEnemySlain: boolean;
	onBasicAttack: () => void;
	onSkipTurn: () => void;
	onUseConsumable: (consumableType: ConsumableId) => void;
	onUseSkill: (skillId: SkillId) => void;
	onContinue: () => void;
	onReturnToTown: () => void;
};

export function CombatActionBar({
	player,
	isPending,
	canBasicAttack,
	canSkipTurn,
	availableConsumableIds,
	availableSkillIds,
	consumables,
	canContinue,
	canReturnToTown,
	isEnemySlain,
	onBasicAttack,
	onSkipTurn,
	onUseConsumable,
	onUseSkill,
	onContinue,
	onReturnToTown,
}: CombatActionBarProps) {
	return (
		<section aria-label="Command bar">
			<div className="relative mx-auto w-fit max-w-full">
				<ActionBarTray>
					{isEnemySlain ? (
						<ActionBarGroup aria-label="Run actions">
							<RunActionSlots
								isPending={isPending}
								canContinue={canContinue}
								canReturnToTown={canReturnToTown}
								onContinue={onContinue}
								onReturnToTown={onReturnToTown}
							/>
						</ActionBarGroup>
					) : null}

					<ActionBarGroup aria-label="Combat actions">
						<CombatSlots
							player={player}
							showRoundActions={!isEnemySlain}
							isPending={isPending}
							canBasicAttack={canBasicAttack}
							canSkipTurn={canSkipTurn}
							availableConsumableIds={availableConsumableIds}
							availableSkillIds={availableSkillIds}
							consumables={consumables}
							onBasicAttack={onBasicAttack}
							onSkipTurn={onSkipTurn}
							onUseConsumable={onUseConsumable}
							onUseSkill={onUseSkill}
						/>
					</ActionBarGroup>
				</ActionBarTray>
			</div>
		</section>
	);
}

type CombatSlotsProps = {
	player: CombatantState;
	showRoundActions: boolean;
	isPending: boolean;
	canBasicAttack: boolean;
	canSkipTurn: boolean;
	availableConsumableIds: ReadonlySet<ConsumableId>;
	availableSkillIds: ReadonlySet<SkillId>;
	consumables: ConsumableInventoryView;
	onBasicAttack: () => void;
	onSkipTurn: () => void;
	onUseConsumable: (consumableType: ConsumableId) => void;
	onUseSkill: (skillId: SkillId) => void;
};

function CombatSlots({
	player,
	showRoundActions,
	isPending,
	canBasicAttack,
	canSkipTurn,
	availableConsumableIds,
	availableSkillIds,
	consumables,
	onBasicAttack,
	onSkipTurn,
	onUseConsumable,
	onUseSkill,
}: CombatSlotsProps) {
	return (
		<>
			{showRoundActions ? (
				<ActionSlotButton
					ariaLabel="Attack"
					available={canBasicAttack}
					icon={resolveImageUrl(player.basicAttack.icon)}
					loading={isPending}
					tooltip="Attack"
					onClick={onBasicAttack}
				/>
			) : null}
			{player.skills.map((skill) => (
				<SkillSlot
					key={skill.skillId}
					skill={skill}
					available={availableSkillIds.has(skill.skillId)}
					loading={isPending}
					onUseSkill={onUseSkill}
				/>
			))}
			<CombatPotionBag
				isPending={isPending}
				consumables={consumables}
				availableConsumableIds={availableConsumableIds}
				onUseConsumable={onUseConsumable}
			/>
			{showRoundActions ? (
				<ActionSlotButton
					ariaLabel="Skip turn"
					available={canSkipTurn}
					icon={skipTurnIcon}
					loading={isPending}
					tooltip="Skip turn"
					onClick={onSkipTurn}
				/>
			) : null}
		</>
	);
}

type RunActionSlotsProps = {
	isPending: boolean;
	canContinue: boolean;
	canReturnToTown: boolean;
	onContinue: () => void;
	onReturnToTown: () => void;
};

function RunActionSlots({
	isPending,
	canContinue,
	canReturnToTown,
	onContinue,
	onReturnToTown,
}: RunActionSlotsProps) {
	return (
		<>
			<ActionSlotButton
				ariaLabel="Continue to next battle"
				available={canContinue}
				icon={continueIcon}
				loading={isPending}
				tooltip="Continue"
				onClick={onContinue}
			/>
			<ActionSlotButton
				ariaLabel="Return to town"
				available={canReturnToTown}
				icon={townIcon}
				loading={isPending}
				tooltip="Return to town"
				onClick={onReturnToTown}
			/>
		</>
	);
}

type SkillSlotProps = {
	skill: CombatantSkillState;
	available: boolean;
	loading: boolean;
	onUseSkill: (skillId: SkillId) => void;
};

function SkillSlot({ skill, available, loading, onUseSkill }: SkillSlotProps) {
	const definition = SKILLS_BY_ID[skill.skillId];
	const usesLabel = getUsesLabel(skill, definition.maxUses);
	const usesRemaining = skill.chargesRemaining ?? definition.maxUses;

	return (
		<ActionSlotButton
			tooltip={definition.name}
			available={available}
			ariaLabel={available ? `Use ${definition.name}` : `${definition.name} unavailable`}
			icon={resolveImageUrl(definition.icon)}
			label={usesLabel ?? undefined}
			labelClassName={
				usesRemaining !== undefined && definition.maxUses !== undefined
					? getRemainingUsesClassName(usesRemaining, definition.maxUses)
					: undefined
			}
			loading={loading}
			onClick={() => onUseSkill(skill.skillId)}
		/>
	);
}

function getUsesLabel(skill: CombatantSkillState, maxUses: number | undefined) {
	if (!maxUses) {
		return null;
	}

	return `${skill.chargesRemaining ?? maxUses}/${maxUses}`;
}
