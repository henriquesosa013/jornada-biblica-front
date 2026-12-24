import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './shared/theme.css';
import AppShell from './app/AppShell.jsx';
import { aplicarAparencia, lerAparencia } from './shared/aparencia.js';
import { ServicesProvider } from './shared/services.jsx';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Elemento #root não encontrado em index.html.');
}

// Antes do primeiro desenho, para a tela não piscar na cor errada.
aplicarAparencia(lerAparencia());

createRoot(rootElement).render(
  <StrictMode>
    <ServicesProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ServicesProvider>
  </StrictMode>,
);
