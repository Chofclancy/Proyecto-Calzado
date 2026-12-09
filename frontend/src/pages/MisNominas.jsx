import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { abrir, listar } from '../services/nominasService';
import './MisNominas.css';

function formatoFecha(fecha) {
    if (!fecha) return 'Sin fecha';

    const fechaLegible = /^\d{4}-\d{2}-\d{2}$/.test(fecha)
        ? new Date(`${fecha}T00:00:00`)
        : new Date(fecha);

    return fechaLegible.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
}

function moneda(cantidad) {
    return Number(cantidad || 0).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN'
    });
}

function MisNominas() {
    const navigate = useNavigate();
    const [nominas, setNominas] = useState([]);
    const [nominaAbierta, setNominaAbierta] = useState(null);
    const [estado, setEstado] = useState('');
    const [fechaDesde, setFechaDesde] = useState('');
    const [fechaHasta, setFechaHasta] = useState('');
    const [estilo, setEstilo] = useState('');
    const [filtros, setFiltros] = useState({});
    const [pagina, setPagina] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [cargandoNominaAbierta, setCargandoNominaAbierta] = useState(true);
    const [errorNominaAbierta, setErrorNominaAbierta] = useState('');
    const [abriendoNomina, setAbriendoNomina] = useState(false);
    const [errorApertura, setErrorApertura] = useState('');

    useEffect(() => {
        async function cargarNominas() {
            try {
                setCargando(true);
                setError('');

                const respuesta = await listar({
                    ...filtros,
                    pagina,
                    limite: 10
                });

                setNominas(respuesta.nominas || []);
                setTotal(respuesta.total || 0);
                setTotalPaginas(respuesta.totalPaginas || 1);
            } catch (err) {
                setError(err.message || 'No se pudieron cargar tus nóminas.');
                setNominas([]);
            } finally {
                setCargando(false);
            }
        }

        cargarNominas();
    }, [filtros, pagina]);

    useEffect(() => {
        let vigente = true;

        async function cargarNominaAbierta() {
            try {
                const respuesta = await listar({
                    estado: 'abierta',
                    pagina: 1,
                    limite: 1
                });

                if (vigente) {
                    setNominaAbierta(respuesta.nominas?.[0] || null);
                }
            } catch (err) {
                if (vigente) {
                    setErrorNominaAbierta(
                        err.message || 'No se pudo comprobar si tienes una nómina abierta.'
                    );
                }
            } finally {
                if (vigente) {
                    setCargandoNominaAbierta(false);
                }
            }
        }

        cargarNominaAbierta();

        return () => {
            vigente = false;
        };
    }, []);

    function aplicarFiltros(evento) {
        evento.preventDefault();
        setPagina(1);
        setFiltros({
            estado,
            fechaDesde,
            fechaHasta,
            estilo: estilo.trim()
        });
    }

    function limpiarFiltros() {
        setEstado('');
        setFechaDesde('');
        setFechaHasta('');
        setEstilo('');
        setPagina(1);
        setFiltros({});
    }

    async function abrirNuevaNomina() {
        try {
            setAbriendoNomina(true);
            setErrorApertura('');

            const respuesta = await abrir();
            const nominaId = respuesta.nomina?._id;

            if (!nominaId) {
                throw new Error('El servidor no devolvió el identificador de la nómina.');
            }

            navigate(`/nominas/${nominaId}`);
        } catch (err) {
            setErrorApertura(err.message || 'No se pudo abrir la nómina.');
        } finally {
            setAbriendoNomina(false);
        }
    }

    return (
        <div className="page-container mis-nominas-page">
            <header className="mis-nominas-header">
                <div>
                    <p className="page-eyebrow">Control de trabajo</p>
                    <h1 className="page-title">Mis nóminas</h1>
                    <p className="page-description">
                        Consulta tus nóminas, filtra el historial y abre el detalle de cada periodo.
                    </p>
                </div>

                <div className="mis-nominas-acciones">
                    {cargandoNominaAbierta ? (
                        <span className="mis-nominas-verificando" role="status">
                            Verificando nómina abierta...
                        </span>
                    ) : errorNominaAbierta ? (
                        <p className="mis-nominas-estado-error" role="alert">
                            {errorNominaAbierta}
                        </p>
                    ) : nominaAbierta ? (
                        <Link
                            className="app-button app-button--primary"
                            to={`/nominas/${nominaAbierta._id}`}
                        >
                            Ir a nómina abierta
                        </Link>
                    ) : (
                        <button
                            className="app-button app-button--primary"
                            type="button"
                            onClick={abrirNuevaNomina}
                            disabled={abriendoNomina}
                        >
                            {abriendoNomina ? 'Abriendo nómina...' : 'Abrir nómina'}
                        </button>
                    )}
                </div>
            </header>

            {errorApertura && (
                <p className="mis-nominas-estado-error" role="alert">
                    {errorApertura}
                </p>
            )}

            <form className="nomina-filtros" onSubmit={aplicarFiltros}>
                <div className="nomina-filtro-campo">
                    <label htmlFor="filtro-estado-nomina">Estado</label>
                    <select
                        id="filtro-estado-nomina"
                        value={estado}
                        onChange={evento => setEstado(evento.target.value)}
                    >
                        <option value="">Todos</option>
                        <option value="abierta">Abierta</option>
                        <option value="cerrada">Cerrada</option>
                    </select>
                </div>

                <div className="nomina-filtro-campo">
                    <label htmlFor="filtro-desde-nomina">Desde</label>
                    <input
                        id="filtro-desde-nomina"
                        type="date"
                        value={fechaDesde}
                        onChange={evento => setFechaDesde(evento.target.value)}
                    />
                </div>

                <div className="nomina-filtro-campo">
                    <label htmlFor="filtro-hasta-nomina">Hasta</label>
                    <input
                        id="filtro-hasta-nomina"
                        type="date"
                        value={fechaHasta}
                        onChange={evento => setFechaHasta(evento.target.value)}
                    />
                </div>

                <div className="nomina-filtro-campo">
                    <label htmlFor="filtro-estilo-nomina">Estilo</label>
                    <input
                        id="filtro-estilo-nomina"
                        type="search"
                        value={estilo}
                        onChange={evento => setEstilo(evento.target.value)}
                        placeholder="Nombre o código"
                    />
                </div>

                <div className="nomina-filtro-acciones">
                    <button type="submit" className="nomina-filtro-boton">
                        Filtrar
                    </button>
                    <button
                        type="button"
                        className="nomina-limpiar-boton"
                        onClick={limpiarFiltros}
                    >
                        Limpiar
                    </button>
                </div>
            </form>

            {!cargando && !error && (
                <p className="mis-nominas-resultados" role="status">
                    {total} {total === 1 ? 'nómina encontrada' : 'nóminas encontradas'}
                </p>
            )}

            {cargando ? (
                <div className="nomina-mensaje" role="status">
                    Cargando tus nóminas...
                </div>
            ) : error ? (
                <div className="nomina-mensaje nomina-error" role="alert">
                    {error}
                </div>
            ) : nominas.length === 0 ? (
                <div className="mis-nominas-vacio">
                    <h2>No hay nóminas para mostrar</h2>
                    <p>Prueba con otros filtros o consulta el historial completo.</p>
                </div>
            ) : (
                <>
                    <div className="mis-nominas-lista">
                        {nominas.map(nomina => (
                            <Link
                                className="mis-nominas-tarjeta"
                                to={`/nominas/${nomina._id}`}
                                key={nomina._id}
                            >
                                <div className="mis-nominas-tarjeta-cabecera">
                                    <div>
                                        <span className="mis-nominas-etiqueta">Fecha de apertura</span>
                                        <h2>{formatoFecha(nomina.fechaApertura)}</h2>
                                    </div>
                                    <span className={`nomina-estado ${nomina.estado}`}>
                                        {nomina.estado === 'abierta' ? 'Abierta' : 'Cerrada'}
                                    </span>
                                </div>

                                <div className="mis-nominas-totales">
                                    <span>
                                        <small>Total de pares</small>
                                        <strong>{nomina.totalPares || 0}</strong>
                                    </span>
                                    <span>
                                        <small>Total a pagar</small>
                                        <strong>{moneda(nomina.totalPagar)}</strong>
                                    </span>
                                </div>

                                <span className="mis-nominas-enlace">
                                    Ver desglose <span aria-hidden="true">→</span>
                                </span>
                            </Link>
                        ))}
                    </div>

                    <nav className="nomina-paginacion" aria-label="Paginación de nóminas">
                        <span>{total} nóminas en el historial</span>
                        <div className="nomina-paginacion-controles">
                            <button
                                type="button"
                                onClick={() => setPagina(actual => actual - 1)}
                                disabled={pagina <= 1}
                            >
                                Anterior
                            </button>
                            <span>
                                Página {pagina} de {totalPaginas}
                            </span>
                            <button
                                type="button"
                                onClick={() => setPagina(actual => actual + 1)}
                                disabled={pagina >= totalPaginas}
                            >
                                Siguiente
                            </button>
                        </div>
                    </nav>
                </>
            )}
        </div>
    );
}

export default MisNominas;
