const DIA = 24 * 60 * 60 * 1000;
const inicioDoDia = (data) => new Date(data.getFullYear(), data.getMonth(), data.getDate());

/** "hoje às 14:05", "ontem às 9:30" ou "3 de março de 2026". */
export function quando(iso, agora = new Date()) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  const dias = Math.round((inicioDoDia(agora) - inicioDoDia(data)) / DIA);
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (dias === 0) return `hoje às ${hora}`;
  if (dias === 1) return `ontem às ${hora}`;
  return data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Quanto falta para um prazo: "2 dias", "5 horas", "menos de 1 hora". */
export function falta(iso, agora = new Date()) {
  const horas = Math.floor((new Date(iso) - agora) / (60 * 60 * 1000));
  if (horas >= 48) return `${Math.floor(horas / 24)} dias`;
  if (horas >= 24) return '1 dia';
  if (horas >= 2) return `${horas} horas`;
  if (horas === 1) return '1 hora';
  return 'menos de 1 hora';
}
