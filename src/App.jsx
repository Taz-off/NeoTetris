import { useMemo, useState } from 'react';
import { Board } from './components/Board.jsx';
import { NextPiecePreview } from './components/NextPiecePreview.jsx';
import { Overlay } from './components/Overlay.jsx';
import { SettingsPanel } from './components/SettingsPanel.jsx';
import { CONTROL_HINTS, GAME_PHASES } from './game/constants.js';
import { useTetrisGame } from './game/useTetrisGame.js';
import { formatScore } from './utils/format.js';

function StatCard({ label, value, accent }) {
  return (
    <div className={`stat-card ${accent ? `stat-card--${accent}` : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default function App() {
  const { game, settings, bestScore, ghostPiece, nextPieceType, actions } = useTetrisGame();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const speedModeLabel =
    settings.progressiveSpeed || settings.progressiveBlocksSpeed || settings.progressiveTimeSpeed
      ? 'Dynamique'
      : 'Fixe';

  const overlay = useMemo(() => {
    if (game.phase === GAME_PHASES.MENU) {
      return {
        visible: true,
        title: 'Tetris arcade, prêt à jouer',
        subtitle:
          'Un vrai Tetris complet avec ghost piece, vitesse progressive, paramètres persistés et ambiance néon moderne.',
        actions: [
          { label: 'Jouer', onClick: actions.startGame },
          {
            label: 'Paramètres',
            onClick: () => setSettingsOpen(true),
            variant: 'secondary',
          },
        ],
      };
    }

    if (game.phase === GAME_PHASES.PAUSED) {
      return {
        visible: true,
        title: 'Pause',
        subtitle: 'La partie attend. Reprenez quand vous voulez.',
        actions: [
          { label: 'Reprendre', onClick: actions.togglePause },
          {
            label: 'Paramètres',
            onClick: () => setSettingsOpen(true),
            variant: 'secondary',
          },
        ],
      };
    }

    if (game.phase === GAME_PHASES.OVER) {
      return {
        visible: true,
        title: 'Game over',
        subtitle: `Score final : ${formatScore(game.score)} points.`,
        actions: [
          { label: 'Rejouer', onClick: actions.restartGame },
          {
            label: 'Paramètres',
            onClick: () => setSettingsOpen(true),
            variant: 'secondary',
          },
        ],
      };
    }

    return { visible: false, title: '', subtitle: '', actions: [] };
  }, [actions, game.phase, game.score]);

  return (
    <div className="app-shell">
      <div className="backdrop-orb backdrop-orb--cyan" />
      <div className="backdrop-orb backdrop-orb--amber" />
      <div className="backdrop-orb backdrop-orb--pink" />

      <main className="layout">
        <section className="hero-panel">
          <div>
            <p className="eyebrow">Jeu navigateur local</p>
            <h1>Neon Stack</h1>
            <p className="hero-copy">
              Jouez directement depuis un fichier HTML local ou via un petit serveur Vite. Le
              gameplay reste classique, l’habillage est plus arcade, plus propre et plus moderne.
            </p>
          </div>

          <div className="hero-actions">
            <button
              className="primary-button"
              onClick={
                game.phase === GAME_PHASES.PLAYING || game.phase === GAME_PHASES.PAUSED
                  ? actions.togglePause
                  : actions.startGame
              }
              type="button"
            >
              {game.phase === GAME_PHASES.PLAYING
                ? 'Pause'
                : game.phase === GAME_PHASES.PAUSED
                  ? 'Reprendre'
                  : 'Jouer'}
            </button>
            <button
              className="secondary-button"
              onClick={actions.restartGame}
              type="button"
            >
              Recommencer
            </button>
            <button
              className="secondary-button"
              onClick={() => setSettingsOpen((current) => !current)}
              type="button"
            >
              Paramètres
            </button>
          </div>
        </section>

        <section className="game-layout">
          <div className="playfield-panel">
            <Board
              board={game.board}
              activePiece={game.active}
              ghostPiece={ghostPiece}
              clearingRows={game.clearingRows}
              hardDropFx={game.hardDropFx}
              animations={settings.animations}
            />

            <Overlay
              visible={overlay.visible}
              title={overlay.title}
              subtitle={overlay.subtitle}
              actions={overlay.actions}
            >
              {game.phase === GAME_PHASES.OVER ? (
                <div className="overlay-stats">
                  <div>
                    <span>Meilleur score</span>
                    <strong>{formatScore(bestScore)}</strong>
                  </div>
                  <div>
                    <span>Lignes</span>
                    <strong>{game.lines}</strong>
                  </div>
                </div>
              ) : null}
            </Overlay>
          </div>

          <aside className="sidebar">
            <div className="stats-grid">
              <StatCard accent="cyan" label="Score" value={formatScore(game.score)} />
              <StatCard accent="gold" label="Record" value={formatScore(bestScore)} />
              <StatCard label="Lignes" value={game.lines} />
              <StatCard label="Niveau" value={game.level} />
            </div>

            <section className="panel-card">
              <div className="panel-card__header">
                <h2>Prochaine pièce</h2>
                <span>{nextPieceType ?? '--'}</span>
              </div>
              <NextPiecePreview type={nextPieceType} />
            </section>

            <section className="panel-card">
              <div className="panel-card__header">
                <h2>Rythme</h2>
                <span>{speedModeLabel}</span>
              </div>
              <p className="panel-copy">
                Intervalle actuel : {game.dropInterval} ms. La vitesse combine uniquement les
                reglages actifs.
              </p>
            </section>

            <section className="panel-card">
              <div className="panel-card__header">
                <h2>Commandes</h2>
                <span>Clavier</span>
              </div>
              <div className="controls-list">
                {CONTROL_HINTS.map((hint) => (
                  <div key={hint.label} className="control-row">
                    <span>{hint.label}</span>
                    <kbd>{hint.value}</kbd>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel-card panel-card--compact">
              <div className="panel-card__header">
                <h2>Feedback</h2>
                <span>Arcade</span>
              </div>
              <div className={`score-badge ${game.scoreEvent ? 'score-badge--active' : ''}`}>
                {game.scoreEvent ? `${game.scoreEvent.label} +${game.scoreEvent.points}` : 'Prêt'}
              </div>
            </section>
          </aside>
        </section>
      </main>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={actions.updateSetting}
      />
    </div>
  );
}
