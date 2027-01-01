const SidePanel = ({ title, isOpen, onClose, children }) => (
  <aside
    className={`side-panel ${isOpen ? "side-panel--open" : ""}`}
    aria-label={title}
  >
    <header className="side-panel__header">
      <h2 className="side-panel__title">{title}</h2>
      <button
        className="button button--small side-panel__close"
        type="button"
        onClick={onClose}
      >
        Close
      </button>
    </header>
    {children}
  </aside>
);

export default SidePanel;
