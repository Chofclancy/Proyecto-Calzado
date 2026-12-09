import { useState } from 'react';

function FilaUsuario(props) {
    const usuario = props.usuario;
    const [rol, setRol] = useState(usuario.rol);

    const esMiCuenta = usuario.id === props.idActual;
    const huboCambio = rol !== usuario.rol;

    return (
        <tr>
            <td>{usuario.nombre}</td>
            <td>{usuario.correo}</td>
            <td>
                <select
                    className="users-input"
                    value={rol}
                    disabled={esMiCuenta}
                    onChange={function (evento) { setRol(evento.target.value); }}
                >
                    <option value="pespuntador">pespuntador</option>
                    <option value="supervisor">supervisor</option>
                    <option value="dueño">dueño</option>
                </select>
            </td>
            <td>
                <div className="users-actions">
                    {huboCambio && (
                        <button
                            className="app-button app-button--primary users-small"
                            type="button"
                            onClick={function () { props.onCambiarRol(usuario.id, rol); }}
                        >
                            Guardar rol
                        </button>
                    )}
                    {!esMiCuenta && (
                        <button
                            className="app-button app-button--danger users-small"
                            type="button"
                            onClick={function () { props.onEliminar(usuario); }}
                        >
                            Eliminar
                        </button>
                    )}
                </div>
            </td>
        </tr>
    );
}

export default FilaUsuario;