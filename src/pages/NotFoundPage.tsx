import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container">
      <div className="empty-state">
        <h1>Página não encontrada (404)</h1>
        <p>O endereço acessado não corresponde a nenhum tema ou publicação do Núcleo Digital.</p>
        <Link to="/" className="back-link">
          <ArrowLeft size={16} /> Voltar para o início
        </Link>
      </div>
    </div>
  );
}
