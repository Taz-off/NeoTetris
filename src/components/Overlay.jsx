export function Overlay({ visible, title, subtitle, actions = [], children }) {
  if (!visible) {
    return null;
  }

  return (
    <div className="glass-overlay">
      <div className="glass-overlay__card">
        <p className="eyebrow">Neon Stack</p>
        <h2>{title}</h2>
        {subtitle ? <p className="overlay-text">{subtitle}</p> : null}
        {children}
        <div className="overlay-actions">
          {actions.map((action) => (
            <button
              key={action.label}
              className={action.variant === 'secondary' ? 'secondary-button' : 'primary-button'}
              onClick={action.onClick}
              type="button"
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
