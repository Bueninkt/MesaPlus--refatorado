import placeholderAlimento from '../assets/images/placeholder-alimento.svg';
import placeholderAvatar from '../assets/images/placeholder-avatar.svg';

export const FALLBACK_MEDIA = {
  alimento: placeholderAlimento,
  avatar: placeholderAvatar,
};

export function resolveFallbackImage(fallbackType = 'alimento') {
  return fallbackType === 'avatar' ? placeholderAvatar : placeholderAlimento;
}

export const LANDING_MEDIA = {
  heroStage: {
    paoArtesanal:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=640&q=80',
    hortifrutiCesta:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=640&q=80',
    macaGala:
      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=640&q=80',
    tomateItaliano:
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=640&q=80',
    padariaLogo:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=320&q=80',
    hortifrutiLogo:
      'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=320&q=80',
  },
  gallery: [
    {
      id: 'padarias',
      label: 'Padarias Artesanais',
      alt: 'Pães artesanais frescos prontos para redistribuição solidária',
      url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'hortifruti',
      label: 'Hortifrútis & Feiras',
      alt: 'Banca organizada com frutas, verduras e legumes frescos',
      url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'cozinhas',
      label: 'Cozinhas Solidárias',
      alt: 'Voluntários preparando alimentos frescos em ação comunitária',
      url: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'mercados',
      label: 'Mercados Locais',
      alt: 'Cesta de mercearia com grãos, vegetais e alimentos selecionados',
      url: 'https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'comunidade',
      label: 'Entrega Direta',
      alt: 'Caixa de alimentos frescos separada para retirada por ONG parceira',
      url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=800&q=80',
    },
  ],
  bento: {
    problema:
      'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=800&q=80',
    beneficios:
      'https://images.unsplash.com/photo-1593113630400-ea4288922497?auto=format&fit=crop&w=800&q=80',
    parceiros:
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80',
  },
  howItWorks: {
    url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=960&q=80',
    alt: 'Seleção fresca de hortifrúti e mercearia conectada pelo catálogo MesaPlus',
  },
};

export const SEED_MEDIA = {
  empresas: {
    paoDourado:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=400&q=80',
    terraViva:
      'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=400&q=80',
    bomPreco:
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=400&q=80',
  },
  alimentos: {
    paesFranceses:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    macaGala:
      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=800&q=80',
    tomatesItalianos:
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
    leiteIntegral:
      'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=800&q=80',
    arrozTipo1:
      'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    boloDeMilho:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80',
  },
};
