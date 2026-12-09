import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { obtenerEstilos, crearEstilo } from '../services/estilosService';
import './Estilos.css';

export default function Estilos() {
    const auth = useContext(AuthContext);
    const puedeAdministrar = auth?.usuario
        && (auth.usuario.rol === 'supervisor' || auth.usuario.rol === 'dueño');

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
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [codigo, setCodigo] = useState('');
    const [nombre, setNombre] = useState('');
    const [precioPorPar, setPrecioPorPar] = useState('');
    const [fotoPrincipal, setFotoPrincipal] = useState('');
    const [imagenes, setImagenes] = useState('');
    const [fotoPrincipalArchivo, setFotoPrincipalArchivo] = useState(null);
    const [imagenesArchivos, setImagenesArchivos] = useState([]);
    const [errorFormulario, setErrorFormulario] = useState('');
    const [exito, setExito] = useState('');
    const [enviando, setEnviando] = useState(false);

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

    function prepararNuevoEstilo() {
        setErrorFormulario('');
        setExito('');
        setMostrarFormulario(true);
    }

    function cancelarNuevoEstilo() {
        setMostrarFormulario(false);
        setErrorFormulario('');
    }

    function mensajeErrorApi(err) {
        if (err.estado === 403) return '403: No tienes permiso para realizar esta acción.';
        if (err.estado === 409) return '409: ' + (err.message || 'El código ya existe o el estilo no se puede eliminar.');
        return err.message || 'Ocurrió un error.';
    }

    async function manejarCrearEstilo(e) {
        e.preventDefault();
        setErrorFormulario('');
        setExito('');

        if (!codigo.trim() || !nombre.trim() || !precioPorPar || (!fotoPrincipalArchivo && !fotoPrincipal.trim())) {
            setErrorFormulario('Completa código, nombre, precio por par y selecciona o escribe una foto principal.');
            return;
        }

        const fotosExtra = imagenes
            .split('\n')
            .map((url) => url.trim())
            .filter(Boolean);

        setEnviando(true);
        try {
            let datos;
            if (fotoPrincipalArchivo) {
                datos = new FormData();
                datos.append('codigo', codigo.trim());
                datos.append('nombre', nombre.trim());
                datos.append('precioPorPar', String(Number(precioPorPar)));
                if (fotoPrincipal.trim()) datos.append('fotoPrincipalUrl', fotoPrincipal.trim());
                datos.append('imagenesExistentes', JSON.stringify(fotosExtra));
                datos.append('fotoPrincipal', fotoPrincipalArchivo);
                imagenesArchivos.forEach((archivo) => datos.append('imagenes', archivo));
            } else {
                datos = {
                    codigo: codigo.trim(),
                    nombre: nombre.trim(),
                    precioPorPar: Number(precioPorPar),
                    fotoPrincipal: fotoPrincipal.trim(),
                    imagenes: fotosExtra
                };
            }
            await crearEstilo(datos);
            setCodigo('');
            setNombre('');
            setPrecioPorPar('');
            setFotoPrincipal('');
            setImagenes('');
            setFotoPrincipalArchivo(null);
            setImagenesArchivos([]);
            setMostrarFormulario(false);
            setExito('Estilo creado correctamente.');
            await cargarEstilos(1);
        } catch (err) {
            setErrorFormulario(mensajeErrorApi(err));
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="page-container catalog-page">
            <header className="page-header">
                <p className="page-eyebrow">Colección</p>
                <h1 className="page-title">Estilos de calzado</h1>
                <p className="page-description">
                    Consulta los modelos disponibles y encuentra sus especificaciones.
                </p>
                {puedeAdministrar && (
                    <button className="app-button app-button--primary catalog-create-button" type="button" onClick={prepararNuevoEstilo}>
                        Crear estilo
                    </button>
                )}
            </header>

            {exito && <p className="catalog-admin-message catalog-admin-message--ok" role="status">{exito}</p>}

            {puedeAdministrar && mostrarFormulario && (
                <section className="catalog-admin-form state-card" aria-labelledby="crear-estilo-titulo">
                    <h2 id="crear-estilo-titulo">Nuevo estilo</h2>
                    <form className="catalog-style-form" onSubmit={manejarCrearEstilo}>
                        <label className="catalog-field" htmlFor="nuevo-estilo-codigo">
                            Código
                            <input className="catalog-input" id="nuevo-estilo-codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
                        </label>
                        <label className="catalog-field" htmlFor="nuevo-estilo-nombre">
                            Nombre
                            <input className="catalog-input" id="nuevo-estilo-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
                        </label>
                        <label className="catalog-field" htmlFor="nuevo-estilo-precio">
                            Precio por par
                            <input className="catalog-input" id="nuevo-estilo-precio" type="number" min="0" step="0.01" value={precioPorPar} onChange={(e) => setPrecioPorPar(e.target.value)} />
                        </label>
                        <label className="catalog-field" htmlFor="nuevo-estilo-foto">
                            Foto principal (URL opcional)
                            <input className="catalog-input" id="nuevo-estilo-foto" type="url" value={fotoPrincipal} onChange={(e) => setFotoPrincipal(e.target.value)} />
                        </label>
                        <label className="catalog-field" htmlFor="nuevo-estilo-foto-archivo">
                            Foto principal desde el dispositivo
                            <input className="catalog-input" id="nuevo-estilo-foto-archivo" type="file" accept="image/*" onChange={(e) => setFotoPrincipalArchivo(e.target.files?.[0] || null)} />
                        </label>
                        <label className="catalog-field catalog-field--full" htmlFor="nuevo-estilo-imagenes">
                            Fotos extra por URL (una por línea)
                            <textarea className="catalog-textarea" id="nuevo-estilo-imagenes" rows="3" value={imagenes} onChange={(e) => setImagenes(e.target.value)} />
                        </label>
                        <label className="catalog-field catalog-field--full" htmlFor="nuevo-estilo-imagenes-archivos">
                            Fotos extra desde el dispositivo
                            <input className="catalog-input" id="nuevo-estilo-imagenes-archivos" type="file" accept="image/*" multiple onChange={(e) => setImagenesArchivos(Array.from(e.target.files || []))} />
                        </label>
                        <div className="catalog-admin-actions catalog-field--full">
                            {errorFormulario && <p className="catalog-admin-message catalog-admin-message--error" role="alert">{errorFormulario}</p>}
                            <button className="app-button app-button--primary" type="submit" disabled={enviando}>
                                {enviando ? 'Guardando...' : 'Crear estilo'}
                            </button>
                            <button className="app-button app-button--secondary" type="button" onClick={cancelarNuevoEstilo}>Cancelar</button>
                        </div>
                    </form>
                </section>
            )}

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