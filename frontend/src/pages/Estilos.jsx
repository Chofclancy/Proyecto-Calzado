import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { obtenerEstilos } from '../services/estilosService';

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
        // Llamamos directo con valores vacíos porque setState es asíncrono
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
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '1.5rem' }}>
            <h1>Catálogo de Estilos</h1>

            {/* Barra de búsqueda y filtros */}
            <form onSubmit={manejarBuscar} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <input
                    type="text"
                    placeholder="Buscar por nombre o código (ej. E-101)..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    style={{ flex: '1 1 250px', padding: '0.5rem' }}
                />
                <input
                    type="number"
                    placeholder="Precio mín."
                    min="0"
                    step="0.5"
                    value={precioMin}
                    onChange={(e) => setPrecioMin(e.target.value)}
                    style={{ width: '130px', padding: '0.5rem' }}
                />
                <input
                    type="number"
                    placeholder="Precio máx."
                    min="0"
                    step="0.5"
                    value={precioMax}
                    onChange={(e) => setPrecioMax(e.target.value)}
                    style={{ width: '130px', padding: '0.5rem' }}
                />
                <button type="submit" style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
                    Filtrar
                </button>
                <button type="button" onClick={limpiarFiltros} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>
                    Limpiar
                </button>
            </form>

            {/* Estados de carga y error */}
            {cargando && <p>Cargando estilos...</p>}
            {error && <p style={{ color: 'crimson' }}>{error}</p>}

            {/* Sin resultados */}
            {!cargando && !error && estilos.length === 0 && (
                <p>No se encontraron estilos con esos filtros.</p>
            )}

            {/* Grid de Cards */}
            {!cargando && !error && estilos.length > 0 && (
                <>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                        gap: '1.25rem'
                    }}>
                        {estilos.map((estilo) => (
                            <Link
                                key={estilo._id}
                                to={`/estilos/${estilo._id}`}
                                style={{
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    border: '1px solid #ddd',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    flexDirection: 'column'
                                }}
                            >
                                <img
                                    src={estilo.fotoPrincipal}
                                    alt={estilo.nombre}
                                    style={{ width: '100%', height: '180px', objectFit: 'cover', backgroundColor: '#f4f4f4' }}
                                />
                                <div style={{ padding: '1rem' }}>
                                    <span style={{
                                        fontSize: '0.8rem',
                                        backgroundColor: '#eee',
                                        padding: '0.2rem 0.5rem',
                                        borderRadius: '4px',
                                        fontWeight: 'bold'
                                    }}>
                                        {estilo.codigo}
                                    </span>
                                    <h3 style={{ margin: '0.5rem 0' }}>{estilo.nombre}</h3>
                                    <p style={{ margin: 0, fontWeight: 'bold', color: '#2b6cb0' }}>
                                        ${Number(estilo.precioPorPar).toFixed(2)} / par
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Paginación */}
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((p) => p - 1)}
                            style={{ padding: '0.4rem 0.8rem' }}
                        >
                            Anterior
                        </button>
                        <span>
                            Página {paginacion.page} de {paginacion.totalPaginas || 1} ({paginacion.totalRegistros} estilos)
                        </span>
                        <button
                            disabled={page >= paginacion.totalPaginas}
                            onClick={() => setPage((p) => p + 1)}
                            style={{ padding: '0.4rem 0.8rem' }}
                        >
                            Siguiente
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}