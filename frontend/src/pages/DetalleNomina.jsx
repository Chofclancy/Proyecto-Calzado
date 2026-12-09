import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerPorId, listarTareas, cerrarNomina } from '../services/nominasService';
import './DetalleNomina.css';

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

function DetalleNomina() {
    const { id } = useParams();

    const [nomina, setNomina] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const [tareas, setTareas] = useState([]);
    const [cargandoTareas, setCargandoTareas] = useState(true);
    const [errorTareas, setErrorTareas] = useState('');

    const [estilo, setEstilo] = useState('');
    const [fechaDesde, setFechaDesde] = useState('');
    const [fechaHasta, setFechaHasta] = useState('');

    const [filtros, setFiltros] = useState({});
    const [pagina, setPagina] = useState(1);

    const [totalPaginas, setTotalPaginas] = useState(1);
    const [totalTareas, setTotalTareas] = useState(0);

    const [cerrando, setCerrando] = useState(false);
    const [errorCierre, setErrorCierre] = useState('');

    useEffect(() => {
        async function cargarNomina() {
            try {
                setCargando(true);
                setError('');

                const respuesta = await obtenerPorId(id);
                setNomina(respuesta.nomina);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }

        cargarNomina();
    }, [id]);

    useEffect(() => {
        async function cargarTareas() {
            try {
                setCargandoTareas(true);
                setErrorTareas('');

                const respuesta = await listarTareas(id, {
                    ...filtros,
                    pagina,
                    limite: 6
                });

                setTareas(respuesta.tareas || []);
                setTotalPaginas(respuesta.totalPaginas || 1);
                setTotalTareas(respuesta.total || 0);
            } catch (error) {
                setErrorTareas(error.message);
                setTareas([]);
            } finally {
                setCargandoTareas(false);
            }
        }

        cargarTareas();
    }, [id, filtros, pagina]);

    function aplicarFiltros(evento) {
        evento.preventDefault();

        setPagina(1);
        setFiltros({
            estilo: estilo.trim(),
            fechaDesde,
            fechaHasta
        });
    }

    function limpiarFiltros() {
        setEstilo('');
        setFechaDesde('');
        setFechaHasta('');
        setPagina(1);
        setFiltros({});
    }

    async function manejarCierre() {
        const confirmar = window.confirm(
            '¿Estás seguro de que deseas cerrar esta nómina? Ya no podrás registrar nuevas tareas.'
        );

        if (!confirmar) return;

        try {
            setCerrando(true);
            setErrorCierre('');

            await cerrarNomina(id);

            const respuesta = await obtenerPorId(id);
            setNomina(respuesta.nomina);
        } catch (error) {
            setErrorCierre(error.message);
        } finally {
            setCerrando(false);
        }
    }

    if (cargando) {
        return (
            <div className="nomina-mensaje">
                Cargando información de la nómina...
            </div>
        );
    }

    if (error) {
        return (
            <div className="nomina-mensaje nomina-error">
                {error}
                <Link to="/nominas">Volver a mis nóminas</Link>
            </div>
        );
    }

    if (!nomina) return null;

    return (
        <div className="page-container detalle-nomina-page">
            <Link to="/nominas" className="nomina-volver">
                ← Volver a mis nóminas
            </Link>

            <section className="nomina-encabezado">
                <div>
                    <p className="nomina-kicker">Control de trabajo</p>
                    <h1>Detalle de nómina</h1>
                    <p>Consulta las tareas registradas y el importe acumulado.</p>
                </div>

                <span className={`nomina-estado ${nomina.estado}`}>
                    {nomina.estado === 'abierta' ? 'Abierta' : 'Cerrada'}
                </span>
            </section>

            {nomina.estado === 'abierta' && (
                <div className="nomina-acciones">
                    <Link
                        to={`/nominas/${id}/tareas/nueva`}
                        className="nomina-volver"
                    >
                        + Registrar tarea
                    </Link>

                    <button
                        type="button"
                        className="nomina-cerrar-boton"
                        onClick={manejarCierre}
                        disabled={cerrando}
                    >
                        {cerrando ? 'Cerrando nómina...' : 'Cerrar nómina'}
                    </button>
                </div>
            )}

            {errorCierre && (
                <p className="nomina-error">{errorCierre}</p>
            )}

            <section className="nomina-resumen">
                <article className="nomina-resumen-card">
                    <span>Fecha de apertura</span>
                    <strong>{formatoFecha(nomina.fechaApertura)}</strong>
                </article>

                <article className="nomina-resumen-card">
                    <span>Total de pares</span>
                    <strong>{nomina.totalPares}</strong>
                </article>

                <article className="nomina-resumen-card nomina-total">
                    <span>Total a pagar</span>
                    <strong>{moneda(nomina.totalPagar)}</strong>
                </article>
            </section>

            <section className="nomina-seccion">
                <div className="nomina-seccion-titulo">
                    <div>
                        <p className="nomina-kicker">Actividad</p>
                        <h2>Desglose por día</h2>
                    </div>
                </div>

                {nomina.porDia?.length ? (
                    <div className="nomina-tabla-contenedor">
                        <table className="nomina-tabla">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Pares realizados</th>
                                    <th>Importe</th>
                                </tr>
                            </thead>

                            <tbody>
                                {nomina.porDia.map(dia => (
                                    <tr key={dia.fecha}>
                                        <td>{formatoFecha(dia.fecha)}</td>
                                        <td>{dia.pares}</td>
                                        <td>{moneda(dia.subtotal)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="nomina-vacio">
                        Todavía no hay tareas registradas.
                    </p>
                )}
            </section>

            <section className="nomina-seccion">
                <div className="nomina-seccion-titulo">
                    <div>
                        <p className="nomina-kicker">Registro</p>
                        <h2>Tareas realizadas</h2>
                    </div>
                </div>

                <form className="nomina-filtros" onSubmit={aplicarFiltros}>
                    <div className="nomina-filtro-campo">
                        <label htmlFor="filtro-estilo">Estilo</label>
                        <input
                            id="filtro-estilo"
                            type="text"
                            value={estilo}
                            onChange={evento => setEstilo(evento.target.value)}
                            placeholder="Nombre o código del estilo"
                        />
                    </div>

                    <div className="nomina-filtro-campo">
                        <label htmlFor="filtro-desde">Desde</label>
                        <input
                            id="filtro-desde"
                            type="date"
                            value={fechaDesde}
                            onChange={evento => setFechaDesde(evento.target.value)}
                        />
                    </div>

                    <div className="nomina-filtro-campo">
                        <label htmlFor="filtro-hasta">Hasta</label>
                        <input
                            id="filtro-hasta"
                            type="date"
                            value={fechaHasta}
                            onChange={evento => setFechaHasta(evento.target.value)}
                        />
                    </div>

                    <div className="nomina-filtro-acciones">
                        <button
                            type="submit"
                            className="nomina-filtro-boton"
                        >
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

                {cargandoTareas ? (
                    <p className="nomina-vacio">Cargando tareas...</p>
                ) : errorTareas ? (
                    <p className="nomina-vacio nomina-error">
                        {errorTareas}
                    </p>
                ) : tareas.length ? (
                    <>
                        <div className="nomina-tareas">
                            {tareas.map((tarea, indice) => (
                                <article
                                    className="nomina-tarea-card"
                                    key={tarea._id || indice}
                                >
                                    <div>
                                        <h3>
                                            {tarea.estilo?.nombre || 'Estilo sin nombre'}
                                        </h3>

                                        <span>
                                            {tarea.estilo?.codigo || 'Sin código'}
                                        </span>

                                        <p>{formatoFecha(tarea.fecha)}</p>
                                    </div>

                                    <div className="nomina-tarea-datos">
                                        <span>
                                            {tarea.pares} pares × {moneda(tarea.precioPorPar)} por par (precio congelado)
                                        </span>
                                        <strong>Subtotal: {moneda(tarea.subtotal)}</strong>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="nomina-paginacion">
                            <span>
                                {totalTareas} tareas encontradas
                            </span>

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
                        </div>
                    </>
                ) : (
                    <p className="nomina-vacio">
                        No hay tareas que coincidan con los filtros.
                    </p>
                )}
            </section>

            {nomina.fechaCierre && (
                <p className="nomina-fecha-cierre">
                    Nómina cerrada el {formatoFecha(nomina.fechaCierre)}
                </p>
            )}
        </div>
    );
}

export default DetalleNomina;