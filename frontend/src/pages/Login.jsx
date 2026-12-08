import { useState, useContext } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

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
        <div className="tarjeta">
            <h1>Iniciar sesión</h1>

            <form onSubmit={enviar}>
                <label htmlFor="correo">Correo</label>
                <input
                    id="correo"
                    type="email"
                    value={correo}
                    onChange={function (evento) { setCorreo(evento.target.value); }}
                />

                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={function (evento) { setPassword(evento.target.value); }}
                />

                {error !== '' && <p className="error">{error}</p>}
                {enviando && <p className="mensaje">Entrando...</p>}

                <button type="submit" disabled={enviando}>Entrar</button>
            </form>

            <p className="enlace-abajo">
                ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
            </p>
        </div>
    );
}

export default Login;