import { useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { env } from './config/env';
import { maskPhone, maskCPF, maskCNPJ } from './utils/masks';
import { isValidCPF, isValidCNPJ, isDateTodayOrFuture } from './utils/validators';
import { formatDateBR, formatPeso, formatStatus } from './utils/formatters';
import { normalizeError } from './utils/errors';
import { cpfSchema, cnpjMeiSchema, senhaSchema } from './schemas/commonSchemas';
import { DB_STORAGE_KEY, readDb, resetMockDb } from './services/mockStorage';
import { catalogoAuxService } from './services/catalogoAuxService';
import { mediaService } from './services/mediaService';
import placeholderAvatar from './assets/images/placeholder-avatar.svg';
import placeholderAlimento from './assets/images/placeholder-alimento.svg';

const sectionStyle = {
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-md)',
  padding: 'var(--space-5)',
  backgroundColor: 'var(--color-surface)',
  display: 'grid',
  gap: 'var(--space-3)',
};

const inputStyle = {
  padding: 'var(--space-2) var(--space-3)',
  border: '1px solid var(--color-border-strong)',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--color-bg)',
  width: '100%',
};

const buttonStyle = {
  padding: 'var(--space-2) var(--space-4)',
  border: 'none',
  borderRadius: 'var(--radius-sm)',
  backgroundColor: 'var(--color-accent)',
  color: 'var(--color-text-inverse)',
  fontWeight: 600,
};

function computeDbSummary() {
  const db = readDb();
  const hasLeak = [...(db.usuarios || []), ...(db.empresas || []), ...(db.ongs || [])].some(
    (item) => Object.prototype.hasOwnProperty.call(item, 'senha')
  );

  return {
    storageKey: DB_STORAGE_KEY,
    hasSenhaLeak: hasLeak,
    counts: {
      usuarios: db.usuarios?.length ?? 0,
      empresas: db.empresas?.length ?? 0,
      ongs: db.ongs?.length ?? 0,
      credenciais: db.credenciais?.length ?? 0,
      categorias: db.categorias?.length ?? 0,
      tiposPeso: db.tiposPeso?.length ?? 0,
      alimentos: db.alimentos?.length ?? 0,
      pedidos: db.pedidos?.length ?? 0,
      favoritos: db.favoritos?.length ?? 0,
    },
  };
}

