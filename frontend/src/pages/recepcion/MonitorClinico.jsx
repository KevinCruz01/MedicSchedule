import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Clock, Flame, AlertTriangle, MessageSquare, CheckCircle2, User, ArrowRight } from 'lucide-react';

const MonitorClinico = () => {
    // Empezamos con un arreglo vacío, esperando a Supabase
    const [pacientes, setPacientes] = useState([]);
    const [datosSesion, setDatosSesion] = useState({ nombre: 'Cargando...' });

    // Configuración de Axios para incluir el Token de seguridad
    const getConfig = () => {
        const token = localStorage.getItem('token');
        return { headers: { Authorization: `Bearer ${token}` } };
    };

    // 1. CARGAR DATOS REALES (GET)
    const cargarCitasDelDia = useCallback(async () => {
        try {
            const respuesta = await axios.get('http://localhost:3000/api/recepcion/monitor/citas', getConfig());
            setPacientes(respuesta.data);
        } catch (error) {
            console.error("Error al cargar las citas:", error);
            // Si el token expira, la consola te avisará aquí
        }
    }, []);

    useEffect(() => {
        const user = localStorage.getItem('user');
        if (user) {
            setDatosSesion(JSON.parse(user));
        }
        cargarCitasDelDia();
        
        // Opcional: Podrías hacer un setInterval aquí para que se actualice solo cada minuto
        // const intervalo = setInterval(cargarCitasDelDia, 60000);
        // return () => clearInterval(intervalo);
    }, [cargarCitasDelDia]);

    // 2. MOVER PACIENTE DE COLUMNA (PUT)
    const moverPaciente = async (id, nuevoEstado) => {
        // Actualización optimista: lo movemos en pantalla al instante
        setPacientes(prev => prev.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p));

        try {
            await axios.put(`http://localhost:3000/api/recepcion/monitor/citas/${id}`, { estado: nuevoEstado }, getConfig());
        } catch (error) {
            console.error("Error al mover paciente:", error);
            alert("Hubo un error de conexión. Se revertirá el cambio.");
            cargarCitasDelDia(); // Revertimos si falla el backend
        }
    };

    // 3. ACTIVAR TRIAGE/EMERGENCIA (PUT)
    const activarTriage = async (id) => {
        const paciente = pacientes.find(p => p.id === id);
        const nuevoTriage = !paciente.triage;

        // Actualización optimista
        setPacientes(prev => prev.map(p => p.id === id ? { ...p, triage: nuevoTriage } : p));

        try {
            await axios.put(`http://localhost:3000/api/recepcion/monitor/citas/${id}`, { triage_urgencia: nuevoTriage }, getConfig());
        } catch (error) {
            console.error("Error al activar triage:", error);
            cargarCitasDelDia(); // Revertimos
        }
    };

    // 4. NOTIFICACIÓN MASIVA DE RETRASO (POST)
    const notificarRetraso = async () => {
        if (!window.confirm("¿Estás seguro de enviar un WhatsApp a todos los pacientes en espera avisando del retraso?")) return;

        try {
            const respuesta = await axios.post('http://localhost:3000/api/recepcion/monitor/retraso', { minutos_retraso: 30 }, getConfig());
            alert(respuesta.data.mensaje);
        } catch (error) {
            console.error("Error al notificar retraso:", error);
            alert("No se pudieron enviar los mensajes.");
        }
    };

    // Componente de Tarjeta de Paciente
    const TarjetaPaciente = ({ paciente }) => {
        const esUrgencia = paciente.triage;

        return (
            <div className={`p-4 rounded-2xl border-2 transition-all shadow-sm animate-in fade-in zoom-in duration-300 ${esUrgencia ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200 hover:border-emerald-400'}`}>
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-full ${esUrgencia ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {esUrgencia ? <Flame size={16} /> : <User size={16} />}
                        </div>
                        <div>
                            <p className={`font-bold ${esUrgencia ? 'text-red-900' : 'text-slate-800'}`}>{paciente.nombre}</p>
                            <p className={`text-xs font-bold ${esUrgencia ? 'text-red-500' : 'text-slate-500'}`}><Clock size={12} className="inline mr-1"/> {paciente.hora}</p>
                        </div>
                    </div>
                    {paciente.estado === 'espera' && (
                        <button 
                            onClick={() => activarTriage(paciente.id)}
                            title="Marcar como Emergencia (Triage)"
                            className={`p-2 rounded-xl transition-all ${esUrgencia ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500'}`}
                        >
                            <AlertTriangle size={18} />
                        </button>
                    )}
                </div>

                {/* Botones de Acción */}
                <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100/50">
                    {paciente.estado === 'programada' && (
                        <button onClick={() => moverPaciente(paciente.id, 'espera')} className="w-full py-2 bg-emerald-50 text-emerald-700 font-bold text-xs rounded-xl hover:bg-emerald-600 hover:text-white transition-colors flex justify-center items-center gap-1">
                            Llegó a Clínica <ArrowRight size={14} />
                        </button>
                    )}
                    {paciente.estado === 'espera' && (
                        <button onClick={() => moverPaciente(paciente.id, 'consulta')} className="w-full py-2 bg-blue-50 text-blue-700 font-bold text-xs rounded-xl hover:bg-blue-600 hover:text-white transition-colors flex justify-center items-center gap-1">
                            Pasar a Consulta <ArrowRight size={14} />
                        </button>
                    )}
                    {paciente.estado === 'consulta' && (
                        <button onClick={() => moverPaciente(paciente.id, 'finalizada')} className="w-full py-2 bg-slate-100 text-slate-600 font-bold text-xs rounded-xl hover:bg-slate-800 hover:text-white transition-colors flex justify-center items-center gap-1">
                            <CheckCircle2 size={14} /> Finalizar Cita
                        </button>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="h-screen bg-[#F8FAFC] p-8 flex flex-col gap-6 overflow-hidden">
            
            {/* HEADER */}
            <div className="flex justify-between items-end bg-white p-6 rounded-[32px] shadow-sm border border-slate-200">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Monitor Clínico</h1>
                    <p className="text-slate-500 font-medium">Control de flujo, triage y sala de espera.</p>
                </div>
                
                <div className="flex gap-4 items-center">
                    <button 
                        onClick={notificarRetraso}
                        className="flex items-center gap-2 bg-orange-100 text-orange-700 px-5 py-3 rounded-2xl font-bold hover:bg-orange-500 hover:text-white transition-all shadow-sm"
                    >
                        <MessageSquare size={18} />
                        Notificar Retraso (30 min)
                    </button>
                    
                    <div className="h-10 w-px bg-slate-200 mx-2"></div>
                    <div className="text-right">
                        <p className="text-sm font-bold text-slate-800">{datosSesion.nombre_completo || 'Recepcionista'}</p>
                        <p className="text-xs text-emerald-600 font-bold flex items-center gap-1 justify-end"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Turno Activo</p>
                    </div>
                </div>
            </div>

            {/* TABLERO KANBAN */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 min-h-0">
                
                {/* Columna 1: Por llegar */}
                <div className="bg-slate-50 rounded-[32px] border border-slate-200 p-6 flex flex-col overflow-hidden">
                    <div className="flex justify-between items-center mb-6 px-2">
                        <h2 className="font-black text-slate-700 uppercase tracking-wider text-sm">📅 Citas del Día</h2>
                        <span className="bg-slate-200 text-slate-600 text-xs font-bold px-3 py-1 rounded-full">
                            {pacientes.filter(p => p.estado === 'programada').length}
                        </span>
                    </div>
                    <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar pb-20">
                        {pacientes.filter(p => p.estado === 'programada').map(p => <TarjetaPaciente key={p.id} paciente={p} />)}
                        {pacientes.filter(p => p.estado === 'programada').length === 0 && (
                            <p className="text-center text-slate-400 text-sm font-bold mt-10">No hay citas por llegar.</p>
                        )}
                    </div>
                </div>

                {/* Columna 2: Sala de Espera */}
                <div className="bg-emerald-50/50 rounded-[32px] border border-emerald-100 p-6 flex flex-col overflow-hidden relative shadow-inner">
                    <div className="flex justify-between items-center mb-6 px-2">
                        <h2 className="font-black text-emerald-800 uppercase tracking-wider text-sm">🛋️ Sala de Espera</h2>
                        <span className="bg-emerald-200 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                            {pacientes.filter(p => p.estado === 'espera').length}
                        </span>
                    </div>
                    <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar pb-20">
                        {pacientes
                            .filter(p => p.estado === 'espera')
                            .sort((a, b) => (a.triage === b.triage ? 0 : a.triage ? -1 : 1))
                            .map(p => <TarjetaPaciente key={p.id} paciente={p} />)
                        }
                    </div>
                </div>

                {/* Columna 3: En Consulta */}
                <div className="bg-blue-50/50 rounded-[32px] border border-blue-100 p-6 flex flex-col overflow-hidden shadow-inner">
                    <div className="flex justify-between items-center mb-6 px-2">
                        <h2 className="font-black text-blue-800 uppercase tracking-wider text-sm">🩺 En Consulta</h2>
                        <span className="bg-blue-200 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
                            {pacientes.filter(p => p.estado === 'consulta').length}
                        </span>
                    </div>
                    <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar pb-20">
                        {pacientes.filter(p => p.estado === 'consulta').map(p => <TarjetaPaciente key={p.id} paciente={p} />)}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default MonitorClinico;