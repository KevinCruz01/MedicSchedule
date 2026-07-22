import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    Search, UserPlus, Calendar, X, LogOut, 
    Activity, Stethoscope, ChevronRight, FileText, CheckCircle2 
} from 'lucide-react'; 

const AgendarCita = () => {
    const navigate = useNavigate();
    
    const [user, setUser] = useState(null);
    const [medicos, setMedicos] = useState([]);
    const [pacientes, setPacientes] = useState([]);
    
    const [busqueda, setBusqueda] = useState('');
    const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
    const [medicoId, setMedicoId] = useState('');
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
    const [horariosDisponibles, setHorariosDisponibles] = useState([]);
    
    const [horaBdSeleccionada, setHoraBdSeleccionada] = useState(null);
    const [horaMostrarSeleccionada, setHoraMostrarSeleccionada] = useState(''); 
    const [cargandoSubmit, setCargandoSubmit] = useState(false);

    // Modales
    const [mostrarModalAlta, setMostrarModalAlta] = useState(false);
    const [mostrarModalConfirmacion, setMostrarModalConfirmacion] = useState(false); 
    
    // Campos
    const [nuevoPaciente, setNuevoPaciente] = useState({ nombre_completo: '', curp: '', telefono: '' });
    const [motivoCita, setMotivoCita] = useState(''); 

    const getConfig = useCallback(() => ({ 
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } 
    }), []);

    // 1. CARGAR DATOS
    useEffect(() => {
        const userData = JSON.parse(localStorage.getItem('user'));
        if (!userData) return navigate('/login');
        setUser(userData);

        const fetchMedicos = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/api/recepcion/medicos?id_sucursal=${userData.id_sucursal}`, getConfig());
                setMedicos(res.data);
            } catch (err) { console.error("Error médicos:", err); }
        };
        fetchMedicos();
    }, [navigate, getConfig]);

    useEffect(() => {
        if (busqueda.length < 3) return setPacientes([]);
        const buscar = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/api/recepcion/pacientes?q=${busqueda}`, getConfig());
                setPacientes(res.data);
            } catch (err) { console.error("Error búsqueda:", err); }
        };
        const delay = setTimeout(buscar, 300);
        return () => clearTimeout(delay);
    }, [busqueda, getConfig]);

    useEffect(() => {
        if (!medicoId || !fecha) return;
        const fetchHorarios = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/api/recepcion/disponibilidad?id_medico=${medicoId}&fecha=${fecha}`, getConfig());
                setHorariosDisponibles(res.data);
                setHoraBdSeleccionada(null); 
            } catch (err) { console.error("Error horarios:", err); }
        };
        fetchHorarios();
    }, [medicoId, fecha, getConfig]);

    // 2. GUARDAR FINAL
    const handleAgendarFinal = async (e) => {
        e.preventDefault();
        setCargandoSubmit(true);
        try {
            const fecha_hora_limpia = `${fecha}T${horaBdSeleccionada}`;

            await axios.post('http://localhost:3000/api/recepcion/citas', {
                id_paciente: pacienteSeleccionado.id_paciente,
                id_medico: medicoId,
                fecha_hora: fecha_hora_limpia,
                motivo: motivoCita 
            }, getConfig());

            navigate('/recepcion/monitor');
        } catch (error) {
            console.error("Error agendando:", error);
            alert("Error al confirmar la cita. Revisa la consola.");
            setCargandoSubmit(false);
        }
    };

    const handleAltaPaciente = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:3000/api/recepcion/pacientes', nuevoPaciente, getConfig());
            // AUTO SELECCIONAMOS AL PACIENTE RECIÉN CREADO
            setPacienteSeleccionado({
                id_paciente: res.data.id_paciente,
                nombre_completo: nuevoPaciente.nombre_completo,
                curp: nuevoPaciente.curp
            });
            setMostrarModalAlta(false);
            setNuevoPaciente({ nombre_completo: '', curp: '', telefono: '' });
        } catch (error) { alert("Error al registrar"); }
    };

    const getNombreMedico = () => {
        const med = medicos.find(m => m.id_medico == medicoId);
        return med ? med.usuarios?.nombre_completo : '';
    };

    // FUNCIÓN PARA ABRIR MODAL CON VALIDACIÓN
    const abrirModal = () => {
        if (!pacienteSeleccionado || !medicoId || !horaBdSeleccionada) {
            alert("Por favor asegúrate de seleccionar Paciente, Médico y Horario.");
            return;
        }
        setMostrarModalConfirmacion(true);
    };

    return (
        <div className="h-screen bg-[#F7F9F8] p-6 flex flex-col gap-6 overflow-hidden font-sans text-slate-900">
            
            {/* HEADER */}
            <header className="flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4">
                    <div className="bg-emerald-600 p-3 rounded-2xl shadow-lg shadow-emerald-100">
                        <Calendar className="text-white" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tight">Agendar Cita</h1>
                        <p className="text-emerald-600 font-bold text-[10px] uppercase tracking-widest">Gestión de Turnos</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-white p-2 rounded-3xl shadow-sm border border-slate-100">
                    <button onClick={() => navigate('/recepcion/monitor')} className="flex items-center gap-2 px-4 py-2 text-slate-500 hover:text-emerald-600 font-bold text-sm transition-all">
                        <Activity size={18} /><span>Kanban</span>
                    </button>
                    <div className="h-6 w-px bg-slate-200 mx-1"></div>
                    <button onClick={() => navigate('/recepcion/perfil')} className="flex items-center gap-3 px-4 py-1.5 hover:bg-emerald-50 rounded-2xl transition-all group border border-transparent hover:border-emerald-100">
                        <div className="text-right">
                            <p className="text-sm font-black text-slate-700 group-hover:text-emerald-700 transition-colors">{user?.nombre_completo || 'Cargando...'}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter text-right">Editar mi Perfil</p>
                        </div>
                        <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-black shadow-md">{user?.nombre_completo?.charAt(0)}</div>
                    </button>
                    <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><LogOut size={20} /></button>
                </div>
            </header>

            <main className="grid grid-cols-12 gap-6 flex-1 min-h-0">
                
                {/* PANEL IZQUIERDO: PACIENTE */}
                <section className="col-span-4 bg-white rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-50 p-6 flex flex-col min-h-0">
                    <div className="flex justify-between items-center mb-6 shrink-0">
                        <h2 className="text-xl font-black">Paciente</h2>
                        <button onClick={() => setMostrarModalAlta(true)} className="w-9 h-9 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-sm"><UserPlus size={18} /></button>
                    </div>

                    <div className="relative mb-4 shrink-0">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                        <input 
                            type="text" placeholder="Busca y HAZ CLIC en el paciente..."
                            className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl py-3.5 pl-12 pr-4 font-bold text-slate-700 transition-all outline-none"
                            value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                        {pacientes.length === 0 && busqueda.length > 2 && <p className="text-center text-xs font-bold text-slate-400 mt-4">Sin resultados.</p>}
                        {pacientes.map((p) => (
                            <div 
                                key={p.id_paciente} 
                                onClick={() => setPacienteSeleccionado(p)} // 👈 AQUÍ SE SELECCIONA EL PACIENTE
                                className={`p-4 rounded-2xl cursor-pointer transition-all flex items-center justify-between group ${pacienteSeleccionado?.id_paciente === p.id_paciente ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' : 'bg-slate-50 hover:bg-slate-100'}`}
                            >
                                <div>
                                    <p className="font-black leading-tight">{p.usuarios?.nombre_completo || p.nombre_completo}</p>
                                    <p className={`text-[10px] font-bold mt-1 ${pacienteSeleccionado?.id_paciente === p.id_paciente ? 'text-emerald-100' : 'text-slate-400'}`}>CURP: {p.curp}</p>
                                </div>
                                <ChevronRight size={16} className={pacienteSeleccionado?.id_paciente === p.id_paciente ? 'text-white' : 'text-slate-300'} />
                            </div>
                        ))}
                    </div>
                </section>

                {/* PANEL DERECHO: MÉDICO Y HORARIO */}
                <section className="col-span-8 bg-white rounded-[32px] shadow-xl shadow-slate-200/50 border border-slate-50 p-6 flex flex-col min-h-0">
                    
                    <div className="flex gap-4 mb-6 shrink-0">
                        <div className="flex-1 bg-slate-900 rounded-3xl p-5 flex items-center gap-4 text-white">
                            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center"><Stethoscope size={24} /></div>
                            <div className="flex-1">
                                <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest mb-1">Médico Especialista</p>
                                <select 
                                    className="w-full bg-transparent text-lg font-black outline-none cursor-pointer appearance-none text-white"
                                    value={medicoId} onChange={(e) => setMedicoId(e.target.value)}
                                >
                                    <option value="" className="text-slate-900">Seleccionar Médico...</option>
                                    {medicos.map(m => (
                                        <option key={m.id_medico} value={m.id_medico} className="text-slate-900">{m.usuarios?.nombre_completo}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="bg-emerald-50 rounded-3xl p-5 flex flex-col justify-center border border-emerald-100 min-w-[200px]">
                            <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest mb-1">Fecha de Cita</p>
                            <input 
                                type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
                                className="bg-transparent font-black text-emerald-800 outline-none cursor-pointer text-lg" 
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        {!medicoId ? (
                            <div className="h-full flex items-center justify-center text-slate-400 font-bold text-sm">Seleccione un médico para ver horarios.</div>
                        ) : horariosDisponibles.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-red-400 font-bold text-sm">El médico no trabaja en este día.</div>
                        ) : (
                            <div className="grid grid-cols-4 gap-3">
                                {horariosDisponibles.map(slot => (
                                    <button 
                                        type="button"
                                        key={slot.hora_bd} 
                                        onClick={() => {
                                            setHoraBdSeleccionada(slot.hora_bd);
                                            setHoraMostrarSeleccionada(slot.hora_mostrar);
                                        }}
                                        disabled={slot.estado === 'ocupado'}
                                        className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 
                                            ${slot.estado === 'ocupado' ? 'bg-slate-100 border-transparent text-slate-400 cursor-not-allowed opacity-60' : 
                                            horaBdSeleccionada === slot.hora_bd ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-slate-50 border-slate-50 hover:border-emerald-300 hover:bg-white text-slate-800'}`}
                                    >
                                        <span className="text-lg font-black">{slot.hora_mostrar}</span>
                                        <span className={`text-[10px] font-bold uppercase tracking-widest ${slot.estado === 'ocupado' ? 'text-slate-400' : horaBdSeleccionada === slot.hora_bd ? 'text-emerald-100' : 'text-emerald-500'}`}>
                                            {slot.estado === 'ocupado' ? 'Ocupado' : 'Disponible'}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-center shrink-0">
                        <div className="text-slate-400 font-bold text-xs uppercase flex gap-4">
                            <span className="flex items-center gap-2"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Libre</span>
                            <span className="flex items-center gap-2"><div className="w-2 h-2 bg-slate-200 rounded-full"></div> Ocupado</span>
                        </div>
                        
                        {/* 🚀 BOTÓN CON INDICADOR VISUAL DE ERROR DE BLOQUEO */}
                        <div className="flex flex-col items-end gap-1">
                            {(!pacienteSeleccionado || !medicoId || !horaBdSeleccionada) && (
                                <span className="text-[10px] font-black text-red-500 uppercase tracking-widest animate-pulse">
                                    Falta: {!pacienteSeleccionado && "Paciente "} {!medicoId && "Médico "} {!horaBdSeleccionada && "Horario"}
                                </span>
                            )}
                            <button 
                                type="button"
                                onClick={abrirModal}
                                disabled={!pacienteSeleccionado || !medicoId || !horaBdSeleccionada}
                                className="bg-emerald-600 disabled:bg-slate-100 disabled:text-slate-300 text-white px-10 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-700 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
                            >
                                Continuar <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            {/* MODAL: DETALLES Y MOTIVO DE LA CITA */}
            {mostrarModalConfirmacion && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-6">
                    <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="p-10">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900">Detalles de la Cita</h2>
                                    <p className="text-slate-500 font-medium mt-1">Verifica la información y añade el motivo de la consulta.</p>
                                </div>
                                <button type="button" onClick={() => setMostrarModalConfirmacion(false)} className="bg-slate-100 p-2 rounded-full text-slate-400 hover:text-red-500 transition-colors"><X size={24} /></button>
                            </div>
                            
                            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 mb-8 grid grid-cols-2 gap-6">
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Paciente</p>
                                    <p className="font-black text-slate-800">{pacienteSeleccionado?.usuarios?.nombre_completo || pacienteSeleccionado?.nombre_completo}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Especialista</p>
                                    <p className="font-black text-emerald-700">{getNombreMedico()}</p>
                                </div>
                                <div className="col-span-2 bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-4">
                                    <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl"><Calendar size={20} /></div>
                                    <div>
                                        <p className="text-sm font-black text-slate-800">{fecha}</p>
                                        <p className="text-xs font-bold text-slate-500">A las {horaMostrarSeleccionada}</p>
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={handleAgendarFinal}>
                                <div>
                                    <label className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[2px] mb-3">
                                        <FileText size={14} /> Motivo de la Consulta
                                    </label>
                                    <textarea 
                                        required
                                        rows="3"
                                        placeholder="Ej. Dolor de panza, revisión de rutina, resultados de laboratorio..."
                                        value={motivoCita} 
                                        onChange={e => setMotivoCita(e.target.value)} 
                                        className="w-full text-lg font-bold text-slate-800 border-2 border-slate-100 rounded-2xl focus:border-emerald-500 outline-none p-4 bg-transparent resize-none transition-colors" 
                                    />
                                </div>
                                
                                <div className="flex justify-end pt-8 gap-4">
                                    <button type="button" onClick={() => setMostrarModalConfirmacion(false)} className="px-8 py-4 rounded-2xl font-black text-slate-400 hover:bg-slate-50 uppercase text-xs tracking-widest transition-colors">Regresar</button>
                                    <button type="submit" disabled={cargandoSubmit} className="bg-emerald-600 disabled:bg-slate-300 text-white px-10 py-4 rounded-2xl font-black shadow-lg shadow-emerald-200 hover:bg-emerald-700 uppercase text-xs tracking-widest transition-all flex items-center gap-2">
                                        {cargandoSubmit ? 'Guardando...' : <><CheckCircle2 size={18} /> Confirmar Cita</>}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL ALTA RÁPIDA */}
            {mostrarModalAlta && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-6">
                    <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="p-10">
                            <div className="flex justify-between items-start mb-10">
                                <div><h2 className="text-3xl font-black text-slate-900">Nuevo Paciente</h2></div>
                                <button type="button" onClick={() => setMostrarModalAlta(false)} className="bg-slate-100 p-2 rounded-full text-slate-400 hover:text-red-500 transition-colors"><X size={24} /></button>
                            </div>
                            <form onSubmit={handleAltaPaciente} className="space-y-8">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[2px] mb-2">Nombre Completo</label>
                                    <input required type="text" value={nuevoPaciente.nombre_completo} onChange={e => setNuevoPaciente({...nuevoPaciente, nombre_completo: e.target.value})} className="w-full text-xl font-bold text-slate-800 border-b-2 border-slate-100 focus:border-emerald-600 outline-none py-3 bg-transparent" />
                                </div>
                                <div className="grid grid-cols-2 gap-8">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[2px] mb-2">CURP</label>
                                        <input required type="text" maxLength={18} value={nuevoPaciente.curp} onChange={e => setNuevoPaciente({...nuevoPaciente, curp: e.target.value.toUpperCase()})} className="w-full text-xl font-bold text-slate-800 border-b-2 border-slate-100 focus:border-emerald-600 outline-none py-3 bg-transparent uppercase" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[2px] mb-2">Teléfono</label>
                                        <input required type="tel" maxLength={10} value={nuevoPaciente.telefono} onChange={e => setNuevoPaciente({...nuevoPaciente, telefono: e.target.value})} className="w-full text-xl font-bold text-slate-800 border-b-2 border-slate-100 focus:border-emerald-600 outline-none py-3 bg-transparent" />
                                    </div>
                                </div>
                                <div className="flex justify-end pt-10 gap-4">
                                    <button type="button" onClick={() => setMostrarModalAlta(false)} className="px-8 py-4 rounded-2xl font-black text-slate-400 hover:bg-slate-50 uppercase text-xs tracking-widest transition-colors">Cancelar</button>
                                    <button type="submit" className="bg-emerald-600 text-white px-10 py-4 rounded-2xl font-black shadow-lg shadow-emerald-200 hover:bg-emerald-700 uppercase text-xs tracking-widest transition-all">Guardar y Seleccionar</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AgendarCita;