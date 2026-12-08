export default function Sidebar({ title, items, activeKey, onSelect }) {
  return (
    <aside className="sidebar" aria-label={title || 'Sidebar'}>
      {title && <h2 className="sidebar-title">{title}</h2>}
      <nav className="sidebar-nav">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(item.key)}
            >
              {Icon && <Icon size={17} />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
