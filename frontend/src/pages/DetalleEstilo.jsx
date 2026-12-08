import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { obtenerEstiloPorId } from '../services/estilosService';
import {
    obtenerNotasPorEstilo,
    crearNota,
    actualizarNota,
    eliminarNota
} from '../services/notasService';
import './DetalleEstilo.css';

export default function DetalleEstilo() {
    const { id } = useParams();

    const [estilo, setEstilo] = useState(null);
    const [fotoActiva, setFotoActiva] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // Estados de notas privadas
    const [notas, setNotas] = useState([]);
    const [nuevaNota, setNuevaNota] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [textoEditado, setTextoEditado] = useState('');
    const [errorNota, setErrorNota] = useState('');

    useEffect(() => {
        cargarDatos();
    }, [id]);

    async function cargarDatos() {
        setCargando(true);
        setError('');
        try {
            const [resEstilo, resNotas] = await Promise.all([
                obtenerEstiloPorId(id),
                obtenerNotasPorEstilo(id)
            ]);
            const datosEstilo = resEstilo.estilo || resEstilo;
            setEstilo(datosEstilo);
            setFotoActiva(datosEstilo.fotoPrincipal);
            setNotas(resNotas.notas || resNotas || []);
        } catch (err) {
            setError(err.message || 'No se pudo cargar el detalle del estilo');
        } finally {
            setCargando(false);
        }
    }

    async function manejarCrearNota(e) {
        e.preventDefault();
        if (!nuevaNota.trim()) return;
        setErrorNota('');
        try {
            const res = await crearNota(id, nuevaNota.trim());
            const creada = res.nota || res;
            setNotas([creada, ...notas]);
            setNuevaNota('');
        } catch (err) {
            setErrorNota(err.message);
        }
    }

    async function manejarGuardarEdicion(notaId) {
        if (!textoEditado.trim()) return;
        setErrorNota('');
        try {
            const res = await actualizarNota(notaId, textoEditado.trim());
            const actualizada = res.nota || res;
            setNotas(notas.map((n) => (n._id === notaId ? actualizada : n)));
            setEditandoId(null);
        } catch (err) {
            setErrorNota(err.message);
        }
    }

    async function manejarEliminarNota(notaId) {
        if (!window.confirm('¿Eliminar esta nota privada?')) return;
        setErrorNota('');
        try {
            await eliminarNota(notaId);
            setNotas(notas.filter((n) => n._id !== notaId));
        } catch (err) {
            setErrorNota(err.message);
        }
    }

    if (cargando) {
        return (
            <div className="loading-page detail-loading" role="status" aria-live="polite">
                <div className="loading-card state-card">
                    <span className="loading-spinner" aria-hidden="true" />
                    <span className="state-message">Cargando detalle del estilo...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="status-page">
                <section className="status-card state-card" role="alert">
                    <span className="status-symbol" aria-hidden="true">!</span>
                    <p className="page-eyebrow">No se pudo cargar</p>
                    <h1 className="page-title">Ocurrió un problema</h1>
                    <p className="page-description">{error}</p>
                    <button className="app-button app-button--primary" type="button" onClick={cargarDatos}>
                        Intentar de nuevo
                    </button>
                </section>
            </div>
        );
    }

    if (!estilo) {
        return (
            <div className="status-page">
                <section className="status-card state-card">
                    <span className="status-symbol" aria-hidden="true">?</span>
                    <p className="page-eyebrow">Catálogo</p>
                    <h1 className="page-title">Estilo no disponible</h1>
                    <p className="page-description">No encontramos la información de este estilo.</p>
                    <Link className="app-button app-button--primary" to="/estilos">Volver al catálogo</Link>
                </section>
            </div>
        );
    }

    const todasLasFotos = [estilo.fotoPrincipal, ...(estilo.imagenes || [])];

    return (
        <div className="page-container detail-page">
            <Link className="detail-back" to="/estilos">
                <span aria-hidden="true">←</span> Volver al catálogo
            </Link>

            <div className="detail-product">
                <section className="detail-gallery" aria-label="Galería del estilo">
                    <div className="detail-main-image-wrap">
                        <img className="detail-main-image" src={fotoActiva} alt={estilo.nombre} />
                    </div>
                    {todasLasFotos.length > 1 && (
                        <div className="detail-thumbnails" aria-label="Otras imágenes">
                            {todasLasFotos.map((url, idx) => (
                                <button
                                    className="detail-thumbnail"
                                    key={url + idx}
                                    type="button"
                                    aria-label={`Ver imagen ${idx + 1}`}
                                    aria-pressed={fotoActiva === url}
                                    onClick={() => setFotoActiva(url)}
                                >
                                    <img src={url} alt="" />
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                <section className="detail-info state-card">
                    <span className="detail-code">{estilo.codigo}</span>
                    <h1 className="detail-title">{estilo.nombre}</h1>
                    <p className="detail-price-label">Precio por par</p>
                    <p className="detail-price">${Number(estilo.precioPorPar).toFixed(2)}</p>
                </section>
            </div>

            <section className="detail-notes state-card" aria-labelledby="notes-title">
                <header className="detail-note-heading">
                    <p className="page-eyebrow">Espacio personal</p>
                    <h2 id="notes-title">Mis notas privadas</h2>
                    <p>Guarda recordatorios técnicos de este estilo. Solo tú puedes verlos y editarlos.</p>
                </header>

                {errorNota && <p className="detail-notes-error" role="alert">{errorNota}</p>}

                <form className="detail-note-form" onSubmit={manejarCrearNota}>
                    <textarea
                        className="detail-note-input"
                        rows="2"
                        aria-label="Nueva nota privada"
                        placeholder="Escribe un recordatorio para tu trabajo..."
                        value={nuevaNota}
                        onChange={(e) => setNuevaNota(e.target.value)}
                    />
                    <button className="app-button app-button--primary" type="submit">Agregar nota</button>
                </form>

                {notas.length === 0 ? (
                    <p className="detail-notes-empty">Aún no tienes notas para este estilo.</p>
                ) : (
                    <div className="detail-notes-list">
                        {notas.map((nota) => (
                            <article className="detail-note-card" key={nota._id}>
                                {editandoId === nota._id ? (
                                    <>
                                        <textarea
                                            className="detail-note-input detail-edit-area"
                                            rows="2"
                                            aria-label="Editar nota privada"
                                            value={textoEditado}
                                            onChange={(e) => setTextoEditado(e.target.value)}
                                        />
                                        <div className="detail-note-actions">
                                            <button
                                                className="app-button app-button--primary"
                                                type="button"
                                                onClick={() => manejarGuardarEdicion(nota._id)}
                                            >
                                                Guardar
                                            </button>
                                            <button
                                                className="app-button app-button--secondary"
                                                type="button"
                                                onClick={() => setEditandoId(null)}
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <p className="detail-note-text">{nota.texto}</p>
                                        <div className="detail-note-footer">
                                            <time dateTime={nota.fecha}>
                                                {new Date(nota.fecha).toLocaleDateString()}
                                            </time>
                                            <div className="detail-note-actions">
                                                <button
                                                    className="app-button app-button--secondary"
                                                    type="button"
                                                    onClick={() => {
                                                        setEditandoId(nota._id);
                                                        setTextoEditado(nota.texto);
                                                    }}
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    className="app-button app-button--danger"
                                                    type="button"
                                                    onClick={() => manejarEliminarNota(nota._id)}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}