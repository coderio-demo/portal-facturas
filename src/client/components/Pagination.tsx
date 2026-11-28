interface Props {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (pageSize: number) => void;
}

export function Pagination({ page, totalPages, total, pageSize, onPage, onPageSize }: Props) {
  return (
    <nav className="pagination" aria-label="Paginacion">
      <span>{total} resultados</span>
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Anterior
      </button>
      <span>
        Pagina {page} de {totalPages}
      </span>
      <button type="button" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Siguiente
      </button>
      <label>
        Por pagina
        <select value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))}>
          {[10, 25, 50].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}
