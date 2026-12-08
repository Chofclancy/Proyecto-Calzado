import { useState, useContext } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import './Auth.css';

function Login() {
    const auth = useContext(AuthContext);
    const navigate = useNavigate();

    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    if (auth.usuario !== null) {
        return <Navigate to="/" replace />;
    }

    async function enviar(evento) {
        evento.preventDefault();

        if (correo.trim() === '' || password === '') {
            setError('Escribe tu correo y tu contraseña');
            return;
        }

        setError('');
        setEnviando(true);

        try {
            await auth.iniciarSesion(correo.trim(), password);
            navigate('/');
        } catch (e) {
            setError(e.message);
        }

        setEnviando(false);
    }

    return (
        <section className="auth-page auth-page--login" aria-labelledby="auth-title">
            <aside className="auth-showcase">
                <div className="auth-brand">
                    <span className="auth-brand-mark" aria-hidden="true">C</span>
                    <span>CALZADO</span>
                </div>

                <div className="auth-showcase-message">
                    <p className="auth-kicker">Gestión para talleres</p>
                    <h2>El trabajo bien hecho merece una gestión a su altura.</h2>
                    <p>Organiza tus estilos, cuida cada detalle y mantén tu taller en marcha.</p>
                </div>

                <div className="auth-showcase-footer">
                    <span className="auth-showcase-dot" aria-hidden="true" />
                    <span>Todo tu taller, en un solo lugar</span>
                </div>
            </aside>

            <div className="auth-card">
                <div className="auth-form-content">
                    <header className="auth-form-heading">
                        <p className="auth-eyebrow">Bienvenido de nuevo</p>
                        <h1 id="auth-title">Inicia sesión</h1>
                        <p>Accede a tu espacio de trabajo.</p>
                    </header>

                    <form className="auth-form" onSubmit={enviar}>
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
                                autoComplete="current-password"
                                placeholder="Escribe tu contraseña"
                                value={password}
                                onChange={function (evento) { setPassword(evento.target.value); }}
                                required
                            />
                        </label>

                        {error !== '' && (
                            <p className="auth-message auth-message--error" role="alert">{error}</p>
                        )}
                        {enviando && (
                            <p className="auth-message auth-message--loading" aria-live="polite">
                                Verificando tus datos...
                            </p>
                        )}

                        <button className="auth-submit" type="submit" disabled={enviando}>
                            {enviando ? 'Entrando...' : 'Entrar a mi cuenta'}
                        </button>
                    </form>

                    <p className="auth-assurance">Tu cuenta protege el acceso a la información de tu taller.</p>
                </div>

                <p className="auth-switch">
                    ¿Aún no tienes cuenta? <Link to="/registro">Crear cuenta</Link>
                </p>
            </div>
        </section>
    );
}

export default Login;