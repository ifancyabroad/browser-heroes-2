import { SKILLS_BY_ID, type ConsumableId, type SkillId } from "@app/content";
import type { CombatantSkillState, CombatantState, ConsumableInventoryView } from "@app/engine";
import {
	ActionBarGroup,
	ActionBarTray,
	ActionSlotButton,
	getRemainingUsesClassName,
} from "../../../components/ActionBar";
import { Tooltip } from "../../../components/Tooltip";
import {
	ACTION_PENDING_DETAIL,
	ActionTooltipContent,
} from "../../../components/tooltips/ActionTooltipContent";
import { SkillTooltipContent } from "../../../components/tooltips/SkillTooltipContent";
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
								isEnemySlain={isEnemySlain}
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
					ariaLabel={`Basic attack: ${player.basicAttack.name}`}
					available={canBasicAttack}
					icon={resolveImageUrl(player.basicAttack.icon)}
					loading={isPending}
					tooltip={
						<ActionTooltipContent
							title="Basic attack"
							detail={getBasicAttackTooltipDetail({
								isPending,
								available: canBasicAttack,
								attackName: player.basicAttack.name,
							})}
						/>
					}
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
				disabled={isPending || !showRoundActions}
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
					tooltip={
						<ActionTooltipContent
							title="Skip turn"
							detail={getCombatActionTooltipDetail({
								isPending,
								available: canSkipTurn,
								availableDetail: "End the round without acting.",
							})}
						/>
					}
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
	isEnemySlain: boolean;
	onContinue: () => void;
	onReturnToTown: () => void;
};

function RunActionSlots({
	isPending,
	canContinue,
	canReturnToTown,
	isEnemySlain,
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
				tooltip={
					<ActionTooltipContent
						title="Continue"
						detail={getRunActionTooltipDetail({
							isPending,
							available: canContinue,
							isEnemySlain,
							availableDetail: "Continue directly to the next battle.",
						})}
					/>
				}
				onClick={onContinue}
			/>
			<ActionSlotButton
				ariaLabel="Return to town"
				available={canReturnToTown}
				icon={townIcon}
				loading={isPending}
				tooltip={
					<ActionTooltipContent
						title="Return to town"
						detail={getRunActionTooltipDetail({
							isPending,
							available: canReturnToTown,
							isEnemySlain,
							availableDetail: "End the streak and prepare in town.",
						})}
					/>
				}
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
		<Tooltip
			content={<SkillTooltipContent skill={skill} definition={definition} />}
			placement="top"
			className="w-16 md:w-20"
			contentClassName="w-80 max-w-[calc(100vw-1rem)] sm:w-96"
			referenceTabIndex={available && !loading ? null : 0}
			mobileBehavior="disabled"
		>
			<ActionSlotButton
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
		</Tooltip>
	);
}

function getUsesLabel(skill: CombatantSkillState, maxUses: number | undefined) {
	if (!maxUses) {
		return null;
	}

	return `${skill.chargesRemaining ?? maxUses}/${maxUses}`;
}

function getBasicAttackTooltipDetail({
	isPending,
	available,
	attackName,
}: {
	isPending: boolean;
	available: boolean;
	attackName: string;
}) {
	return getCombatActionTooltipDetail({
		isPending,
		available,
		availableDetail: `Attack with ${attackName}.`,
	});
}

function getCombatActionTooltipDetail({
	isPending,
	available,
	availableDetail,
}: {
	isPending: boolean;
	available: boolean;
	availableDetail: string;
}) {
	if (isPending) {
		return ACTION_PENDING_DETAIL;
	}
	if (!available) {
		return "Unavailable after combat ends.";
	}
	return availableDetail;
}

function getRunActionTooltipDetail({
	isPending,
	available,
	isEnemySlain,
	availableDetail,
}: {
	isPending: boolean;
	available: boolean;
	isEnemySlain: boolean;
	availableDetail: string;
}) {
	if (isPending) {
		return ACTION_PENDING_DETAIL;
	}
	if (available) {
		return availableDetail;
	}
	if (isEnemySlain) {
		return "Resolve the current reward or level-up choice first.";
	}
	return "Available after winning the battle.";
}
