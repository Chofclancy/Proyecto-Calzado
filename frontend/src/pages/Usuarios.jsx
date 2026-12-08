import { useState, useEffect, useContext } from 'react';
import AuthContext from '../context/AuthContext';
import FilaUsuario from '../components/FilaUsuario';
import * as usuarioService from '../services/usuarioService';
import './Usuarios.css';

function Usuarios() {
    const auth = useContext(AuthContext);

    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [exito, setExito] = useState('');

    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [rol, setRol] = useState('pespuntador');
    const [errorFormulario, setErrorFormulario] = useState('');
    const [enviando, setEnviando] = useState(false);

    async function cargar() {
        setCargando(true);
        setError('');
        try {
            const lista = await usuarioService.listar();
            setUsuarios(lista);
        } catch (e) {
            setError(e.message);
        }
        setCargando(false);
    }

    useEffect(function () {
        cargar();
    }, []);

    async function cambiarRol(id, nuevoRol) {
        setExito('');
        setError('');
        try {
            await usuarioService.cambiarRol(id, nuevoRol);
            await cargar();
            setExito('Rol actualizado. La persona debe volver a iniciar sesión para que el cambio le funcione.');
        } catch (e) {
            setError(e.message);
        }
    }

    async function eliminar(usuario) {
        const confirmado = window.confirm('¿Seguro que quieres eliminar a ' + usuario.nombre + '?');
        if (!confirmado) {
            return;
        }

        setExito('');
        setError('');
        try {
            await usuarioService.eliminar(usuario.id);
            await cargar();
            setExito('Usuario eliminado');
        } catch (e) {
            setError(e.message);
        }
    }

    function validar() {
        if (nombre.trim().length < 3) {
            return 'El nombre debe tener al menos 3 letras';
        }
        if (correo.indexOf('@') === -1 || correo.indexOf('.') === -1) {
            return 'Escribe un correo válido';
        }
        if (password.length < 6) {
            return 'La contraseña debe tener al menos 6 caracteres';
        }
        return '';
    }

    async function crear(evento) {
        evento.preventDefault();

        const mensajeError = validar();
        if (mensajeError !== '') {
            setErrorFormulario(mensajeError);
            return;
        }

        setErrorFormulario('');
        setExito('');
        setEnviando(true);

        try {
            await usuarioService.crear(nombre.trim(), correo.trim(), password, rol);
            setNombre('');
            setCorreo('');
            setPassword('');
            setRol('pespuntador');
            await cargar();
            setExito('Usuario creado');
        } catch (e) {
            setErrorFormulario(e.message);
        }

        setEnviando(false);
    }

    return (
        <div className="page-container users-page">
            <header className="page-header">
                <p className="page-eyebrow">Administración</p>
                <h1 className="page-title">Usuarios</h1>
                <p className="page-description">
                    Crea cuentas y cambia el rol de cada persona.
                </p>
            </header>

            {exito !== '' && <p className="users-message users-message--ok" role="status">{exito}</p>}

            {error !== '' && (
                <div className="users-message users-message--error" role="alert">
                    <span>{error}</span>
                    <button className="app-button app-button--secondary users-small" type="button" onClick={cargar}>
                        Reintentar
                    </button>
                </div>
            )}

            <section className="users-box state-card">
                <h2>Crear usuario</h2>

                <form className="users-form" onSubmit={crear}>
                    <label className="users-field" htmlFor="nuevoNombre">
                        Nombre
                        <input
                            className="users-input"
                            id="nuevoNombre"
                            type="text"
                            value={nombre}
                            onChange={function (evento) { setNombre(evento.target.value); }}
                        />
                    </label>

                    <label className="users-field" htmlFor="nuevoCorreo">
                        Correo
                        <input
                            className="users-input"
                            id="nuevoCorreo"
                            type="email"
                            value={correo}
                            onChange={function (evento) { setCorreo(evento.target.value); }}
                        />
                    </label>

                    <label className="users-field" htmlFor="nuevoPassword">
                        Contraseña
                        <input
                            className="users-input"
                            id="nuevoPassword"
                            type="password"
                            value={password}
                            onChange={function (evento) { setPassword(evento.target.value); }}
                        />
                    </label>

                    <label className="users-field" htmlFor="nuevoRol">
                        Rol
                        <select
                            className="users-input"
                            id="nuevoRol"
                            value={rol}
                            onChange={function (evento) { setRol(evento.target.value); }}
                        >
                            <option value="pespuntador">pespuntador</option>
                            <option value="supervisor">supervisor</option>
                            <option value="dueño">dueño</option>
                        </select>
                    </label>

                    <div className="users-form-actions">
                        {errorFormulario !== '' && (
                            <p className="users-message users-message--error" role="alert">{errorFormulario}</p>
                        )}
                        <button className="app-button app-button--primary" type="submit" disabled={enviando}>
                            Crear usuario
                        </button>
                    </div>
                </form>
            </section>

            <section className="users-box state-card">
                <h2>Lista de usuarios</h2>

                {cargando && <p className="state-message">Cargando usuarios...</p>}

                {!cargando && usuarios.length === 0 && error === '' && (
                    <p className="state-message">No hay usuarios registrados.</p>
                )}

                {!cargando && usuarios.length > 0 && (
                    <div className="users-table-wrap">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Correo</th>
                                    <th>Rol</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usuarios.map(function (usuario) {
                                    return (
                                        <FilaUsuario
                                            key={usuario.id}
                                            usuario={usuario}
                                            idActual={auth.usuario.id}
                                            onCambiarRol={cambiarRol}
                                            onEliminar={eliminar}
                                        />
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Usuarios;