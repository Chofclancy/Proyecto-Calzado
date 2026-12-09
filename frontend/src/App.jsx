import { Routes, Route } from 'react-router-dom';
import Navbar from './components/NavBar';
import './App.css';
import RutaPrivada from './components/RutaPrivada';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Inicio from './pages/Inicio';
import Estilos from './pages/Estilos';
import DetalleEstilo from './pages/DetalleEstilo';
import DetalleNomina from './pages/DetalleNomina';
import Pendiente from './pages/Pendiente';
import SinPermiso from './pages/SinPermiso';
import NoEncontrada from './pages/NoEncontrada';
import RegistrarTarea from './pages/RegistrarTarea';
import Usuarios from './pages/Usuarios';

function App() {
    return (
        <div className="app-shell">
            <Navbar />

            <main className="contenido">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/registro" element={<Registro />} />

                    <Route path="/" element={<RutaPrivada><Inicio /></RutaPrivada>} />

                    <Route path="/estilos" element={<RutaPrivada><Estilos /></RutaPrivada>} />
                    <Route path="/estilos/:id" element={<RutaPrivada><DetalleEstilo /></RutaPrivada>} />

                    <Route path="/nominas" element={<RutaPrivada><Pendiente titulo="Mis nóminas" /></RutaPrivada>} />
                    <Route path="/nominas/:id" element={<RutaPrivada><DetalleNomina /></RutaPrivada>} />

                    <Route path="/nominas/:id/tareas/nueva" element={<RutaPrivada><RegistrarTarea /></RutaPrivada>}/>

                    <Route path="/usuarios" element={<RutaPrivada roles={['dueño']}><Usuarios /></RutaPrivada>} />
                    
                    <Route path="/sin-permiso" element={<SinPermiso />} />
                    <Route path="*" element={<NoEncontrada />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;