function App() {
  const [phoneInput, setPhoneInput] = useState('11987654321');
  const [cpfInput, setCpfInput] = useState('52998224725');
  const [cnpjInput, setCnpjInput] = useState('11222333000181');
  const [senhaInput, setSenhaInput] = useState('MesaPlus@2026');
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 10));

  const [dbSummary, setDbSummary] = useState(() => computeDbSummary());
  const [categorias, setCategorias] = useState([]);
  const [tiposPeso, setTiposPeso] = useState([]);
  const [loadingAux, setLoadingAux] = useState(true);

  const [uploadedMedia, setUploadedMedia] = useState(null);
  const [mediaError, setMediaError] = useState(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const refreshDbSummary = () => {
    setDbSummary(computeDbSummary());
  };

  const loadCatalogoAux = async () => {
    setLoadingAux(true);
    try {
      const [cats, pesos] = await Promise.all([
        catalogoAuxService.listCategorias(),
        catalogoAuxService.listTiposPeso(),
      ]);
      setCategorias(cats);
      setTiposPeso(pesos);
    } catch (error) {
      const appErr = normalizeError(error);
      toast.error(appErr.message);
    } finally {
      setLoadingAux(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      catalogoAuxService.listCategorias(),
      catalogoAuxService.listTiposPeso(),
    ])
      .then(([cats, pesos]) => {
        if (!active) return;
        setCategorias(cats);
        setTiposPeso(pesos);
      })
      .catch((error) => {
        if (!active) return;
        toast.error(normalizeError(error).message);
      })
      .finally(() => {
        if (active) setLoadingAux(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleResetDb = () => {
    resetMockDb();
    refreshDbSummary();
    loadCatalogoAux();
    toast.success('Banco mockado restaurado para o seed inicial.');
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingMedia(true);
    setMediaError(null);
    try {
      const asset = await mediaService.uploadImage(file, { folder: 'diagnostico' });
      setUploadedMedia(asset);
      toast.success(`Imagem enviada: ${asset.publicId}`);
    } catch (error) {
      const appErr = normalizeError(error);
      setMediaError(`${appErr.code} (${appErr.status}): ${appErr.message}`);
      toast.error(appErr.message);
    } finally {
      setUploadingMedia(false);
      event.target.value = '';
    }
  };

  const handleRemoveMedia = async () => {
    if (!uploadedMedia?.publicId) return;
    try {
      const result = await mediaService.removeImage(uploadedMedia.publicId);
      if (result.removed) {
        setUploadedMedia(null);
        toast.success(`Imagem removida: ${result.publicId}`);
      }
    } catch (error) {
      const appErr = normalizeError(error);
      toast.error(appErr.message);
    }
  };

  const cpfValidation = cpfSchema.safeParse(cpfInput);
  const cnpjValidation = cnpjMeiSchema.safeParse(cnpjInput);
  const senhaValidation = senhaSchema.safeParse(senhaInput);

  return (
    <main style={{ maxWidth: '960px', margin: '0 auto', padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-6)' }}>
      <Toaster position="top-right" richColors />

      <header style={{ display: 'grid', gap: 'var(--space-2)' }}>
        <h1 style={{ fontSize: 'var(--text-2xl)' }}>MesaPlus v2 — Painel de Diagnóstico (Fase 01)</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          Ambiente: <code>useMocks={String(env.useMocks)}</code> |{' '}
          <code>mockDelayMs={env.mockDelayMs}ms</code> |{' '}
          <code>apiUrl={env.apiUrl}</code>
        </p>
      </header>

      <section style={sectionStyle}>
        <h2 style={{ fontSize: 'var(--text-lg)' }}>1. Utilitários, Máscaras e Schemas Zod</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-4)' }}>
          <label style={{ display: 'grid', gap: 'var(--space-1)' }}>
            <span>Telefone (máscara)</span>
            <input
              style={inputStyle}
              value={maskPhone(phoneInput)}
              onChange={(e) => setPhoneInput(e.target.value)}
            />
          </label>

          <label style={{ display: 'grid', gap: 'var(--space-1)' }}>
            <span>CPF (dígitos verificadores)</span>
            <input
              style={inputStyle}
              value={maskCPF(cpfInput)}
              onChange={(e) => setCpfInput(e.target.value)}
            />
            <small style={{ color: cpfValidation.success ? 'var(--color-success)' : 'var(--color-error)' }}>
              isValidCPF: {String(isValidCPF(cpfInput))} |{' '}
              {cpfValidation.success ? 'Zod OK' : cpfValidation.error.issues[0]?.message}
            </small>
          </label>

          <label style={{ display: 'grid', gap: 'var(--space-1)' }}>
            <span>CNPJ/MEI (dígitos verificadores)</span>
            <input
              style={inputStyle}
              value={maskCNPJ(cnpjInput)}
              onChange={(e) => setCnpjInput(e.target.value)}
            />
            <small style={{ color: cnpjValidation.success ? 'var(--color-success)' : 'var(--color-error)' }}>
              isValidCNPJ: {String(isValidCNPJ(cnpjInput))} |{' '}
              {cnpjValidation.success ? 'Zod OK' : cnpjValidation.error.issues[0]?.message}
            </small>
          </label>

          <label style={{ display: 'grid', gap: 'var(--space-1)' }}>
            <span>Senha (10-14 chars, Aa + especial)</span>
            <input
              style={inputStyle}
              value={senhaInput}
              onChange={(e) => setSenhaInput(e.target.value)}
            />
            <small style={{ color: senhaValidation.success ? 'var(--color-success)' : 'var(--color-error)' }}>
              {senhaValidation.success ? 'Senha válida pelo senhaSchema' : senhaValidation.error.issues[0]?.message}
            </small>
          </label>

          <label style={{ display: 'grid', gap: 'var(--space-1)' }}>
            <span>Data de Validade (YYYY-MM-DD)</span>
            <input
              type="date"
              style={inputStyle}
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
            />
            <small>
              BR: {formatDateBR(dateInput)} | Hoje/Futura: {String(isDateTodayOrFuture(dateInput))}
            </small>
          </label>

          <div style={{ display: 'grid', gap: 'var(--space-1)', alignContent: 'start' }}>
            <span>Formatadores</span>
            <small>Peso: {formatPeso(2.5, { tipo: 'kg' })}</small>
            <small>Status: {formatStatus('disponivel')} / {formatStatus('esgotado')}</small>
          </div>
        </div>
      </section>

      <section style={sectionStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: 'var(--text-lg)' }}>2. Seed e mockStorage ({DB_STORAGE_KEY})</h2>
          <button type="button" style={buttonStyle} onClick={handleResetDb}>
            Resetar Banco Mockado
          </button>
        </div>
        {dbSummary && (
          <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
            <p style={{ fontSize: 'var(--text-sm)', color: dbSummary.hasSenhaLeak ? 'var(--color-error)' : 'var(--color-success)' }}>
              Exposição de senha em usuarios/empresas/ongs: {dbSummary.hasSenhaLeak ? 'DETECTADA' : 'Nenhuma (segregado em credenciais)'}
            </p>
            <pre style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', backgroundColor: 'var(--color-surface-muted)', padding: 'var(--space-3)', borderRadius: 'var(--radius-sm)', overflowX: 'auto' }}>
              {JSON.stringify(dbSummary.counts, null, 2)}
            </pre>
          </div>
        )}
      </section>

      <section style={sectionStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          <h2 style={{ fontSize: 'var(--text-lg)' }}>3. catalogoAuxService</h2>
          <button type="button" style={buttonStyle} onClick={loadCatalogoAux} disabled={loadingAux}>
            {loadingAux ? 'Carregando...' : 'Recarregar Auxiliares'}
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-4)' }}>
          <div>
            <strong>Categorias ({categorias.length})</strong>
            <ul style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
              {categorias.map((cat) => (
                <li key={cat.id}>• {cat.id}: {cat.nome}</li>
              ))}
            </ul>
          </div>
          <div>
            <strong>Tipos de Peso ({tiposPeso.length})</strong>
            <ul style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
              {tiposPeso.map((tp) => (
                <li key={tp.id}>• {tp.id}: {tp.tipo}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section style={sectionStyle}>
        <h2 style={{ fontSize: 'var(--text-lg)' }}>4. mediaService (Padrão Cloudinary) e Placeholders Locais</h2>
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center', flexWrap: 'wrap' }}>
          <img src={placeholderAvatar} alt="Placeholder avatar" width={64} height={64} />
          <img src={placeholderAlimento} alt="Placeholder alimento" width={128} height={80} />
          <label style={{ display: 'grid', gap: 'var(--space-1)' }}>
            <span>Testar upload (PNG/JPEG/WEBP até 5 MB; envie outro tipo para testar AppError)</span>
            <input type="file" onChange={handleFileChange} disabled={uploadingMedia} />
          </label>
        </div>

        {uploadingMedia && <p style={{ fontSize: 'var(--text-sm)' }}>Processando imagem...</p>}

        {mediaError && (
          <p style={{ color: 'var(--color-error)', backgroundColor: 'var(--color-error-bg)', padding: 'var(--space-3)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}>
            {mediaError}
          </p>
        )}

        {uploadedMedia && (
          <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
            <img
              src={uploadedMedia.url}
              alt="Preview do upload"
              style={{ maxWidth: '240px', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
            <p style={{ fontSize: 'var(--text-sm)' }}>
              <strong>publicId:</strong> <code>{uploadedMedia.publicId}</code>
            </p>
            <button type="button" style={buttonStyle} onClick={handleRemoveMedia}>
              Remover Imagem (removeImage)
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
