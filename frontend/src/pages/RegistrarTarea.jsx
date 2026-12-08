import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { obtenerEstilos } from '../services/estilosService';
import { registrarTarea } from '../services/nominasService';
import './RegistrarTarea.css';

function obtenerFechaActual() {
    const fecha = new Date();
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
}

function moneda(cantidad) {
    return Number(cantidad || 0).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN'
    });
}

function RegistrarTarea() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [estilos, setEstilos] = useState([]);
    const [estilo, setEstilo] = useState('');
    const [fecha, setFecha] = useState(obtenerFechaActual());
    const [pares, setPares] = useState(1);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        async function cargarEstilos() {
            try {
                const respuesta = await obtenerEstilos({
                    page: 1,
                    limit: 100
                });

                setEstilos(respuesta.estilos || []);
            } catch (err) {
                setError(err.message || 'No se pudieron cargar los estilos');
            } finally {
                setCargando(false);
            }
        }

        cargarEstilos();
    }, []);

    const estiloSeleccionado = estilos.find(
        item => item._id === estilo
    );

    const precio = Number(estiloSeleccionado?.precioPorPar || 0);
    const subtotal = precio * Number(pares || 0);

    async function manejarRegistro(e) {
        e.preventDefault();
        setError('');

        if (!estilo) {
            setError('Selecciona un estilo');
            return;
        }

        if (!fecha) {
            setError('Selecciona la fecha del trabajo');
            return;
        }

        if (!Number.isInteger(Number(pares)) || Number(pares) < 1) {
            setError('La cantidad de pares debe ser un número entero mayor a cero');
            return;
        }

        setGuardando(true);

        try {
            await registrarTarea(id, {
                estilo,
                fecha,
                pares: Number(pares)
            });

            navigate(`/nominas/${id}`);
        } catch (err) {
            setError(err.message || 'No se pudo registrar la tarea');
        } finally {
            setGuardando(false);
        }
    }

    if (cargando) {
        return (
            <div className="registro-tarea-mensaje">
                Cargando estilos disponibles...
            </div>
        );
    }

    return (
        <div className="page-container registrar-tarea-page">
            <Link to={`/nominas/${id}`} className="registro-tarea-volver">
                ← Volver al detalle de nómina
            </Link>

            <section className="registro-tarea-encabezado">
                <p className="registro-tarea-kicker">Control de producción</p>
                <h1>Registrar tarea</h1>
                <p>
                    Registra el trabajo realizado para actualizar
                    el acumulado de tu nómina.
                </p>
            </section>

            <section className="registro-tarea-contenido">
                <form onSubmit={manejarRegistro}>
                    <div className="registro-tarea-campo">
                        <label htmlFor="estilo">Estilo de calzado</label>

                        <select
                            id="estilo"
                            value={estilo}
                            onChange={e => setEstilo(e.target.value)}
                            required
                        >
                            <option value="">Selecciona un estilo</option>

                            {estilos.map(item => (
                                <option key={item._id} value={item._id}>
                                    {item.codigo} - {item.nombre}
                                </option>
                            ))}
                        </select>

                        {estilos.length === 0 && (
                            <span className="registro-tarea-ayuda">
                                No hay estilos disponibles en el catálogo.
                            </span>
                        )}
                    </div>

                    <div className="registro-tarea-campo">
                        <label htmlFor="fecha">Fecha del trabajo</label>

                        <input
                            id="fecha"
                            type="date"
                            value={fecha}
                            max={obtenerFechaActual()}
                            onChange={e => setFecha(e.target.value)}
                            required
                        />
                    </div>

                    <div className="registro-tarea-campo">
                        <label htmlFor="pares">Cantidad de pares</label>

                        <input
                            id="pares"
                            type="number"
                            min="1"
                            step="1"
                            value={pares}
                            onChange={e => setPares(e.target.value)}
                            required
                        />
                    </div>

                    <div className="registro-tarea-resumen">
                        <div>
                            <span>Precio por par</span>
                            <strong>{moneda(precio)}</strong>
                        </div>

                        <div>
                            <span>Cantidad de pares</span>
                            <strong>{pares || 0}</strong>
                        </div>

                        <div className="registro-tarea-subtotal">
                            <span>Subtotal estimado</span>
                            <strong>{moneda(subtotal)}</strong>
                        </div>
                    </div>

                    {error && (
                        <p className="registro-tarea-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        className="registro-tarea-boton"
                        type="submit"
                        disabled={guardando || estilos.length === 0}
                    >
                        {guardando ? 'Guardando...' : 'Guardar tarea'}
                    </button>
                </form>
            </section>
        </div>
    );
}

export default RegistrarTarea;