import { useState, useContext } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import * as authService from '../services/authService';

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
        <div className="tarjeta">
            <h1>Crear cuenta</h1>

            <form onSubmit={enviar}>
                <label htmlFor="nombre">Nombre</label>
                <input
                    id="nombre"
                    type="text"
                    value={nombre}
                    onChange={function (evento) { setNombre(evento.target.value); }}
                />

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

                <label htmlFor="confirmacion">Repite la contraseña</label>
                <input
                    id="confirmacion"
                    type="password"
                    value={confirmacion}
                    onChange={function (evento) { setConfirmacion(evento.target.value); }}
                />

                {error !== '' && <p className="error">{error}</p>}
                {enviando && <p className="mensaje">Creando cuenta...</p>}

                <button type="submit" disabled={enviando}>Registrarme</button>
            </form>

            <p className="enlace-abajo">
                ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
            </p>
        </div>
    );
}

export default Registro;