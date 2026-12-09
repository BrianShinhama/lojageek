'use client';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [tema, setTema] = useState('escuro');

  useEffect(() => {
    setTema(document.documentElement.dataset.tema || 'escuro');
  }, []);

  function alternar() {
    const novo = tema === 'escuro' ? 'claro' : 'escuro';
    document.documentElement.dataset.tema = novo;
    try { localStorage.setItem('tema', novo); } catch {}
    setTema(novo);
  }

  return (
    <button className="btn secundario pequeno" onClick={alternar} aria-label="Alternar entre modo claro e escuro">
      {tema === 'escuro' ? '☀️ Claro' : '🌙 Escuro'}
    </button>
  );
}
