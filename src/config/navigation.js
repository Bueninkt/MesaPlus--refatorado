export const PUBLIC_NAV_LINKS = [
  { label: 'Sobre Nós', href: '#sobre-nos' },
  { label: 'O Problema', href: '#problema' },
  { label: 'Próximos Passos', href: '#proximos-passos' },
  { label: 'Benefícios', href: '#beneficios' },
];

export const ROLE_LABELS = {
  empresa: 'Empresa',
  ong: 'ONG',
  usuario: 'Cidadão',
};

export const DEFAULT_ROUTE_BY_ROLE = {
  empresa: '/app/empresa/alimentos',
  ong: '/app/catalogo',
  usuario: '/app/catalogo',
};

const BENEFICIARIO_NAV_ITEMS = [
  { label: 'Catálogo', to: '/app/catalogo' },
  { label: 'Meus Pedidos', to: '/app/pedidos' },
  { label: 'Favoritos', to: '/app/favoritos' },
  { label: 'Sobre Nós', to: '/app/sobre-nos' },
  { label: 'Meu Perfil', to: '/app/perfil' },
];

export const NAV_ITEMS_BY_ROLE = {
  empresa: [
    { label: 'Meus Alimentos', to: '/app/empresa/alimentos' },
    { label: 'Cadastrar Alimento', to: '/app/empresa/alimentos/novo' },
    { label: 'Sobre Nós', to: '/app/sobre-nos' },
    { label: 'Meu Perfil', to: '/app/perfil' },
  ],
  ong: BENEFICIARIO_NAV_ITEMS,
  usuario: BENEFICIARIO_NAV_ITEMS,
};
