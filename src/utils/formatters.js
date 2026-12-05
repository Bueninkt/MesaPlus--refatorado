const STATUS_LABELS = {
  disponivel: 'Disponível',
  esgotado: 'Esgotado',
  vencido: 'Vencido',
  inativo: 'Inativo',
  reservado: 'Reservado',
  cancelado: 'Cancelado',
};

const TIPO_PESO_LABELS = {
  kg: 'Quilograma',
  g: 'Grama',
  l: 'Litro',
  ml: 'Mililitro',
  un: 'Unidade',
};

export function formatDateBR(dateStr) {
  if (!dateStr) return '';

  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateStr);
  }

  return new Intl.DateTimeFormat('pt-BR').format(parsed);
}

export function formatPeso(peso, tipoPeso) {
  if (peso === null || peso === undefined || peso === '') return '';

  const numericPeso = Number(peso);
  const formattedNumber = Number.isFinite(numericPeso)
    ? numericPeso.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
    : String(peso);

  const unit =
    typeof tipoPeso === 'string'
      ? tipoPeso
      : tipoPeso && typeof tipoPeso === 'object'
        ? tipoPeso.tipo || ''
        : '';

  return unit ? `${formattedNumber} ${unit}` : formattedNumber;
}

export function formatStatus(status) {
  if (!status) return '';
  return STATUS_LABELS[status] || String(status);
}

export function formatTipoPesoLabel(tipoPeso) {
  const raw =
    typeof tipoPeso === 'string'
      ? tipoPeso
      : tipoPeso && typeof tipoPeso === 'object'
        ? tipoPeso.tipo || ''
        : '';

  const trimmed = String(raw).trim();
  if (!trimmed) return '';

  return TIPO_PESO_LABELS[trimmed.toLowerCase()] || trimmed;
}
