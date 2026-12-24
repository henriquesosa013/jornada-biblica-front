import { Alert } from 'react-bootstrap';

const VARIANTS = { success: 'success', info: 'info', error: 'danger' };
// Ícone nas variantes de sucesso e de erro: o aviso nunca depende só da cor (NFR4.1).
const ICONS = { success: '✓', error: '✕' };

/**
 * Aviso na tela: sucesso, informação ou erro. Sempre com texto; ícone em sucesso e erro.
 * O conteúdo entra como texto (o React escapa), nunca como HTML bruto (NFR5.6).
 */
export default function AvisoNaTela({ variant = 'info', children, testId, className }) {
  const bootstrapVariant = VARIANTS[variant];
  if (!bootstrapVariant) {
    throw new Error(`AvisoNaTela: variante desconhecida "${variant}".`);
  }
  const icon = ICONS[variant];
  return (
    <Alert
      variant={bootstrapVariant}
      transition={false}
      role={variant === 'error' ? 'alert' : 'status'}
      className={className ? `surge ${className}` : 'surge'}
      data-testid={testId ?? `aviso-${variant}`}
    >
      {icon ? (
        <span aria-hidden="true" className="me-2 fw-bold">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </Alert>
  );
}
