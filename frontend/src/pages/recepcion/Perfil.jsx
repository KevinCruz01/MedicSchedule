import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

const PerfilUsuario = () => {
    const navigate = useNavigate();

    // 1. Estado inicial
    const [perfil, setPerfil] = useState({
        nombre: 'Cargando...',
        correo: 'Cargando...',
        telefono: ''
    });

    const [passwords, setPasswords] = useState({ actual: '', nueva: '', confirmar: '' });
    const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });

    // 2. CONEXIÓN REAL: Jalamos los datos del LocalStorage
    useEffect(() => {
        const usuarioGuardado = localStorage.getItem('user');
        if (usuarioGuardado) {
            const usuarioReal = JSON.parse(usuarioGuardado);
            setPerfil({
                nombre: usuarioReal.nombre_completo,
                correo: usuarioReal.correo_electronico,
                telefono: usuarioReal.telefono || ''
            });
        } else {
            navigate('/login');
        }
    }, [navigate]);

    const handleActualizarPerfil = (e) => {
        e.preventDefault();
        setMensaje({ texto: 'Perfil actualizado correctamente.', tipo: 'success' });
        setTimeout(() => setMensaje({ texto: '', tipo: '' }), 3000);
    };

    const handleCambiarPassword = (e) => {
        e.preventDefault();
        if (passwords.nueva !== passwords.confirmar) {
            setMensaje({ texto: 'Las contraseñas nuevas no coinciden.', tipo: 'error' });
            setTimeout(() => setMensaje({ texto: '', tipo: '' }), 3000);
            return;
        }
        setMensaje({ texto: 'Contraseña actualizada con éxito.', tipo: 'success' });
        setPasswords({ actual: '', nueva: '', confirmar: '' });
        setTimeout(() => setMensaje({ texto: '', tipo: '' }), 3000);
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6 md:p-10 relative">
            
            {/* Tarjeta Principal */}
            <div className="w-full max-w-6xl bg-white rounded-[32px] shadow-xl shadow-slate-200/60 overflow-hidden flex flex-col md:flex-row border border-slate-100 relative">
                
                {/* Alerta flotante global */}
                {mensaje.texto && (
                    <div className={`absolute top-6 left-1/2 transform -translate-x-1/2 px-6 py-3 rounded-2xl font-bold text-sm shadow-xl flex items-center gap-2 z-50 transition-all ${mensaje.tipo === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                        {mensaje.tipo === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                        {mensaje.texto}
                    </div>
                )}

                {/* LADO IZQUIERDO: Información General */}
                <div className="w-full md:w-1/2 p-10 lg:p-14 flex flex-col justify-center relative">
                    
                    {/* BOTÓN DE VOLVER ADENTRO DE LA TARJETA */}
                    <button 
                        onClick={() => navigate(-1)} // navigate(-1) simula el botón "Atrás" del navegador
                        className="absolute top-8 left-10 lg:left-14 flex items-center gap-2 text-slate-400 hover:text-emerald-600 font-bold transition-colors mb-4"
                    >
                        <ArrowLeft size={20} />
                        Volver
                    </button>

                    <div className="mb-10 mt-12">
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Tu Perfil</h2>
                        <p className="text-slate-500 mt-2 font-medium">Actualiza tu información de contacto operativo.</p>
                    </div>

                    <form onSubmit={handleActualizarPerfil} className="space-y-8">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Nombre Completo</label>
                            <input 
                                type="text" 
                                value={perfil.nombre}
                                onChange={(e) => setPerfil({...perfil, nombre: e.target.value})}
                                className="w-full text-lg font-bold text-slate-800 border-b-2 border-slate-200 focus:border-emerald-500 outline-none py-2 transition-colors bg-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Correo Electrónico</label>
                            <input 
                                type="email" 
                                value={perfil.correo}
                                onChange={(e) => setPerfil({...perfil, correo: e.target.value})}
                                className="w-full text-lg font-bold text-slate-800 border-b-2 border-slate-200 focus:border-emerald-500 outline-none py-2 transition-colors bg-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Teléfono (WhatsApp)</label>
                            <input 
                                type="tel" 
                                value={perfil.telefono}
                                placeholder="Añadir teléfono..."
                                onChange={(e) => setPerfil({...perfil, telefono: e.target.value})}
                                className="w-full text-lg font-bold text-slate-800 border-b-2 border-slate-200 focus:border-emerald-500 outline-none py-2 transition-colors bg-transparent placeholder-slate-300"
                            />
                        </div>

                        <div className="pt-4">
                            {/* Botón Verde Esmeralda */}
                            <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-wider text-sm py-4 px-8 rounded-2xl shadow-lg shadow-emerald-200 transition-all hover:scale-[1.02] active:scale-[0.98] w-fit">
                                Guardar Cambios
                            </button>
                        </div>
                    </form>
                </div>

                {/* LADO DERECHO: Seguridad y Contraseña */}
                <div className="w-full md:w-1/2 bg-emerald-900 p-10 lg:p-14 flex flex-col justify-center text-white">
                    <div className="mb-10 mt-12 md:mt-0">
                        <h2 className="text-4xl font-black tracking-tight text-white">Seguridad</h2>
                        <p className="text-emerald-100 mt-2 font-medium">Gestiona tu contraseña de acceso al sistema.</p>
                    </div>

                    <form onSubmit={handleCambiarPassword} className="space-y-8">
                        <div>
                            <label className="block text-xs font-bold text-emerald-300 uppercase tracking-wide mb-2">Contraseña Actual</label>
                            <input 
                                type="password" 
                                required 
                                value={passwords.actual} 
                                onChange={(e) => setPasswords({...passwords, actual: e.target.value})} 
                                className="w-full text-lg font-bold text-white border-b-2 border-emerald-700 focus:border-emerald-400 outline-none py-2 transition-colors bg-transparent placeholder-emerald-600/50" 
                                placeholder="••••••••" 
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-xs font-bold text-emerald-300 uppercase tracking-wide mb-2">Nueva Contraseña</label>
                                <input 
                                    type="password" 
                                    required 
                                    value={passwords.nueva} 
                                    onChange={(e) => setPasswords({...passwords, nueva: e.target.value})} 
                                    className="w-full text-lg font-bold text-white border-b-2 border-emerald-700 focus:border-emerald-400 outline-none py-2 transition-colors bg-transparent placeholder-emerald-600/50" 
                                    placeholder="••••••••" 
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-emerald-300 uppercase tracking-wide mb-2">Confirmar Nueva</label>
                                <input 
                                    type="password" 
                                    required 
                                    value={passwords.confirmar} 
                                    onChange={(e) => setPasswords({...passwords, confirmar: e.target.value})} 
                                    className="w-full text-lg font-bold text-white border-b-2 border-emerald-700 focus:border-emerald-400 outline-none py-2 transition-colors bg-transparent placeholder-emerald-600/50" 
                                    placeholder="••••••••" 
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button type="submit" className="bg-emerald-950 hover:bg-emerald-800 border border-emerald-800 text-emerald-50 font-black uppercase tracking-wider text-sm py-4 px-8 rounded-2xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98] w-full md:w-auto">
                                Actualizar Contraseña
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PerfilUsuario;