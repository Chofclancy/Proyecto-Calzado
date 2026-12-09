import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { listar, obtenerPorId } from '../services/nominasService';
import './Inicio.css';

function formatoFecha(fecha) {
    if (!fecha) return 'Sin fecha';

    return new Date(fecha).toLocaleDateString('es-MX', {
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

function Inicio() {
    const auth = useContext(AuthContext);

    const [nomina, setNomina] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function cargarNominaActual() {
            try {
                setCargando(true);
                setError('');

                const respuesta = await listar({
                    estado: 'abierta',
                    pagina: 1,
                    limite: 1
                });

                if (!respuesta.nominas?.length) {
                    setNomina(null);
                    return;
                }

                const nominaActual = respuesta.nominas[0];
                const detalle = await obtenerPorId(nominaActual._id);

                setNomina(detalle.nomina);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }

        cargarNominaActual();
    }, []);

    const gruposPorDia = nomina?.tareas?.reduce((grupos, tarea) => {
        const fecha = new Date(tarea.fecha).toISOString().split('T')[0];

        if (!grupos[fecha]) {
            grupos[fecha] = [];
        }

        grupos[fecha].push(tarea);
        return grupos;
    }, {}) || {};

    const dias = Object.entries(gruposPorDia).sort(
        ([fechaA], [fechaB]) => fechaB.localeCompare(fechaA)
    );

    return (
        <div className="page-container dashboard-page">
            <section className="dashboard-welcome">
                <div className="dashboard-welcome-copy">
                    <p className="dashboard-kicker">Panel de trabajo</p>
                    <h1>Bienvenido, {auth.usuario.nombre}</h1>
                    <p>
                        Tu espacio para consultar estilos y mantener a mano
                        los detalles de tu trabajo.
                    </p>
                </div>

                <span className="dashboard-role">Sesión activa</span>
            </section>

            <section aria-labelledby="dashboard-section-title">
                <div className="dashboard-section-heading">
                    <div>
                        <p className="page-eyebrow">Acceso rápido</p>
                        <h2 id="dashboard-section-title">¿Qué necesitas hacer?</h2>
                    </div>
                </div>

                <div className="dashboard-cards">
                    <Link to="/estilos" className="dashboard-action-card">
                        <span className="dashboard-card-icon" aria-hidden="true">01</span>
                        <h3>Explorar estilos</h3>
                        <p>Busca modelos por nombre o código y revisa sus detalles.</p>
                        <span className="dashboard-card-link">
                            Abrir catálogo <span aria-hidden="true">→</span>
                        </span>
                    </Link>

                    <article className="dashboard-profile-card">
                        <span className="dashboard-card-icon" aria-hidden="true">02</span>
                        <h3>Tu cuenta</h3>
                        <p>Tu perfil tiene acceso a las herramientas asignadas a tu rol.</p>
                        <span className="dashboard-role-label">{auth.usuario.rol}</span>
                    </article>
                </div>
            </section>

            <section className="dashboard-nomina">
                <div className="dashboard-section-heading">
                    <div>
                        <p className="page-eyebrow">Control de trabajo</p>
                        <h2>Nómina actual</h2>
                    </div>
                </div>

                {cargando ? (
                    <p className="dashboard-nomina-mensaje">
                        Cargando información de la nómina...
                    </p>
                ) : error ? (
                    <p className="dashboard-nomina-mensaje dashboard-nomina-error">
                        {error}
                    </p>
                ) : !nomina ? (
                    <div className="dashboard-nomina-vacia">
                        <h3>No tienes una nómina abierta</h3>
                        <p>
                            Cuando abras una nueva nómina, aquí podrás consultar
                            tus tareas y el importe acumulado.
                        </p>
                        <Link to="/nominas">Consultar mis nóminas</Link>
                    </div>
                ) : (
                    <>
                        <div className="dashboard-nomina-encabezado">
                            <div>
                                <span className="dashboard-nomina-estado">
                                    Nómina abierta
                                </span>
                                <p>
                                    Abierta el {formatoFecha(nomina.fechaApertura)}
                                </p>
                            </div>

                            <Link to={`/nominas/${nomina.id}`}>
                                Ver detalle
                            </Link>
                        </div>

                        <div className="dashboard-nomina-resumen">
                            <article>
                                <span>Total de pares</span>
                                <strong>{nomina.totalPares}</strong>
                            </article>

                            <article>
                                <span>Total acumulado</span>
                                <strong>{moneda(nomina.totalPagar)}</strong>
                            </article>

                            <article>
                                <span>Tareas registradas</span>
                                <strong>{nomina.tareas?.length || 0}</strong>
                            </article>
                        </div>

                        <div className="dashboard-tareas-dia">
                            <h3>Tareas por día</h3>

                            {!dias.length ? (
                                <p className="dashboard-nomina-mensaje">
                                    Todavía no hay tareas registradas.
                                </p>
                            ) : (
                                dias.map(([fecha, tareas]) => {
                                    const totalPares = tareas.reduce(
                                        (total, tarea) => total + tarea.pares,
                                        0
                                    );

                                    const totalPagar = tareas.reduce(
                                        (total, tarea) => total + tarea.subtotal,
                                        0
                                    );

                                    return (
                                        <article className="dashboard-dia-card" key={fecha}>
                                            <div className="dashboard-dia-encabezado">
                                                <div>
                                                    <h4>{formatoFecha(fecha)}</h4>
                                                    <span>{tareas.length} tarea(s)</span>
                                                </div>

                                                <div className="dashboard-dia-totales">
                                                    <strong>{totalPares} pares</strong>
                                                    <strong>{moneda(totalPagar)}</strong>
                                                </div>
                                            </div>

                                            <div className="dashboard-dia-tareas">
                                                {tareas.map((tarea, indice) => (
                                                    <div
                                                        className="dashboard-dia-tarea"
                                                        key={tarea._id || indice}
                                                    >
                                                        <span>
                                                            {tarea.estilo?.nombre || 'Estilo sin nombre'}
                                                        </span>
                                                        <span>
                                                            {tarea.pares} pares
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </article>
                                    );
                                })
                            )}
                        </div>

                        <Link
                            to={`/nominas/${nomina.id}`}
                            className="dashboard-nomina-detalle"
                        >
                            Consultar detalle completo →
                        </Link>
                    </>
                )}
            </section>
        </div>
    );
}

export default Inicio;