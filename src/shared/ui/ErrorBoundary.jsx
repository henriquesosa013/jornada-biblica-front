import { Component } from 'react';
import { Link } from 'react-router-dom';
import AvisoNaTela from './AvisoNaTela.jsx';

/**
 * Proteção contra erro de tela: um erro inesperado em uma área mostra "Algo deu errado nesta
 * área." com link para a página inicial, e o menu (fora da proteção) continua funcionando.
 */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('Erro inesperado em uma área do site.', error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="py-4" data-testid="erro-da-area">
        <AvisoNaTela variant="error">Algo deu errado nesta área.</AvisoNaTela>
        <Link to="/" data-testid="erro-da-area-inicio">
          Voltar à página inicial
        </Link>
      </div>
    );
  }
}
