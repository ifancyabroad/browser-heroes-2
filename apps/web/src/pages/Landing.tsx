import { selectHeroView } from "@app/engine";
import type { RunView } from "@app/shared";
import { useAuth, useAuthModalStore } from "../features/auth";
import { useCurrentRun } from "../features/runs";
import { Button, ButtonLink } from "../components/Button";
import { PageLayout } from "../components/PageLayout";
import { PageLoader } from "../components/PageLoader";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Container } from "../components/Container";
import browserHeroesLogo from "../assets/images/logos/browser_heroes.webp";
import { DailyChallengeLandingPanel } from "../features/dailyChallenges";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AbandonRunModal } from "../components/AbandonRunModal";
import { CLASSES_BY_ID } from "@app/content";
import { resolveImageUrl } from "../utils/image";

export default function Landing() {
	const navigate = useNavigate();
	const [isConfirmingNewHero, setIsConfirmingNewHero] = useState(false);
	const { user, hasSession, isRegistered } = useAuth();
	const openRegister = useAuthModalStore((state) => state.openRegister);
	const currentRun = useCurrentRun({
		enabled: hasSession,
	});

	const run = currentRun.data?.run ?? null;
	const adventureRun = run?.mode === "normal" ? run : null;
	const isCheckingRun = hasSession && currentRun.isLoading;

	if (isCheckingRun) {
		return <PageLoader />;
	}

	return (
		<PageLayout>
			<Header />
			<Container className="flex items-center justify-center">
				<div className="flex w-full max-w-lg flex-col items-center gap-5 text-center">
					<div>
						<h1 className="flex justify-center">
							<img
								src={browserHeroesLogo}
								alt="Browser Heroes"
								width={912}
								height={695}
								className="h-auto w-full max-w-[19rem]"
							/>
						</h1>
					</div>
					<div className="grid gap-2">
						{isRegistered && (
							<p className="text-text-bright">Welcome back, {user?.displayName}.</p>
						)}
						<p>
							A free turn-based RPG. Slay monsters, get loot and survive as long as
							you can.
						</p>
					</div>

					<DailyChallengeLandingPanel currentRun={run} />

					<section className="grid w-full gap-3" aria-labelledby="adventure-heading">
						<div className="flex items-center gap-3">
							<span className="h-0.5 flex-1 bg-border-secondary" aria-hidden="true" />
							<h2 id="adventure-heading" className="shrink-0 text-text-bright">
								YOUR ADVENTURE
							</h2>
							<span className="h-0.5 flex-1 bg-border-secondary" aria-hidden="true" />
						</div>

						<p className="text-text">Create a hero and play at your own pace.</p>

						{adventureRun && <CurrentRunSection run={adventureRun} />}

						<div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
							{adventureRun && (
								<ButtonLink variant="primary" to="/game">
									CONTINUE
								</ButtonLink>
							)}
							{run ? (
								<Button type="button" onClick={() => setIsConfirmingNewHero(true)}>
									NEW HERO
								</Button>
							) : (
								<ButtonLink variant="primary" to="/create-character">
									PLAY NOW
								</ButtonLink>
							)}
						</div>
					</section>

					{!isRegistered && (
						<div className="grid w-full justify-items-center gap-3 border-t-2 border-border-secondary pt-4">
							<p>Keep your heroes across browsers and devices.</p>
							<Button type="button" onClick={openRegister}>
								CREATE ACCOUNT
							</Button>
						</div>
					)}
				</div>
			</Container>
			{isConfirmingNewHero && run && (
				<AbandonRunModal
					heroName={run.summary.heroName}
					onClose={() => setIsConfirmingNewHero(false)}
					onConfirm={() => navigate("/create-character")}
				/>
			)}
			<Footer />
		</PageLayout>
	);
}

type CurrentRunSectionProps = {
	run: RunView;
};

function CurrentRunSection({ run }: CurrentRunSectionProps) {
	const heroView = selectHeroView(run.state.hero);
	const heroClass = CLASSES_BY_ID[heroView.classId];

	return (
		<div className="mx-auto flex w-full max-w-sm items-center justify-between gap-3 border-2 border-border bg-bg-panel px-3 py-2 text-left">
			<div className="flex min-w-0 items-center gap-2">
				<img
					src={resolveImageUrl(heroClass.icon)}
					alt={heroClass.name}
					width="40"
					height="40"
					className="shrink-0 border-2 border-bg-elevated bg-bg-base"
				/>
				<div className="grid min-w-0">
					<span title={heroView.name} className="truncate text-text-bright">
						{heroView.name}
					</span>
					<span className="truncate text-text-muted">
						Level {heroView.level} {heroClass.name}
					</span>
				</div>
			</div>

			<p className="shrink-0 tabular-nums">
				<span className="text-text-bright">BATTLE</span>{" "}
				<span className="text-text-bright">{run.summary.battleNumber}</span>
			</p>
		</div>
	);
}
