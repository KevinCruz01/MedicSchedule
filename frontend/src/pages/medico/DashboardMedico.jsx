import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
  Stethoscope, Clock, Users, Play, CheckCircle2, CalendarX,
  AlertTriangle, ArrowRight, Activity, LogOut, X, FileText
} from 'lucide-react';

// IMPORTA TU NUEVO COMPONENTE (Ajusta la ruta si lo guardaste en otra carpeta)
import ModalCompletarExpediente from './ModalCompletarExpediente';
import ModalBloqueoAgenda from './ModalBloqueoAgenda'; // Ajusta la ruta si lo guardaste en otra carpeta

const DashboardMedico = () => {
  const [citas, setCitas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const [showBloqueoModal, setShowBloqueoModal] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  // ==========================================
  // ESTADOS DEL COMPONENTE
  // ==========================================
  
  // 1. Estados para Expediente Clínico (Estaban afuera, ya los metimos aquí)
  const [showExpedienteModal, setShowExpedienteModal] = useState(false);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);

  // 2. Estados para el Perfil del Médico
  const [showPerfilModal, setShowPerfilModal] = useState(false);
  const [isSavingPerfil, setIsSavingPerfil] = useState(false);
  const [perfilForm, setPerfilForm] = useState({
    nombre_completo: user?.nombre_completo || '',
    password_actual: '',
    password_nuevo: ''
  });

  // ==========================================
  // EFECTOS Y FUNCIONES DE AGENDA
  // ==========================================
  useEffect(() => {
    fetchAgenda();
    const interval = setInterval(fetchAgenda, 60000); 
    return () => clearInterval(interval);
  }, []);

  const fetchAgenda = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/medico/dashboard/agenda-hoy', { headers });
      setCitas(res.data);
    } catch (error) {
      console.error("Error cargando agenda");
    } finally {
      setIsLoading(false);
    }
  };

  const handleIniciarConsulta = async (id_cita) => {
    try {
      await axios.patch(`http://localhost:3000/api/medico/dashboard/cita/${id_cita}/estado`, { estado: 'En curso' }, { headers });
      navigate(`/medico/consulta/${id_cita}`);
    } catch (error) {
      alert('Error al iniciar la consulta');
    }
  };

  const getEstatusEstilo = (estado) => {
    const estilos = {
      'Programada': 'bg-slate-100 text-slate-500 border-slate-200',
      'En sala de espera': 'bg-amber-100 text-amber-700 border-amber-200 animate-pulse',
      'En curso': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      'Completada': 'bg-blue-100 text-blue-700 border-blue-200',
    };
    return estilos[estado] || 'bg-gray-100 text-gray-500';
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // ==========================================
  // FUNCIÓN PARA ACTUALIZAR PERFIL DEL MÉDICO
  // ==========================================
  const handleUpdatePerfil = async (e) => {
    e.preventDefault();
    setIsSavingPerfil(true);
    try {
      await axios.put('http://localhost:3000/api/medico/perfil', perfilForm, { headers });

      const updatedUser = JSON.parse(localStorage.getItem('user'));
      updatedUser.nombre_completo = perfilForm.nombre_completo;
      localStorage.setItem('user', JSON.stringify(updatedUser));

      alert('¡Perfil actualizado correctamente!'); 
      setShowPerfilModal(false);
      setPerfilForm({ ...perfilForm, password_actual: '', password_nuevo: '' });
      window.location.reload(); 
    } catch (error) {
      alert(error.response?.data?.error || 'Error al actualizar perfil.');
    } finally {
      setIsSavingPerfil(false);
    }
  };

  // ==========================================
  // RENDERIZADO DE LA INTERFAZ
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      
      {/* NAVBAR MÉDICO */}
      <nav className="bg-emerald-900 text-white p-4 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-800 rounded-lg">
            <Activity size={24} className="text-emerald-300" />
          </div>
          <div>
            <h1 className="font-bold text-lg">Panel Clínico</h1>
            <p className="text-xs text-emerald-300">{user?.nombre_completo}</p>
            <button 
              onClick={() => setShowPerfilModal(true)} 
              className="mt-2 text-[10px] font-bold bg-white text-emerald-800 border border-emerald-700 px-3 py-1.5 rounded hover:bg-emerald-50 transition-colors shadow-sm"
            >
              Editar Mi Perfil
            </button>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowBloqueoModal(true)} 
            className="flex items-center gap-2 text-sm font-bold bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <CalendarX size={16} /> Bloquear Agenda
          </button>
          <button onClick={handleLogout} className="text-emerald-300 hover:text-white transition-colors">
            <LogOut size={24} />
          </button>
        </div>
      </nav>

      <div className="p-8 flex-1 max-w-7xl mx-auto w-full">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-800">Mi Agenda de Hoy</h2>
            <p className="text-slate-500 mt-1">Control de pacientes y tiempos de atención.</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 flex items-center gap-2">
            <Users size={20} className="text-emerald-500" />
            <span className="font-bold text-slate-700">{citas.length} Citas totales</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {isLoading ? (
            <p className="text-slate-500 text-center py-10">Sincronizando agenda...</p>
          ) : citas.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 h-64 flex flex-col items-center justify-center text-slate-400">
              <CheckCircle2 size={48} className="mb-4 text-emerald-200" />
              <p className="text-xl font-bold text-slate-600">Agenda libre</p>
              <p>No tienes pacientes programados para hoy.</p>
            </div>
          ) : (
            citas.map(cita => {
              const isSalaEspera = cita.estado === 'En sala de espera';
              const hora = new Date(cita.hora).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });

              return (
                <div key={cita.id_cita} className={`bg-white rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm border-l-4 transition-all hover:shadow-md ${isSalaEspera ? 'border-l-amber-500' : 'border-l-emerald-500'}`}>
                  
                  <div className="flex items-center gap-6 w-full md:w-auto">
                    <div className="text-center bg-slate-50 p-3 rounded-xl border border-slate-100 min-w-[100px]">
                      <Clock size={16} className="text-slate-400 mx-auto mb-1" />
                      <p className="text-xl font-black text-slate-800">{hora}</p>
                    </div>
                    
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getEstatusEstilo(cita.estado)}`}>
                          {cita.estado}
                        </span>
                        {cita.prioridad && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1">
                            <AlertTriangle size={10}/> Prioridad
                          </span>
                        )}
                      </div>
                      
                      <h3 className="text-xl font-bold text-slate-800">{cita.paciente}</h3>
                      <p className="text-sm text-slate-500 flex items-center gap-2 mt-1">
                        <span>{cita.edad} años</span> • <span>{cita.sexo}</span>
                      </p>
                      
                      {/* BOTÓN PARA COMPLETAR EXPEDIENTE */}
                      <button 
                        onClick={() => {
                          setPacienteSeleccionado(cita);
                          setShowExpedienteModal(true);
                        }}
                        className="mt-3 flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg w-max transition-colors"
                      >
                        <FileText size={12} /> Completar Expediente Base
                      </button>
                    </div>
                  </div>

                  <div className="w-full md:w-auto flex justify-end">
                    {isSalaEspera ? (
                      <button 
                        onClick={() => handleIniciarConsulta(cita.id_cita)}
                        className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2"
                      >
                        <Play size={18} /> Iniciar Consulta
                      </button>
                    ) : cita.estado === 'En curso' ? (
                      <button 
                        onClick={() => navigate(`/medico/consulta/${cita.id_cita}`)}
                        className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                      >
                        <ArrowRight size={18} /> Retomar Consulta
                      </button>
                    ) : (
                      <span className="text-sm font-bold text-slate-300 uppercase tracking-widest px-4 py-2 border border-slate-100 rounded-lg bg-slate-50">
                        Esperando arribo
                      </span>
                    )}
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== MODAL DE EDICIÓN DE PERFIL DEL MÉDICO ==================== */}
      {showPerfilModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 relative">
            <button 
              type="button"
              onClick={() => setShowPerfilModal(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-slate-100 p-2 rounded-full transition-colors"
            >
              <X size={20}/>
            </button>
            
            <h3 className="text-xl font-black text-slate-800 mb-6">Ajustes de Cuenta</h3>
            
            <form onSubmit={handleUpdatePerfil} className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                  Nombre Completo (Aparecerá en recetas)
                </label>
                <input 
                  required
                  type="text"
                  value={perfilForm.nombre_completo} 
                  onChange={e => setPerfilForm({...perfilForm, nombre_completo: e.target.value})} 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div className="pt-6 border-t border-slate-100">
                <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2 block">
                  Seguridad y Contraseña
                </label>
                <p className="text-[10px] text-slate-500 mb-4 leading-relaxed">
                  Si no deseas cambiar tu contraseña, deja estos campos vacíos.
                </p>
                
                <input 
                  type="password" 
                  placeholder="Contraseña Actual" 
                  value={perfilForm.password_actual}
                  onChange={e => setPerfilForm({...perfilForm, password_actual: e.target.value})} 
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 mb-3 transition-colors"
                />
                <input 
                  type="password" 
                  placeholder="Nueva Contraseña" 
                  value={perfilForm.password_nuevo}
                  onChange={e => setPerfilForm({...perfilForm, password_nuevo: e.target.value})} 
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div className="flex gap-3 mt-8">
                <button 
                  type="button" 
                  onClick={() => setShowPerfilModal(false)} 
                  className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl text-sm hover:bg-slate-200 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSavingPerfil}
                  className="flex-1 py-3 bg-emerald-600 text-white font-bold rounded-xl text-sm hover:bg-emerald-700 transition-colors disabled:bg-emerald-400"
                >
                  {isSavingPerfil ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL PARA COMPLETAR EXPEDIENTE PACIENTE ==================== */}
      {showExpedienteModal && pacienteSeleccionado && (
        <ModalCompletarExpediente 
          pacienteInfo={pacienteSeleccionado} 
          onClose={() => {
            setShowExpedienteModal(false);
            setPacienteSeleccionado(null);
          }}
          onSuccess={fetchAgenda} 
        />
      )}

      {/* MODAL DE BLOQUEO DE AGENDA */}
      {showBloqueoModal && (
        <ModalBloqueoAgenda 
          onClose={() => setShowBloqueoModal(false)} 
          onSuccess={() => {
            fetchAgenda(); // Recargamos la agenda para que desaparezcan las citas afectadas
          }} 
        />
      )}

    </div>
  );
};

export default DashboardMedico;