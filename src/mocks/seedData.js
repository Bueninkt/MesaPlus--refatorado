import { SEED_MEDIA } from '../config/mediaPresets';

function formatIsoDateOffset(daysFromToday) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSeedData() {
  const nowIso = new Date().toISOString();

  const usuarios = [
    {
      id: 1,
      tipo: 'usuario',
      nome: 'Mariana Silva',
      email: 'mariana.silva@mesaplus.local',
      cpf: '52998224725',
      telefone: '11987654321',
      foto: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      tipo: 'usuario',
      nome: 'Carlos Eduardo Souza',
      email: 'carlos.souza@mesaplus.local',
      cpf: '11144477735',
      telefone: '11976543210',
      foto: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const empresas = [
    {
      id: 1,
      tipo: 'empresa',
      nome: 'Padaria Pão Dourado',
      email: 'contato@paodourado.local',
      cnpjMei: '11222333000181',
      telefone: '1133445566',
      endereco: 'Rua das Flores, 120 - Centro, São Paulo - SP',
      foto: {
        url: SEED_MEDIA.empresas.paoDourado,
        publicId: 'mesaplus/seed/empresa-1',
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      tipo: 'empresa',
      nome: 'Hortifrúti Terra Viva',
      email: 'contato@terraviva.local',
      cnpjMei: '11444777000161',
      telefone: '1134567890',
      endereco: 'Av. Paulista, 890 - Bela Vista, São Paulo - SP',
      foto: {
        url: SEED_MEDIA.empresas.terraViva,
        publicId: 'mesaplus/seed/empresa-2',
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 3,
      tipo: 'empresa',
      nome: 'Mercado Bom Preço',
      email: 'doacoes@bompreco.local',
      cnpjMei: '33000167000101',
      telefone: '11998877665',
      endereco: 'Rua Vergueiro, 450 - Liberdade, São Paulo - SP',
      foto: {
        url: SEED_MEDIA.empresas.bomPreco,
        publicId: 'mesaplus/seed/empresa-3',
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const ongs = [
    {
      id: 1,
      tipo: 'ong',
      nome: 'Instituto Mesa Solidária',
      email: 'contato@mesasolidaria.local',
      telefone: '11912345678',
      foto: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      tipo: 'ong',
      nome: 'Associação Prato Cheio',
      email: 'contato@pratocheio.local',
      telefone: '11923456789',
      foto: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const credenciais = [
    { id: 1, role: 'usuario', userId: 1, email: 'mariana.silva@mesaplus.local', senha: 'MesaPlus@2026' },
    { id: 2, role: 'usuario', userId: 2, email: 'carlos.souza@mesaplus.local', senha: 'MesaPlus@2026' },
    { id: 3, role: 'empresa', userId: 1, email: 'contato@paodourado.local', senha: 'MesaPlus@2026' },
    { id: 4, role: 'empresa', userId: 2, email: 'contato@terraviva.local', senha: 'MesaPlus@2026' },
    { id: 5, role: 'empresa', userId: 3, email: 'doacoes@bompreco.local', senha: 'MesaPlus@2026' },
    { id: 6, role: 'ong', userId: 1, email: 'contato@mesasolidaria.local', senha: 'MesaPlus@2026' },
    { id: 7, role: 'ong', userId: 2, email: 'contato@pratocheio.local', senha: 'MesaPlus@2026' },
  ];

  const categorias = [
    { id: 1, nome: 'Hortifrúti' },
    { id: 2, nome: 'Padaria' },
    { id: 3, nome: 'Laticínios' },
    { id: 4, nome: 'Grãos e Cereais' },
    { id: 5, nome: 'Bebidas' },
    { id: 6, nome: 'Mercearia' },
  ];

  const tiposPeso = [
    { id: 1, tipo: 'kg' },
    { id: 2, tipo: 'g' },
    { id: 3, tipo: 'L' },
    { id: 4, tipo: 'ml' },
    { id: 5, tipo: 'un' },
  ];

  const alimentos = [
    {
      id: 1,
      empresaId: 1,
      nome: 'Pães Franceses do Dia',
      descricao: 'Cesta com pães franceses frescos produzidos pela manhã, prontos para consumo.',
      dataValidade: formatIsoDateOffset(2),
      quantidade: 15,
      peso: 500,
      tipoPesoId: 2,
      categoriaIds: [2],
      imagem: {
        url: SEED_MEDIA.alimentos.paesFranceses,
        publicId: 'mesaplus/seed/alimento-1',
      },
      status: 'disponivel',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      empresaId: 2,
      nome: 'Caixas de Maçã Gala',
      descricao: 'Maçãs selecionadas com pequenas marcas estéticas, ideais para consumo imediato ou sucos.',
      dataValidade: formatIsoDateOffset(7),
      quantidade: 8,
      peso: 3,
      tipoPesoId: 1,
      categoriaIds: [1],
      imagem: {
        url: SEED_MEDIA.alimentos.macaGala,
        publicId: 'mesaplus/seed/alimento-2',
      },
      status: 'disponivel',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 3,
      empresaId: 2,
      nome: 'Tomates Italianos Maduros',
      descricao: 'Lote de tomates maduros perfeitos para molhos e refeições comunitárias.',
      dataValidade: formatIsoDateOffset(4),
      quantidade: 10,
      peso: 2.5,
      tipoPesoId: 1,
      categoriaIds: [1],
      imagem: {
        url: SEED_MEDIA.alimentos.tomatesItalianos,
        publicId: 'mesaplus/seed/alimento-3',
      },
      status: 'disponivel',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 4,
      empresaId: 3,
      nome: 'Leite Integral UHT',
      descricao: 'Caixas de leite integral 1 litro com validade próxima.',
      dataValidade: formatIsoDateOffset(12),
      quantidade: 20,
      peso: 1,
      tipoPesoId: 3,
      categoriaIds: [3, 5],
      imagem: {
        url: SEED_MEDIA.alimentos.leiteIntegral,
        publicId: 'mesaplus/seed/alimento-4',
      },
      status: 'disponivel',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 5,
      empresaId: 3,
      nome: 'Arroz Tipo 1 Pacote',
      descricao: 'Pacotes de arroz branco tipo 1 sem avarias na embalagem.',
      dataValidade: formatIsoDateOffset(45),
      quantidade: 12,
      peso: 5,
      tipoPesoId: 1,
      categoriaIds: [4, 6],
      imagem: {
        url: SEED_MEDIA.alimentos.arrozTipo1,
        publicId: 'mesaplus/seed/alimento-5',
      },
      status: 'disponivel',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 6,
      empresaId: 1,
      nome: 'Bolo de Milho Caseiro',
      descricao: 'Bolos de milho inteiros preparados no dia anterior, embalados individualmente.',
      dataValidade: formatIsoDateOffset(1),
      quantidade: 0,
      peso: 1,
      tipoPesoId: 5,
      categoriaIds: [2],
      imagem: {
        url: SEED_MEDIA.alimentos.boloDeMilho,
        publicId: 'mesaplus/seed/alimento-6',
      },
      status: 'esgotado',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const pedidos = [
    {
      id: 1,
      solicitanteTipo: 'ong',
      solicitanteId: 1,
      alimentoId: 2,
      empresaId: 2,
      quantidade: 2,
      status: 'reservado',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 2,
      solicitanteTipo: 'usuario',
      solicitanteId: 1,
      alimentoId: 1,
      empresaId: 1,
      quantidade: 1,
      status: 'reservado',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 3,
      solicitanteTipo: 'usuario',
      solicitanteId: 2,
      alimentoId: 6,
      empresaId: 1,
      quantidade: 2,
      status: 'reservado',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const favoritos = [
    {
      id: 1,
      solicitanteTipo: 'ong',
      solicitanteId: 1,
      empresaId: 2,
      createdAt: nowIso,
    },
    {
      id: 2,
      solicitanteTipo: 'usuario',
      solicitanteId: 1,
      empresaId: 1,
      createdAt: nowIso,
    },
  ];

  return {
    usuarios,
    empresas,
    ongs,
    credenciais,
    passwordResets: [],
    categorias,
    tiposPeso,
    alimentos,
    pedidos,
    favoritos,
  };
}
