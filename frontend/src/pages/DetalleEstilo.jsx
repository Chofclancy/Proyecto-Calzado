import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { obtenerEstiloPorId } from '../services/estilosService';
import {
    obtenerNotasPorEstilo,
    crearNota,
    actualizarNota,
    eliminarNota
} from '../services/notasService';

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

    if (cargando) return <p style={{ padding: '1.5rem' }}>Cargando detalle...</p>;
    if (error) return <p style={{ padding: '1.5rem', color: 'crimson' }}>{error}</p>;
    if (!estilo) return null;

    const todasLasFotos = [estilo.fotoPrincipal, ...(estilo.fotos || [])];

    return (
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '1.5rem' }}>
            <Link to="/estilos">← Volver al catálogo</Link>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '1rem' }}>
                {/* Galería de fotos */}
                <div>
                    <img
                        src={fotoActiva}
                        alt={estilo.nombre}
                        style={{ width: '100%', height: '320px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #ddd' }}
                    />
                    {todasLasFotos.length > 1 && (
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                            {todasLasFotos.map((url, idx) => (
                                <img
                                    key={idx}
                                    src={url}
                                    alt={`Vista ${idx + 1}`}
                                    onClick={() => setFotoActiva(url)}
                                    style={{
                                        width: '64px',
                                        height: '64px',
                                        objectFit: 'cover',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        border: fotoActiva === url ? '2px solid #2b6cb0' : '1px solid #ccc'
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Información del estilo */}
                <div>
                    <span style={{ backgroundColor: '#eee', padding: '0.25rem 0.6rem', borderRadius: '4px', fontWeight: 'bold' }}>
                        {estilo.codigo}
                    </span>
                    <h1 style={{ margin: '0.75rem 0' }}>{estilo.nombre}</h1>
                    <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2b6cb0' }}>
                        ${Number(estilo.precioPorPar).toFixed(2)} por par
                    </p>
                </div>
            </div>

            <hr style={{ margin: '2rem 0' }} />

            {/* Sección de Notas Privadas */}
            <section>
                <h2>Mis notas privadas sobre este estilo</h2>
                <p style={{ fontSize: '0.9rem', color: '#555' }}>
                    Solo tú puedes ver, editar o eliminar estas notas.
                </p>

                {errorNota && <p style={{ color: 'crimson' }}>{errorNota}</p>}

                <form onSubmit={manejarCrearNota} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <textarea
                        rows="2"
                        placeholder="Escribe un recordatorio técnico (ej. usar aguja #16, tensión alta)..."
                        value={nuevaNota}
                        onChange={(e) => setNuevaNota(e.target.value)}
                        style={{ flex: 1, padding: '0.5rem' }}
                    />
                    <button type="submit" style={{ padding: '0 1rem', cursor: 'pointer' }}>
                        Agregar nota
                    </button>
                </form>

                {notas.length === 0 ? (
                    <p style={{ color: '#666' }}>Aún no has escrito notas para este estilo.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {notas.map((nota) => (
                            <div key={nota._id} style={{ border: '1px solid #ddd', borderRadius: '6px', padding: '0.75rem' }}>
                                {editandoId === nota._id ? (
                                    <>
                                        <textarea
                                            rows="2"
                                            value={textoEditado}
                                            onChange={(e) => setTextoEditado(e.target.value)}
                                            style={{ width: '100%', padding: '0.4rem', marginBottom: '0.5rem' }}
                                        />
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => manejarGuardarEdicion(nota._id)}>Guardar</button>
                                            <button onClick={() => setEditandoId(null)}>Cancelar</button>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <p style={{ margin: '0 0 0.5rem 0' }}>{nota.texto}</p>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#666' }}>
                                            <span>{new Date(nota.fecha).toLocaleDateString()}</span>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => { setEditandoId(nota._id); setTextoEditado(nota.texto); }}>
                                                    Editar
                                                </button>
                                                <button onClick={() => manejarEliminarNota(nota._id)}>
                                                    Eliminar
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}