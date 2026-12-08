import { useState, useContext } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import * as authService from '../services/authService';
import './Auth.css';

function Registro() {
    const auth = useContext(AuthContext);
    const navigate = useNavigate();

    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [confirmacion, setConfirmacion] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    if (auth.usuario !== null) {
        return <Navigate to="/" replace />;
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
        if (password !== confirmacion) {
            return 'Las contraseñas no coinciden';
        }
        return '';
    }

    async function enviar(evento) {
        evento.preventDefault();

        const mensajeError = validar();
        if (mensajeError !== '') {
            setError(mensajeError);
            return;
        }

        setError('');
        setEnviando(true);

        try {
            await authService.registrar(nombre.trim(), correo.trim(), password);
            await auth.iniciarSesion(correo.trim(), password);
            navigate('/');
        } catch (e) {
            setError(e.message);
        }

        setEnviando(false);
    }

    return (
        <section className="auth-page auth-page--register" aria-labelledby="auth-title">
            <aside className="auth-showcase">
                <div className="auth-brand">
                    <span className="auth-brand-mark" aria-hidden="true">C</span>
                    <span>CALZADO</span>
                </div>

                <div className="auth-showcase-message">
                    <p className="auth-kicker">Un mejor comienzo</p>
                    <h2>Tu experiencia y tu oficio, ahora mejor organizados.</h2>
                    <p>Crea tu cuenta para consultar estilos y llevar tus notas de trabajo contigo.</p>
                </div>

                <div className="auth-showcase-footer">
                    <span className="auth-showcase-dot" aria-hidden="true" />
                    <span>Hecho para el trabajo de cada día</span>
                </div>
            </aside>

            <div className="auth-card">
                <div className="auth-form-content">
                    <header className="auth-form-heading">
                        <p className="auth-eyebrow">Registro de usuario</p>
                        <h1 id="auth-title">Crea tu cuenta</h1>
                        <p>Completa tus datos para empezar.</p>
                    </header>

                    <form className="auth-form" onSubmit={enviar}>
                        <label className="auth-field" htmlFor="nombre">
                            Nombre
                            <input
                                className="auth-input"
                                id="nombre"
                                name="nombre"
                                type="text"
                                autoComplete="name"
                                placeholder="Tu nombre"
                                value={nombre}
                                onChange={function (evento) { setNombre(evento.target.value); }}
                                required
                            />
                        </label>

                        <label className="auth-field" htmlFor="correo">
                            Correo electrónico
                            <input
                                className="auth-input"
                                id="correo"
                                name="correo"
                                type="email"
                                autoComplete="email"
                                placeholder="tu@taller.com"
                                value={correo}
                                onChange={function (evento) { setCorreo(evento.target.value); }}
                                required
                            />
                        </label>

                        <label className="auth-field" htmlFor="password">
                            Contraseña
                            <input
                                className="auth-input"
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Mínimo 6 caracteres"
                                value={password}
                                onChange={function (evento) { setPassword(evento.target.value); }}
                                required
                            />
                        </label>

                        <label className="auth-field" htmlFor="confirmacion">
                            Repite la contraseña
                            <input
                                className="auth-input"
                                id="confirmacion"
                                name="confirmacion"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Vuelve a escribirla"
                                value={confirmacion}
                                onChange={function (evento) { setConfirmacion(evento.target.value); }}
                                required
                            />
                        </label>

                        {error !== '' && (
                            <p className="auth-message auth-message--error" role="alert">{error}</p>
                        )}
                        {enviando && (
                            <p className="auth-message auth-message--loading" aria-live="polite">
                                Preparando tu cuenta...
                            </p>
                        )}

                        <button className="auth-submit" type="submit" disabled={enviando}>
                            {enviando ? 'Creando cuenta...' : 'Crear mi cuenta'}
                        </button>
                    </form>

                    <p className="auth-assurance">Tus datos se usan para gestionar el acceso a tu cuenta.</p>
                </div>

                <p className="auth-switch">
                    ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                </p>
            </div>
        </section>
    );
}

export default Registro;