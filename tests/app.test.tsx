import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../src/App';

describe('Núcleo Digital App', () => {
  it('renderiza a página inicial com os 3 temas configurados', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText('Núcleo Digital')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Como funciona a IA/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Como funciona banco de dados/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Dicas de informática/i })).toBeInTheDocument();
  });

  it('filtra publicações pela barra de busca', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const searchInput = screen.getByLabelText('Buscar publicações');
    fireEvent.change(searchInput, { target: { value: 'Passkeys' } });

    expect(screen.getByText(/2FA e Passkeys/i)).toBeInTheDocument();
    expect(screen.queryByText(/índices B-Tree/i)).not.toBeInTheDocument();
  });

  it('exibe a página de artigo com o bloco de fontes verificadas', () => {
    render(
      <MemoryRouter initialEntries={['/post/como-llms-funcionam-por-baixo-dos-panos']}>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByText(/Fontes confiáveis verificadas/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Attention Is All You Need/i })).toHaveAttribute(
      'href',
      'https://arxiv.org/abs/1706.03762'
    );
  });

  it('alterna entre modo claro e escuro', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const toggleButton = screen.getByRole('button', { name: /Ativar modo/i });
    const initialTheme = document.documentElement.getAttribute('data-theme');
    fireEvent.click(toggleButton);
    expect(document.documentElement.getAttribute('data-theme')).not.toBe(initialTheme);
  });
});
