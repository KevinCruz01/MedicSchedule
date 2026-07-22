import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import RegistroPage from './pages/RegistroPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Sucursales from './pages/Sucursales';
import Administradores from './pages/Administradores';
import Auditoria from './pages/Auditoria';
import Configuracion from './pages/Configuracion';
import Perfil from './pages/Perfil';
import Anuncios from './pages/Anuncios';
import DirectorioMedico from './pages/admin/DirectorioMedico';
import PersonalAdministrativo from './pages/admin/PersonalAdministrativo';
import ControlAgendas from './pages/admin/ControlAgendas';
import DashboardMedico from './pages/medico/DashboardMedico';
import SalaConsulta from './pages/medico/SalaConsulta';
import AgendarCita from './pages/recepcion/AgendarCita';
import PerfilUsuario from './pages/recepcion/Perfil';
import MonitorClinico from './pages/recepcion/MonitorClinico';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/registro" element={<RegistroPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/sucursales" element={<Sucursales />} />
        <Route path="/administradores" element={<Administradores />} />
        <Route path="/auditoria" element={<Auditoria />} />
        <Route path="/configuracion" element={<Configuracion />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/anuncios" element={<Anuncios />} />
        <Route path="/medicos" element={<DirectorioMedico />} />
        <Route path="/administrativo" element={<PersonalAdministrativo />} />
        <Route path="/horarios" element={<ControlAgendas />} />
        <Route path="/medico" element={<DashboardMedico />} />
        <Route path="/medico/consulta/:id_cita" element={<SalaConsulta />} />
        <Route path="/recepcion" element={<AgendarCita />} />
        <Route path="/recepcion/perfil" element={<PerfilUsuario />} />
        <Route path="/recepcion/monitor" element={<MonitorClinico />} />
      </Routes>
    </Router>
  );
}

export default App;