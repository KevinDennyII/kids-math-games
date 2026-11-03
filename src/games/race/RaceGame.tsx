import { CharacterSprite } from '../../shared/characters/CharacterSprite'
import { SPRITES } from '../../shared/characters/sprites'
import { CatchBall } from './CreatureMascots'
import { GameHeader } from '../../shared/components/GameHeader'
import { MathPlayPanel } from '../../shared/components/MathPlayPanel'
import { OperationPicker } from '../../shared/components/OperationPicker'
import { StreakBar } from '../../shared/components/StreakBar'
import { useAdaptiveProblemGame } from '../../shared/hooks/useAdaptiveProblemGame'
import { generateRaceOpProblem } from '../../shared/math/generateProblem'
import './raceTheme.css'

const RACE_BANNERS = {
  correct: 'Gotcha! Super effective!',
  leveledUp: 'New evolution path unlocked!',
  wrong: 'Not quite — check the hint and try again!',
  leveledDown: 'Train a little easier — you got this!',
} as const

const TRAIL_MARKS = [0, 25, 50, 75, 100] as const

export function RaceGame() {
  const game = useAdaptiveProblemGame({
    gameId: 'race',
    musicTheme: 'race',
    generateOpProblem: generateRaceOpProblem,
    banners: RACE_BANNERS,
  })

  const progressPct = Math.min(
    100,
    (game.state.solved % 10) * 10 + game.state.correctStreak,
  )
  const showFlame = game.state.correctStreak >= 3
  const showLightning = game.state.level >= 2 || game.state.correctStreak >= 5

  return (
    <main className="race-shell">
      <div className="race-sky" aria-hidden="true" />
      <div className="race-confetti" aria-hidden="true" />
      <GameHeader
        classPrefix="race"
        title="Creature Quest Math"
        muted={game.muted}
        onToggleMute={() => game.setMuted(!game.muted)}
        onReset={game.reset}
      />

      <StreakBar state={game.state} softTimerSeconds={15} />
      <OperationPicker gameId="race" />

      <div
        className={`race-cast ${game.celebrating ? 'is-cheer' : ''}`}
        aria-hidden="true"
      >
        <div className="race-cast-slot race-cast-hero">
          <CharacterSprite
            src={SPRITES.trainerBuddy}
            alt=""
            size="xl"
            motion="bob"
            celebrate={game.celebrating}
            className="race-art-trainer"
          />
          <span className="race-buddy-label">Trainer</span>
        </div>
        <div className="race-cast-slot">
          <CharacterSprite
            src={SPRITES.sparkJump}
            alt=""
            size="lg"
            motion="hop"
            celebrate={game.celebrating}
            className="race-art-spark"
          />
          <span className="race-buddy-label">Pikachu</span>
        </div>
        <div className="race-cast-slot">
          <CharacterSprite
            src={SPRITES.lucario}
            alt=""
            size="lg"
            motion="sway"
            celebrate={game.celebrating}
            className="race-art-lucario"
          />
          <span className="race-buddy-label">Lucario</span>
        </div>
        <div className="race-cast-slot">
          <CatchBall celebrate={game.celebrating} size={68} />
          <span className="race-buddy-label">Catch ball</span>
        </div>
      </div>

      <div className="race-stage" aria-hidden="true">
        <div className="race-track">
          <div className={`race-trail ${game.celebrating ? 'is-boost' : ''}`}>
            <div className="race-trail-fill" style={{ width: `${progressPct}%` }} />
            <div className="race-trail-marks">
              {TRAIL_MARKS.map((mark) => (
                <span
                  key={mark}
                  className={`race-trail-mark ${progressPct >= mark ? 'is-lit' : ''}`}
                  style={{ left: `${mark}%` }}
                >
                  <CatchBall size={22} />
                </span>
              ))}
            </div>
            <div className="race-hero" style={{ left: `${progressPct}%` }}>
              <CharacterSprite
                src={SPRITES.lucario}
                alt=""
                size="lg"
                motion="drive"
                celebrate={game.celebrating}
                className="race-hero-art"
              />
            </div>
          </div>
          <p className="race-lap">Quest progress · Lucario leads the way</p>
        </div>

        <div className="race-badges">
          <CatchBall
            className={`race-badge-ball ${showLightning ? 'is-earned' : ''}`}
            size={44}
          />
          <CatchBall
            className={`race-badge-ball ${showFlame ? 'is-earned' : ''}`}
            size={44}
          />
        </div>
      </div>

      <MathPlayPanel
        className="race-play"
        bannerClassName="race-banner"
        palette="race"
        problem={game.problem}
        value={game.value}
        onChange={game.setValue}
        onSubmit={game.submit}
        feedback={game.feedback}
        hint={game.hint}
        locked={game.locked}
        banner={game.banner}
        burstKey={game.burstKey}
        popPoints={game.popPoints}
        popKey={game.popKey}
        showScratchPad
      />
    </main>
  )
}
