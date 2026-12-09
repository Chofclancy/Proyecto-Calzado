import { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { obtenerEstiloPorId, actualizarEstilo, eliminarEstilo } from '../services/estilosService';
import {
    obtenerNotasPorEstilo,
    crearNota,
    actualizarNota,
    eliminarNota
} from '../services/notasService';
import './DetalleEstilo.css';

export default function DetalleEstilo() {
    const { id } = useParams();
    const auth = useContext(AuthContext);
    const puedeAdministrar = auth?.usuario
        && (auth.usuario.rol === 'supervisor' || auth.usuario.rol === 'dueño');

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
    const [mostrarEdicion, setMostrarEdicion] = useState(false);
    const [codigo, setCodigo] = useState('');
    const [nombre, setNombre] = useState('');
    const [precioPorPar, setPrecioPorPar] = useState('');
    const [fotoPrincipal, setFotoPrincipal] = useState('');
    const [imagenes, setImagenes] = useState('');
    const [fotoPrincipalArchivo, setFotoPrincipalArchivo] = useState(null);
    const [imagenesArchivos, setImagenesArchivos] = useState([]);
    const [errorEstilo, setErrorEstilo] = useState('');
    const [exitoEstilo, setExitoEstilo] = useState('');
    const [enviandoEstilo, setEnviandoEstilo] = useState(false);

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
            setCodigo(datosEstilo.codigo || '');
            setNombre(datosEstilo.nombre || '');
            setPrecioPorPar(String(datosEstilo.precioPorPar ?? ''));
            setFotoPrincipal(datosEstilo.fotoPrincipal || '');
            setImagenes((datosEstilo.imagenes || []).join('\n'));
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

    function mensajeErrorEstilo(err) {
        if (err.estado === 403) return '403: No tienes permiso para realizar esta acción.';
        if (err.estado === 409) return '409: ' + (err.message || 'El código ya existe o el estilo está registrado en una nómina.');
        return err.message || 'Ocurrió un error.';
    }

    function abrirEdicion() {
        setCodigo(estilo.codigo || '');
        setNombre(estilo.nombre || '');
        setPrecioPorPar(String(estilo.precioPorPar ?? ''));
        setFotoPrincipal(estilo.fotoPrincipal || '');
        setImagenes((estilo.imagenes || []).join('\n'));
        setErrorEstilo('');
        setExitoEstilo('');
        setMostrarEdicion(true);
    }

    async function manejarActualizarEstilo(e) {
        e.preventDefault();
        setErrorEstilo('');
        setExitoEstilo('');

        if (!codigo.trim() || !nombre.trim() || !precioPorPar || (!fotoPrincipalArchivo && !fotoPrincipal.trim())) {
            setErrorEstilo('Completa código, nombre, precio por par y una foto principal.');
            return;
        }

        const fotosExtra = imagenes
            .split('\n')
            .map((url) => url.trim())
            .filter(Boolean);

        setEnviandoEstilo(true);
        try {
            let datos;
            if (fotoPrincipalArchivo || imagenesArchivos.length > 0) {
                datos = new FormData();
                datos.append('codigo', codigo.trim());
                datos.append('nombre', nombre.trim());
                datos.append('precioPorPar', String(Number(precioPorPar)));
                datos.append('fotoPrincipalUrl', fotoPrincipal.trim());
                datos.append('imagenesExistentes', JSON.stringify(fotosExtra));
                if (fotoPrincipalArchivo) datos.append('fotoPrincipal', fotoPrincipalArchivo);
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
            const res = await actualizarEstilo(id, datos);
            const actualizado = res.estilo || res;
            setEstilo(actualizado);
            setFotoActiva(actualizado.fotoPrincipal);
            setMostrarEdicion(false);
            setExitoEstilo('Estilo actualizado correctamente.');
        } catch (err) {
            setErrorEstilo(mensajeErrorEstilo(err));
        } finally {
            setEnviandoEstilo(false);
        }
    }

    async function manejarEliminarEstilo() {
        if (!window.confirm('¿Seguro que quieres eliminar este estilo?')) return;
        setErrorEstilo('');
        setExitoEstilo('');
        try {
            await eliminarEstilo(id);
            window.location.assign('/estilos');
        } catch (err) {
            setErrorEstilo(mensajeErrorEstilo(err));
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

                    {puedeAdministrar && (
                        <div className="detail-admin-actions">
                            <button className="app-button app-button--secondary" type="button" onClick={abrirEdicion}>
                                Editar estilo
                            </button>
                            <button className="app-button app-button--danger" type="button" onClick={manejarEliminarEstilo}>
                                Eliminar estilo
                            </button>
                        </div>
                    )}
                </section>
            </div>

            {puedeAdministrar && (mostrarEdicion || exitoEstilo || errorEstilo) && (
                <section className="detail-admin-form state-card" aria-labelledby="editar-estilo-titulo">
                    {exitoEstilo && <p className="detail-admin-message detail-admin-message--ok" role="status">{exitoEstilo}</p>}
                    {mostrarEdicion && (
                        <>
                            <h2 id="editar-estilo-titulo">Editar estilo</h2>
                            <form className="detail-style-form" onSubmit={manejarActualizarEstilo}>
                                <label className="detail-style-field" htmlFor="editar-estilo-codigo">
                                    Código
                                    <input className="detail-style-input" id="editar-estilo-codigo" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
                                </label>
                                <label className="detail-style-field" htmlFor="editar-estilo-nombre">
                                    Nombre
                                    <input className="detail-style-input" id="editar-estilo-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
                                </label>
                                <label className="detail-style-field" htmlFor="editar-estilo-precio">
                                    Precio por par
                                    <input className="detail-style-input" id="editar-estilo-precio" type="number" min="0" step="0.01" value={precioPorPar} onChange={(e) => setPrecioPorPar(e.target.value)} />
                                </label>
                                <label className="detail-style-field" htmlFor="editar-estilo-foto">
                                    Foto principal (URL opcional)
                                    <input className="detail-style-input" id="editar-estilo-foto" type="url" value={fotoPrincipal} onChange={(e) => setFotoPrincipal(e.target.value)} />
                                </label>
                                <label className="detail-style-field" htmlFor="editar-estilo-foto-archivo">
                                    Cambiar foto principal
                                    <input className="detail-style-input" id="editar-estilo-foto-archivo" type="file" accept="image/*" onChange={(e) => setFotoPrincipalArchivo(e.target.files?.[0] || null)} />
                                </label>
                                <label className="detail-style-field detail-style-field--full" htmlFor="editar-estilo-imagenes">
                                    Fotos extra por URL (una por línea)
                                    <textarea className="detail-style-input detail-style-textarea" id="editar-estilo-imagenes" rows="3" value={imagenes} onChange={(e) => setImagenes(e.target.value)} />
                                </label>
                                <label className="detail-style-field detail-style-field--full" htmlFor="editar-estilo-imagenes-archivos">
                                    Agregar fotos extra desde el dispositivo
                                    <input className="detail-style-input" id="editar-estilo-imagenes-archivos" type="file" accept="image/*" multiple onChange={(e) => setImagenesArchivos(Array.from(e.target.files || []))} />
                                </label>
                                {errorEstilo && <p className="detail-admin-message detail-admin-message--error detail-style-field--full" role="alert">{errorEstilo}</p>}
                                <div className="detail-style-actions detail-style-field--full">
                                    <button className="app-button app-button--primary" type="submit" disabled={enviandoEstilo}>
                                        {enviandoEstilo ? 'Guardando...' : 'Guardar cambios'}
                                    </button>
                                    <button className="app-button app-button--secondary" type="button" onClick={() => setMostrarEdicion(false)}>Cancelar</button>
                                </div>
                            </form>
                        </>
                    )}
                    {!mostrarEdicion && errorEstilo && (
                        <p className="detail-admin-message detail-admin-message--error" role="alert">{errorEstilo}</p>
                    )}
                </section>
            )}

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