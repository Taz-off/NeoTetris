function SpeedSetting({ enabledKey, powerKey, title, description, settings, onChange }) {
  const enabled = Boolean(settings[enabledKey]);
  const power = settings[powerKey];

  return (
    <div className="setting-group">
      <label className="setting-row">
        <span>
          <strong>{title}</strong>
          <small>{description}</small>
        </span>
        <input
          checked={enabled}
          onChange={(event) => onChange(enabledKey, event.target.checked)}
          type="checkbox"
        />
      </label>
      <label className="setting-slider">
        <span>
          Puissance <strong>{power}</strong>/5
        </span>
        <input
          disabled={!enabled}
          max="5"
          min="1"
          onChange={(event) => onChange(powerKey, Number(event.target.value))}
          step="1"
          type="range"
          value={power}
        />
      </label>
    </div>
  );
}

export function SettingsPanel({ open, onClose, settings, onChange }) {
  return (
    <aside className={`settings-panel ${open ? 'settings-panel--open' : ''}`}>
      <div className="settings-panel__header">
        <div>
          <p className="eyebrow">Parametres</p>
          <h3>Partie personnalisee</h3>
        </div>
        <button className="icon-button" onClick={onClose} type="button" aria-label="Fermer">
          &times;
        </button>
      </div>

      <SpeedSetting
        description="Accelere la chute quand le score augmente."
        enabledKey="progressiveSpeed"
        onChange={onChange}
        powerKey="scoreSpeedPower"
        settings={settings}
        title="Vitesse selon le score"
      />

      <SpeedSetting
        description="Accelere la chute quand des blocs sont poses."
        enabledKey="progressiveBlocksSpeed"
        onChange={onChange}
        powerKey="blocksSpeedPower"
        settings={settings}
        title="Vitesse selon les blocs"
      />

      <SpeedSetting
        description="Accelere la chute pendant les minutes jouees."
        enabledKey="progressiveTimeSpeed"
        onChange={onChange}
        powerKey="timeSpeedPower"
        settings={settings}
        title="Vitesse selon la duree"
      />

      <label className="setting-row">
        <span>
          <strong>Animations</strong>
          <small>Ghost, lignes, hard drop et feedback visuels.</small>
        </span>
        <input
          checked={settings.animations}
          onChange={(event) => onChange('animations', event.target.checked)}
          type="checkbox"
        />
      </label>

      <label className="setting-row">
        <span>
          <strong>Son</strong>
          <small>Petits effets arcade synthetiques.</small>
        </span>
        <input
          checked={settings.sound}
          onChange={(event) => onChange('sound', event.target.checked)}
          type="checkbox"
        />
      </label>

      <div className="settings-note">
        Les reglages sont sauvegardes automatiquement dans le navigateur via localStorage.
      </div>
    </aside>
  );
}
