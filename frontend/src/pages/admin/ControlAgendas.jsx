import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  Building2, Users, Inbox, ArrowLeft, CheckCircle2, 
  XCircle, Clock, CalendarClock, UserCheck, AlertCircle, Edit3, Power
} from 'lucide-react';

const DIAS_SEMANA = [
  { id: 1, label: 'Lunes' }, { id: 2, label: 'Martes' }, { id: 3, label: 'Miércoles' }, 
  { id: 4, label: 'Jueves' }, { id: 5, label: 'Viernes' }, { id: 6, label: 'Sábado' }, { id: 0, label: 'Domingo' }
];

const ControlAgendas = () => {
  const [activeTab, setActiveTab] = useState('sucursal'); 
  const [personal, setPersonal] = useState([]);
  const [permisos, setPermisos] = useState([]);
  const [horariosSucursalBD, setHorariosSucursalBD] = useState([]);
  const [horarioEmpleadoBD, setHorarioEmpleadoBD] = useState([]); // <--- Horario del empleado seleccionado
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  const [diasSucursal, setDiasSucursal] = useState([]);
  const [horaInicioSucursal, setHoraInicioSucursal] = useState('08:00');
  const [horaFinSucursal, setHoraFinSucursal] = useState('20:00');

  const [diasPersonal, setDiasPersonal] = useState([]);
  const [horaInicioPersonal, setHoraInicioPersonal] = useState('09:00');
  const [horaFinPersonal, setHoraFinPersonal] = useState('14:00');

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchData();
    fetchHorariosSucursal();
  }, []);

  // Efecto que reacciona al seleccionar un empleado
  useEffect(() => {
    if (usuarioSeleccionado) fetchHorarioEmpleado(usuarioSeleccionado);
    else setHorarioEmpleadoBD([]);
  }, [usuarioSeleccionado]);

  const fetchData = async () => {
    try {
      const [resPersonal, resPermisos] = await Promise.all([
        axios.get('http://localhost:3000/api/admin/horarios/personal', { headers }),
        axios.get('http://localhost:3000/api/admin/horarios/permisos', { headers })
      ]);
      setPersonal(resPersonal.data);
      setPermisos(resPermisos.data);
    } catch (error) { console.error('Error cargando datos base'); }
  };

  const fetchHorariosSucursal = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/admin/horarios/sucursal', { headers });
      setHorariosSucursalBD(res.data);
    } catch (error) { console.error('Error cargando horarios sucursal'); }
  };

  const fetchHorarioEmpleado = async (empleado) => {
    try {
      const idObj = empleado.rol === 'Medico' ? (Array.isArray(empleado.medicos) ? empleado.medicos[0].id_medico : empleado.medicos?.id_medico) : empleado.id_usuario;
      const res = await axios.get(`http://localhost:3000/api/admin/horarios/personal/${idObj}/${empleado.rol}`, { headers });
      setHorarioEmpleadoBD(res.data);
    } catch (error) { console.error('Error cargando horario del empleado'); }
  };

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 4000);
  };

  const toggleDiaSucursal = (diaId) => {
    let nuevaSeleccion;
    if (diasSucursal.includes(diaId)) nuevaSeleccion = diasSucursal.filter(d => d !== diaId);
    else nuevaSeleccion = [...diasSucursal, diaId];
    setDiasSucursal(nuevaSeleccion);

    if (nuevaSeleccion.length === 1) {
      const horarioExistente = horariosSucursalBD.find(h => h.dia_semana === nuevaSeleccion[0]);
      if (horarioExistente) {
        setHoraInicioSucursal(horarioExistente.hora_inicio.substring(0, 5));
        setHoraFinSucursal(horarioExistente.hora_fin.substring(0, 5));
      }
    }
  };

  const toggleDiaPersonal = (diaId) => {
    if (diasPersonal.includes(diaId)) setDiasPersonal(diasPersonal.filter(d => d !== diaId));
    else setDiasPersonal([...diasPersonal, diaId]);
  };

  const guardarHorarioSucursal = async () => {
    if (diasSucursal.length === 0) return showAlert('error', 'Selecciona al menos un día.');
    try {
      await axios.post('http://localhost:3000/api/admin/horarios/sucursal/bulk', {
        dias: diasSucursal, hora_inicio: horaInicioSucursal, hora_fin: horaFinSucursal, activo: true
      }, { headers });
      showAlert('success', 'Horario de sucursal actualizado.');
      setDiasSucursal([]); 
      fetchHorariosSucursal(); 
    } catch (error) { showAlert('error', 'Error al guardar.'); }
  };

  const guardarHorarioPersonal = async () => {
    if (!usuarioSeleccionado) return showAlert('error', 'Selecciona un empleado.');
    if (diasPersonal.length === 0) return showAlert('error', 'Selecciona al menos un día.');

    const id_objetivo = usuarioSeleccionado.rol === 'Medico' ? (Array.isArray(usuarioSeleccionado.medicos) ? usuarioSeleccionado.medicos[0].id_medico : usuarioSeleccionado.medicos?.id_medico) : usuarioSeleccionado.id_usuario;

    try {
      await axios.post('http://localhost:3000/api/admin/horarios/personal/bulk', {
        id_objetivo, rol_objetivo: usuarioSeleccionado.rol, dias: diasPersonal, 
        hora_inicio: horaInicioPersonal, hora_fin: horaFinPersonal, activo: true
      }, { headers });
      showAlert('success', `Turno asignado a ${usuarioSeleccionado.nombre_completo}`);
      setDiasPersonal([]);
      fetchHorarioEmpleado(usuarioSeleccionado); // Refrescar su tabla
    } catch (error) { showAlert('error', 'Error al asignar el turno.'); }
  };

  // Función mágica que reutiliza el endpoint de BULK para desactivar un día
  const toggleEstadoHorarioEmpleado = async (dia_semana, hora_inicio, hora_fin, estadoActual) => {
    const id_objetivo = usuarioSeleccionado.rol === 'Medico' ? (Array.isArray(usuarioSeleccionado.medicos) ? usuarioSeleccionado.medicos[0].id_medico : usuarioSeleccionado.medicos?.id_medico) : usuarioSeleccionado.id_usuario;
    try {
      await axios.post('http://localhost:3000/api/admin/horarios/personal/bulk', {
        id_objetivo, rol_objetivo: usuarioSeleccionado.rol, dias: [dia_semana], 
        hora_inicio, hora_fin, activo: !estadoActual
      }, { headers });
      showAlert('success', `Turno ${!estadoActual ? 'reactivado' : 'suspendido'}.`);
      fetchHorarioEmpleado(usuarioSeleccionado); 
    } catch (error) { showAlert('error', 'Error al modificar el estado.'); }
  };

  // =======================================================
  // LA FUNCIÓN DE RESPUESTA (Frontend - React)
  // =======================================================

  const handleResponderPermiso = async (idBloqueo, respuesta) => {
    // 🎯 1. OPTIMISTIC UI: Guardamos un respaldo y borramos la tarjeta AL INSTANTE
    const respaldoPermisos = [...permisos];
    setPermisos(prevPermisos => prevPermisos.filter(p => p.id_bloqueo !== idBloqueo));

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const urlBase = `http://localhost:3000/api/admin/agendas/bloqueos/${idBloqueo}`;

      // 2. El servidor procesa todo en segundo plano sin congelar la pantalla
      if (respuesta === 'Aprobado') {
        axios.put(`${urlBase}/aprobar`, {}, { headers }); // Le quitamos el await
      } else {
        axios.put(`${urlBase}/rechazar`, {}, { headers }); // Le quitamos el await
      }

    } catch (error) {
      // 3. Si el servidor falla, le regresamos la tarjeta a la pantalla como si nada
      setPermisos(respaldoPermisos);
      alert("Ocurrió un error al contactar al servidor.");
    }
  };
  
  return (
    <div className="p-8 h-screen overflow-hidden bg-slate-50 flex flex-col font-sans relative">
      
      {alert.show && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-bold text-white transition-all ${alert.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
          {alert.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {alert.message}
        </div>
      )}

      <div className="mb-6 flex justify-between items-end">
        <div>
          <Link to="/dashboard" className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-emerald-500 mb-4 transition-colors">
            <ArrowLeft size={16} className="mr-1.5" /> Volver al Dashboard
          </Link>
          <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
            <CalendarClock className="text-emerald-500" size={32} /> Gestión de Horarios y RRHH
          </h2>
          <p className="text-slate-500 font-medium mt-1">Controla los turnos de la sucursal y aprueba permisos.</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b border-slate-200">
        <button onClick={() => setActiveTab('sucursal')} className={`pb-3 px-2 font-bold text-sm flex items-center gap-2 transition-colors ${activeTab === 'sucursal' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <Building2 size={18} /> 1. Horario Sucursal
        </button>
        <button onClick={() => setActiveTab('turnos')} className={`pb-3 px-2 font-bold text-sm flex items-center gap-2 transition-colors ${activeTab === 'turnos' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <UserCheck size={18} /> 2. Turnos del Personal
        </button>
        <button onClick={() => setActiveTab('permisos')} className={`pb-3 px-2 font-bold text-sm flex items-center gap-2 transition-colors relative ${activeTab === 'permisos' ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}>
          <Inbox size={18} /> 3. Bandeja de Permisos
          {permisos.length > 0 && (
            <span className="absolute top-0 right-0 -mt-1 -mr-3 bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full animate-pulse">
              {permisos.length}
            </span>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        
        {/* ================= PESTAÑA 1: SUCURSAL ================= */}
        {activeTab === 'sucursal' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full animate-fade-in-up overflow-y-auto pb-8">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
                <Edit3 className="text-emerald-500" size={20}/> Configurar Horario
              </h3>
              <p className="text-slate-500 mb-8 text-sm">Selecciona los días para aplicar un horario masivo o individual.</p>
              
              <div className="space-y-6">
                <div className="flex flex-wrap gap-2">
                  {DIAS_SEMANA.map(dia => {
                    const estaEnBD = horariosSucursalBD.some(h => h.dia_semana === dia.id && h.activo);
                    return (
                      <button 
                        key={dia.id} 
                        onClick={() => toggleDiaSucursal(dia.id)} 
                        className={`w-12 h-12 rounded-full font-extrabold text-sm transition-all border-2 ${
                          diasSucursal.includes(dia.id) 
                            ? 'bg-emerald-600 text-white border-emerald-600 scale-110 shadow-lg shadow-emerald-100' 
                            : estaEnBD 
                              ? 'bg-white text-emerald-600 border-emerald-200 hover:border-emerald-300' 
                              : 'bg-slate-50 text-slate-300 border-transparent hover:bg-slate-100'
                        }`}
                      >
                        {dia.label.charAt(0)}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Hora Apertura</label>
                    <input type="time" value={horaInicioSucursal} onChange={e => setHoraInicioSucursal(e.target.value)} className="w-full p-3 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200" />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Hora Cierre</label>
                    <input type="time" value={horaFinSucursal} onChange={e => setHoraFinSucursal(e.target.value)} className="w-full p-3 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200" />
                  </div>
                </div>

                <button onClick={guardarHorarioSucursal} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-emerald-100 transition-colors mt-4">
                  Actualizar Días Seleccionados
                </button>
              </div>
            </div>

            <div className="bg-emerald-500 text-white p-8 rounded-3xl shadow-xl">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Clock size={20}/> Horario Actual de la Clínica
              </h3>
              <div className="space-y-3">
                {DIAS_SEMANA.map(dia => {
                  const horario = horariosSucursalBD.find(h => h.dia_semana === dia.id);
                  return (
                    <div key={dia.id} className="flex justify-between items-center py-2 border-b border-emerald-800 last:border-0">
                      <span className={`font-bold ${horario?.activo ? 'text-white' : 'text-emerald-400'}`}>{dia.label}</span>
                      <span className="font-mono text-sm">
                        {horario?.activo ? `${horario.hora_inicio.substring(0,5)} - ${horario.hora_fin.substring(0,5)}` : 'Cerrado'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= PESTAÑA 2: TURNOS ================= */}
        {activeTab === 'turnos' && (
          <div className="flex flex-col md:flex-row gap-6 h-full animate-fade-in-up pb-8">
            <div className="w-full md:w-1/3 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-y-auto p-4">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-4 px-2">Plantilla de Personal</h4>
              <ul className="space-y-2">
                {personal.map(p => (
                  <li key={p.id_usuario}>
                    <button onClick={() => setUsuarioSeleccionado(p)} className={`w-full text-left p-4 rounded-2xl transition-all flex items-center gap-3 border ${usuarioSeleccionado?.id_usuario === p.id_usuario ? 'bg-emerald-50 border-emerald-200 shadow-sm' : 'bg-transparent border-transparent hover:bg-slate-50'}`}>
                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                        {p.nombre_completo.charAt(0)}
                      </div>
                      <div>
                        <p className={`font-bold text-sm ${usuarioSeleccionado?.id_usuario === p.id_usuario ? 'text-emerald-800' : 'text-slate-700'}`}>{p.nombre_completo}</p>
                        <p className="text-[10px] uppercase font-black text-slate-400">{p.rol}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="w-full md:w-2/3 bg-white border border-slate-200 rounded-3xl shadow-sm p-8 flex flex-col overflow-y-auto">
              {usuarioSeleccionado ? (
                <div className="animate-fade-in">
                  <h3 className="text-2xl font-black text-slate-800 mb-1">Turnos de {usuarioSeleccionado.nombre_completo}</h3>
                  <p className="text-slate-500 mb-6 text-sm">Asigna o desactiva bloques de tiempo para este empleado.</p>
                  
                  {/* FORMULARIO DE ASIGNACIÓN */}
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
                    <div className="space-y-5">
                      <div>
                        <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-3">Asignar Días de Trabajo</label>
                        <div className="flex flex-wrap gap-2">
                          {DIAS_SEMANA.map(dia => (
                            <button key={dia.id} onClick={() => toggleDiaPersonal(dia.id)} className={`w-11 h-11 rounded-full font-extrabold text-sm transition-all border-2 ${diasPersonal.includes(dia.id) ? 'bg-emerald-600 text-white border-emerald-600 shadow-md transform scale-105' : 'bg-white text-slate-400 border-slate-200 hover:border-emerald-300 hover:text-emerald-600'}`}>
                              {dia.label.charAt(0)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Entrada</label>
                          <input type="time" value={horaInicioPersonal} onChange={e => setHoraInicioPersonal(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200" />
                        </div>
                        <div>
                          <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">Salida</label>
                          <input type="time" value={horaFinPersonal} onChange={e => setHoraFinPersonal(e.target.value)} className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200" />
                        </div>
                      </div>

                      <button onClick={guardarHorarioPersonal} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl shadow-sm transition-colors mt-2">
                        Aplicar Horario
                      </button>
                    </div>
                  </div>

                  {/* TABLA DE RESUMEN DEL EMPLEADO */}
                  <h4 className="font-black text-slate-800 mb-3 flex items-center gap-2"><Clock size={18} className="text-emerald-500"/> Horario Asignado</h4>
                  {horarioEmpleadoBD.length === 0 ? (
                    <p className="text-sm text-slate-400 italic">Este empleado aún no tiene turnos asignados.</p>
                  ) : (
                    <div className="space-y-2">
                      {DIAS_SEMANA.map(dia => {
                        // Puede tener más de un turno el mismo día (ej. quebrado)
                        const turnosDia = horarioEmpleadoBD.filter(h => h.dia_semana === dia.id);
                        if(turnosDia.length === 0) return null;
                        
                        return turnosDia.map((turno, index) => (
                          <div key={`${dia.id}-${index}`} className={`flex justify-between items-center p-3 rounded-xl border transition-all ${turno.activo ? 'bg-white border-slate-200' : 'bg-slate-50 border-dashed border-slate-200 opacity-60'}`}>
                            <div>
                              <span className={`font-bold inline-block w-24 ${turno.activo ? 'text-slate-700' : 'text-slate-400 line-through'}`}>{dia.label}</span>
                              <span className={`font-mono text-sm ${turno.activo ? 'text-emerald-600' : 'text-slate-400'}`}>
                                {turno.hora_inicio.substring(0,5)} - {turno.hora_fin.substring(0,5)}
                              </span>
                            </div>
                            <button 
                              onClick={() => toggleEstadoHorarioEmpleado(dia.id, turno.hora_inicio, turno.hora_fin, turno.activo)}
                              className={`p-2 rounded-lg transition-colors tooltip ${turno.activo ? 'bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white'}`}
                              title={turno.activo ? 'Suspender Turno' : 'Reactivar Turno'}
                            >
                              <Power size={16} strokeWidth={2.5}/>
                            </button>
                          </div>
                        ));
                      })}
                    </div>
                  )}

                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                  <Users size={64} className="mb-4 text-slate-200" />
                  <p className="text-xl font-bold text-slate-400">Selecciona un empleado</p>
                  <p className="text-sm text-slate-400">Podrás configurar y ver sus horas asignadas.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= PESTAÑA 3: BANDEJA DE PERMISOS ================= */}
    {activeTab === 'permisos' && (
      <div className="animate-fade-in-up h-full overflow-y-auto pb-8">
        {permisos.length === 0 ? (
          <div className="bg-white border border-slate-200 border-dashed rounded-3xl h-64 flex flex-col items-center justify-center text-slate-400">
            <CheckCircle2 size={48} className="mb-4 text-emerald-200" />
            <p className="text-lg font-bold text-slate-600">Todo al día</p>
            <p className="text-sm">No hay solicitudes de permisos pendientes de revisión.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {permisos.map(p => (
              <div key={p.id_bloqueo} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">{p.tipo}</span>
                    <h4 className="text-lg font-bold text-slate-800 mt-2">{p.medico}</h4>
                    <p className="text-sm text-slate-500">{p.titulo}</p>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6 text-sm font-medium text-slate-600">
                  <p><strong>Desde:</strong> {new Date(p.inicio).toLocaleString()}</p>
                  <p><strong>Hasta:</strong> {new Date(p.fin).toLocaleString()}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => handleResponderPermiso(p.id_bloqueo, 'Aprobado')} className="flex-1 bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white py-3 rounded-xl font-bold text-sm flex justify-center items-center gap-2 transition-colors">
                    <CheckCircle2 size={18} /> Aprobar
                  </button>
                  <button onClick={() => handleResponderPermiso(p.id_bloqueo, 'Rechazado')} className="flex-1 bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white py-3 rounded-xl font-bold text-sm flex justify-center items-center gap-2 transition-colors">
                    <XCircle size={18} /> Rechazar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )}

      </div>
    </div>
  );
};

export default ControlAgendas;