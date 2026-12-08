import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { obtenerPorId } from '../services/nominasService';
import './DetalleNomina.css';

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

function DetalleNomina() {
    const { id } = useParams();

    const [nomina, setNomina] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function cargarNomina() {
            try {
                setCargando(true);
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

    if (cargando) {
        return <div className="nomina-mensaje">Cargando información de la nómina...</div>;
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
                <Link
                    to={`/nominas/${id}/tareas/nueva`}
                    className="nomina-volver"
                >
                    + Registrar tarea
                </Link>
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
                    <p className="nomina-vacio">Todavía no hay tareas registradas.</p>
                )}
            </section>

            <section className="nomina-seccion">
                <div className="nomina-seccion-titulo">
                    <div>
                        <p className="nomina-kicker">Registro</p>
                        <h2>Tareas realizadas</h2>
                    </div>
                </div>

                {nomina.tareas?.length ? (
                    <div className="nomina-tareas">
                        {nomina.tareas.map((tarea, indice) => (
                            <article className="nomina-tarea-card" key={tarea._id || indice}>
                                <div>
                                    <h3>{tarea.estilo?.nombre || 'Estilo sin nombre'}</h3>
                                    <span>{tarea.estilo?.codigo || 'Sin código'}</span>
                                    <p>{formatoFecha(tarea.fecha)}</p>
                                </div>

                                <div className="nomina-tarea-datos">
                                    <span>{tarea.pares} pares</span>
                                    <strong>{moneda(tarea.subtotal)}</strong>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="nomina-vacio">No hay tareas registradas en esta nómina.</p>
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