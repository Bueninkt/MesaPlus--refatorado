import { Filter, RotateCcw, Search, X } from 'lucide-react';
import { formatDateBR } from '../../../utils/formatters';
import { Badge, Card, Input, Select } from '../../ui';
import styles from './FiltrosCatalogo.module.css';

export function FiltrosCatalogo({
  filters,
  categorias = [],
  empresas = [],
  onChange,
  onReset,
  isLoadingOptions = false,
}) {
  const safeFilters = {
    busca: filters?.busca ?? '',
    categoriaId: filters?.categoriaId ?? null,
    empresaId: filters?.empresaId ?? null,
    dataValidadeAte: filters?.dataValidadeAte ?? '',
  };

  function updateField(field, value) {
    onChange?.({
      ...safeFilters,
      [field]: value,
    });
  }

  const categoriaOptions = categorias.map((cat) => ({
    value: String(cat.id),
    label: cat.nome,
  }));

  const empresaOptions = empresas.map((emp) => ({
    value: String(emp.id),
    label: emp.nome,
  }));

  const activeChips = [];

  if (safeFilters.busca.trim()) {
    activeChips.push({
      key: 'busca',
      label: `Busca: "${safeFilters.busca.trim()}"`,
      onRemove: () => updateField('busca', ''),
    });
  }

  if (safeFilters.categoriaId !== null && safeFilters.categoriaId !== '') {
    const foundCat = categorias.find((c) => Number(c.id) === Number(safeFilters.categoriaId));
    activeChips.push({
      key: 'categoriaId',
      label: `Categoria: ${foundCat?.nome || safeFilters.categoriaId}`,
      onRemove: () => updateField('categoriaId', null),
    });
  }

  if (safeFilters.empresaId !== null && safeFilters.empresaId !== '') {
    const foundEmp = empresas.find((e) => Number(e.id) === Number(safeFilters.empresaId));
    activeChips.push({
      key: 'empresaId',
      label: `Empresa: ${foundEmp?.nome || safeFilters.empresaId}`,
      onRemove: () => updateField('empresaId', null),
    });
  }

  if (safeFilters.dataValidadeAte) {
    activeChips.push({
      key: 'dataValidadeAte',
      label: `Validade até: ${formatDateBR(safeFilters.dataValidadeAte)}`,
      onRemove: () => updateField('dataValidadeAte', ''),
    });
  }

  const activeCount = activeChips.length;

  return (
    <Card padding="md" className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span className={styles.filterIconWrap} aria-hidden="true">
            <Filter size={15} />
          </span>
          <h2 className={styles.title}>Filtrar alimentos</h2>
          {activeCount > 0 && (
            <Badge variant="mint">
              {activeCount} {activeCount === 1 ? 'ativo' : 'ativos'}
            </Badge>
          )}
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className={styles.clearButton}
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Limpar</span>
        </button>
      </div>

      <div className={styles.grid}>
        <div className={styles.searchField}>
          <Input
            label="Buscar alimento ou empresa"
            type="search"
            value={safeFilters.busca}
            onChange={(event) => updateField('busca', event.target.value)}
            placeholder="Ex.: pão francês, maçã, Terra Viva..."
            className={styles.searchInput}
          />
          <Search size={16} aria-hidden="true" className={styles.searchIcon} />
        </div>

        <Select
          label="Categoria"
          placeholder="Todas as categorias"
          options={categoriaOptions}
          value={safeFilters.categoriaId !== null ? String(safeFilters.categoriaId) : ''}
          onChange={(event) => {
            const val = event.target.value;
            updateField('categoriaId', val ? Number(val) : null);
          }}
          disabled={isLoadingOptions}
        />

        <Select
          label="Empresa"
          placeholder="Todas as empresas"
          options={empresaOptions}
          value={safeFilters.empresaId !== null ? String(safeFilters.empresaId) : ''}
          onChange={(event) => {
            const val = event.target.value;
            updateField('empresaId', val ? Number(val) : null);
          }}
          disabled={isLoadingOptions}
        />

        <Input
          label="Validade até"
          type="date"
          value={safeFilters.dataValidadeAte}
          onChange={(event) => updateField('dataValidadeAte', event.target.value)}
        />
      </div>

      {activeChips.length > 0 && (
        <div className={styles.chipsRow} aria-label="Filtros ativos">
          {activeChips.map((chip) => (
            <span key={chip.key} className={styles.chip}>
              <span>{chip.label}</span>
              <button
                type="button"
                className={styles.chipRemove}
                onClick={chip.onRemove}
                aria-label={`Remover filtro ${chip.label}`}
              >
                <X size={13} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}
