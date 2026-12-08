import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { obtenerEstilos } from '../services/estilosService';
import './Estilos.css';

export default function Estilos() {
    const [estilos, setEstilos] = useState([]);
    const [paginacion, setPaginacion] = useState({ page: 1, totalPaginas: 1, totalRegistros: 0 });
    
    // Estados de filtros
    const [q, setQ] = useState('');
    const [precioMin, setPrecioMin] = useState('');
    const [precioMax, setPrecioMax] = useState('');
    const [page, setPage] = useState(1);

    // Estados de interfaz
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        cargarEstilos();
    }, [page]);

    async function cargarEstilos(paginaForzada = page) {
        setCargando(true);
        setError('');
        try {
            const respuesta = await obtenerEstilos({
                q: q.trim(),
                precioMin,
                precioMax,
                page: paginaForzada,
                limit: 8
            });
            setEstilos(respuesta.estilos || []);
            if (respuesta.paginacion) {
                setPaginacion(respuesta.paginacion);
            }
        } catch (err) {
            setError(err.message || 'Error al cargar el catálogo de estilos');
        } finally {
            setCargando(false);
        }
    }

    function manejarBuscar(e) {
        e.preventDefault();
        setPage(1);
        cargarEstilos(1);
    }

    function limpiarFiltros() {
        setQ('');
        setPrecioMin('');
        setPrecioMax('');
        setPage(1);
        setError('');
        setCargando(true);
        obtenerEstilos({ page: 1, limit: 8 })
            .then((res) => {
                setEstilos(res.estilos || []);
                if (res.paginacion) setPaginacion(res.paginacion);
            })
            .catch((err) => setError(err.message))
            .finally(() => setCargando(false));
    }

    return (
        <div className="page-container catalog-page">
            <header className="page-header">
                <p className="page-eyebrow">Colección</p>
                <h1 className="page-title">Estilos de calzado</h1>
                <p className="page-description">
                    Consulta los modelos disponibles y encuentra sus especificaciones.
                </p>
            </header>

            <form className="catalog-filters" onSubmit={manejarBuscar}>
                <label className="catalog-field" htmlFor="buscar-estilo">
                    Buscar por nombre o código
                    <input
                        className="catalog-input"
                        id="buscar-estilo"
                        type="search"
                        placeholder="Ej. Oxford, E-101"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                </label>

                <div className="catalog-price-fields">
                    <label className="catalog-field" htmlFor="precio-minimo">
                        Precio mínimo
                        <input
                            className="catalog-input"
                            id="precio-minimo"
                            type="number"
                            placeholder="$ 0"
                            min="0"
                            step="0.5"
                            value={precioMin}
                            onChange={(e) => setPrecioMin(e.target.value)}
                        />
                    </label>
                    <label className="catalog-field" htmlFor="precio-maximo">
                        Precio máximo
                        <input
                            className="catalog-input"
                            id="precio-maximo"
                            type="number"
                            placeholder="$ 0"
                            min="0"
                            step="0.5"
                            value={precioMax}
                            onChange={(e) => setPrecioMax(e.target.value)}
                        />
                    </label>
                </div>

                <div className="catalog-filter-actions">
                    <button className="app-button app-button--primary" type="submit">Aplicar filtros</button>
                    <button className="app-button app-button--secondary" type="button" onClick={limpiarFiltros}>
                        Limpiar
                    </button>
                </div>
            </form>

            {!cargando && !error && estilos.length > 0 && (
                <div className="catalog-results-line">
                    <span><strong>{paginacion.totalRegistros}</strong> estilos encontrados</span>
                    <span>Ordenados por nombre</span>
                </div>
            )}

            {cargando && (
                <div className="catalog-state state-card" role="status" aria-live="polite">
                    <span className="loading-spinner" aria-hidden="true" />
                    <span>Cargando estilos...</span>
                </div>
            )}

            {error && (
                <div className="catalog-state state-card" role="alert">
                    <div>
                        <p className="state-message state-message--error">{error}</p>
                        <button className="app-button app-button--secondary" type="button" onClick={() => cargarEstilos()}>
                            Reintentar
                        </button>
                    </div>
                </div>
            )}

            {!cargando && !error && estilos.length === 0 && (
                <div className="catalog-empty">
                    <span className="catalog-empty-icon" aria-hidden="true">⌕</span>
                    <h2>No encontramos estilos</h2>
                    <p>Prueba con otro nombre, código o rango de precio, o limpia los filtros para ver todo el catálogo.</p>
                    <button className="app-button app-button--secondary" type="button" onClick={limpiarFiltros}>
                        Limpiar filtros
                    </button>
                </div>
            )}

            {!cargando && !error && estilos.length > 0 && (
                <>
                    <div className="catalog-grid">
                        {estilos.map((estilo) => (
                            <Link key={estilo._id} to={`/estilos/${estilo._id}`} className="catalog-card">
                                <img className="catalog-card-image" src={estilo.fotoPrincipal} alt={estilo.nombre} />
                                <div className="catalog-card-content">
                                    <div className="catalog-card-topline">
                                        <span className="catalog-code">{estilo.codigo}</span>
                                        <span className="catalog-card-price">
                                            ${Number(estilo.precioPorPar).toFixed(2)} / par
                                        </span>
                                    </div>
                                    <h2>{estilo.nombre}</h2>
                                    <span className="catalog-card-link">Ver detalles <span aria-hidden="true">→</span></span>
                                </div>
                            </Link>
                        ))}
                    </div>

                    <nav className="catalog-pagination" aria-label="Paginación del catálogo">
                        <button
                            className="app-button app-button--secondary"
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => p - 1)}
                        >
                            Anterior
                        </button>
                        <span>
                            Página <strong>{paginacion.page}</strong> de <strong>{paginacion.totalPaginas || 1}</strong>
                        </span>
                        <button
                            className="app-button app-button--secondary"
                            type="button"
                            disabled={page >= paginacion.totalPaginas}
                            onClick={() => setPage((p) => p + 1)}
                        >
                            Siguiente
                        </button>
                    </nav>
                </>
            )}
        </div>
    );
}