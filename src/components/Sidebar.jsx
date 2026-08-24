/** Navigation latérale : items filtrés par rôle + carte utilisateur. */
import { C, GRADIENT } from '../theme.js';
import { Icon } from './Icon.jsx';

const LOGO_URL = 'https://www.rhonesolairepro.com/wp-content/uploads/2024/04/logo_rsp.svg';

/** `admin: true` = visible uniquement pour les administrateurs. */
const NAV_ITEMS = [
  { id: 'builder', label: 'Builder', icon: 'layout' },
  { id: 'formulaire', label: 'Formulaire', sub: 'Aperçu prospect', icon: 'doc' },
  { id: 'dashboard', label: 'Analyse', sub: 'Stats & performance', icon: 'chart', admin: true },
  { id: 'commerciaux', label: 'Commerciaux', icon: 'users', admin: true },
];

export function Sidebar({ view, setView, isAdmin, user, questionCount, commercialCount, onLogout }) {
  const items = NAV_ITEMS.filter((i) => !i.admin || isAdmin).map((i) => ({
    ...i,
    sub:
      i.sub ??
      (i.id === 'builder' ? `${questionCount} questions` : `${commercialCount} comptes`),
  }));

  return (
    <aside
      style={{
        width: 248,
        background: C.navyDeep,
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}
    >
      <div style={{ padding: '22px 18px 18px', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src={LOGO_URL} alt="Rhône Solaire Pro" style={{ height: 68, width: 169, display: 'block' }} />
        </div>
      </div>

      <nav style={{ flex: 1, padding: '14px 12px' }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '.08em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,.28)',
            padding: '0 8px',
            marginBottom: 10,
          }}
        >
          Navigation
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map((item) => {
            const active = view === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setView(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 12px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: active ? 'rgba(255,190,0,.14)' : 'transparent',
                  transition: 'background .15s',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: active ? 'rgba(255,190,0,.22)' : 'rgba(255,255,255,.06)',
                  }}
                >
                  <Icon name={item.icon} size={16} color={active ? C.orange : 'rgba(255,255,255,.6)'} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: active ? 700 : 500,
                      color: active ? C.orange : 'rgba(255,255,255,.75)',
                      lineHeight: 1.3,
                    }}
                  >
                    {item.label}
                  </div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', marginTop: 1 }}>{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      <div style={{ padding: '14px 12px', borderTop: '1px solid rgba(255,255,255,.07)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 12px',
            borderRadius: 10,
            background: 'rgba(255,255,255,.06)',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: GRADIENT.brand,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              fontWeight: 800,
              color: C.navy,
              flexShrink: 0,
            }}
          >
            {user?.initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: C.white,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user?.name}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)' }}>
              {isAdmin ? 'Administrateur' : 'Commercial'}
            </div>
          </div>
          <button
            onClick={onLogout}
            title="Déconnexion"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'rgba(255,255,255,.3)',
              padding: 4,
              lineHeight: 1,
              display: 'flex',
            }}
          >
            <Icon name="logout" size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
