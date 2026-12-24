import { Link, NavLink } from 'react-router-dom';
import { Moon, Sun } from 'lucide-react';
import type { Topic } from '../domain/types';
import type { ThemeMode } from '../hooks/useTheme';

interface HeaderProps {
  topics: Topic[];
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({ topics, theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="Núcleo Digital - Página inicial">
          <span className="brand-mark" aria-hidden="true">
            ND
          </span>
          <span className="brand-title">Núcleo Digital</span>
        </Link>

        <nav className="nav-links" aria-label="Navegação por temas">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Início
          </NavLink>
          {topics.map((topic) => (
            <NavLink
              key={topic.slug}
              to={`/tema/${topic.slug}`}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {topic.shortTitle}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
