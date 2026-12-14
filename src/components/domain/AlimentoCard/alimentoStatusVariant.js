export function getAlimentoStatusVariant(status) {
  switch (status) {
    case 'disponivel':
      return 'disponivel';
    case 'esgotado':
      return 'esgotado';
    case 'vencido':
      return 'vencido';
    case 'reservado':
      return 'reservado';
    case 'inativo':
    default:
      return 'neutral';
  }
}
