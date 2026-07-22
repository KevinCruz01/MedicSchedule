import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, Plus, Search, Phone, Power, PowerOff, 
  Loader2, X, ArrowLeft, Edit2, Eye, 
  Mail, Building2, ShieldCheck, Wrench, CalendarClock, ShieldAlert, KeyRound
} from 'lucide-react';

const Administradores = () => {
  const [administradores, setAdministradores] = useState([]);
  const [sucursales, setSucursales] = useState([]); // Para el Dropdown de asignación
  const [isLoading, setIsLoading] = useState(true);
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [viewingAdmin, setViewingAdmin] = useState(null); 
  const [searchTerm, setSearchTerm] = useState('');

  const initialState = {
    nombre_completo: '', email: '', telefono: '', id_sucursal: ''
  };

  const [formData, setFormData] = useState(initialState);
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem('token');

  const fetchData = async (mostrarLoading = true) => {
    try {
      if (mostrarLoading) setIsLoading(true);
      
      // 1. Cargamos las Sucursales de forma independiente
      try {
        const sucursalesRes = await axios.get('http://localhost:3000/api/sucursales', { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        setSucursales(sucursalesRes.data.filter(s => s.activa)); 
      } catch (err) {
        console.error('Error cargando sucursales:', err);
      }

      // 2. Cargamos los Administradores de forma independiente
      try {
        const adminsRes = await axios.get('http://localhost:3000/api/administradores', { 
          headers: { Authorization: `Bearer ${token}` } 
        });
        setAdministradores(adminsRes.data);
      } catch (err) {
        console.error('Error cargando administradores:', err);
      }
      
    } finally {
      if (mostrarLoading) setIsLoading(false);
    }
  };
  useEffect(() => { fetchData(); }, []);

  // UI Optimista para el Estatus
  const handleToggleEstatus = async (id, estatusActual) => {
    setAdministradores(prev => prev.map(a => a.id_usuario === id ? { ...a, estatus: !estatusActual } : a));
    try {
      await axios.patch(`http://localhost:3000/api/administradores/${id}/estatus`, { estatus: !estatusActual }, { headers: { Authorization: `Bearer ${token}` } });
    } catch (error) {
      alert('Error de conexión, revirtiendo...');
      fetchData(false); 
    }
  };

  const handleEditClick = (admin) => {
    setFormData({
      nombre_completo: admin.nombre_completo || '',
      email: admin.email || '',
      telefono: admin.telefono || '',
      password: '', // Por seguridad, nunca traemos la contraseña
      id_sucursal: admin.id_sucursal || ''
    });
    setEditingId(admin.id_usuario);
    setShowEditModal(true);
  };

  const handleNewClick = () => {
    setFormData(initialState);
    setEditingId(null);
    setShowEditModal(true);
  };

  const handleViewDetails = (admin) => setViewingAdmin(admin);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        // Si no escribió password nuevo, lo quitamos del payload para no sobreescribir con vacío
        const payload = { ...formData };
        if (!payload.password) delete payload.password;
        
        await axios.put(`http://localhost:3000/api/administradores/${editingId}`, payload, { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await axios.post('http://localhost:3000/api/administradores', formData, { headers: { Authorization: `Bearer ${token}` } });
      }
      setShowEditModal(false);
      fetchData(); 
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar administrador');
    } finally {
      setIsSubmitting(false);
    }
  };

  const adminsFiltrados = administradores.filter(a => 
    a.nombre_completo?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    a.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 min-h-screen bg-slate-50 flex flex-col font-sans">
      
      <div className="mb-6">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 hover:shadow-sm px-4 py-2 rounded-xl transition-all">
          <ArrowLeft size={16} /> Volver al Panel
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg shadow-indigo-200">
              <Users className="text-white" size={24} strokeWidth={2.5}/>
            </div>
            Gerentes y Administradores
          </h2>
          <p className="text-slate-500 mt-2 font-medium">Asigna y gestiona a los responsables de tus sucursales.</p>
        </div>
        <button onClick={handleNewClick} className="bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 flex items-center gap-2 transition-all transform hover:-translate-y-0.5">
          <Plus size={20} strokeWidth={3} /> Nuevo Administrador
        </button>
      </div>

      <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 mb-6 flex items-center group focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
        <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-focus-within:text-indigo-500 group-focus-within:bg-indigo-50 transition-colors">
          <Search size={20} />
        </div>
        <input type="text" placeholder="Buscar por nombre o correo electrónico..." className="w-full pl-3 pr-4 py-2 outline-none text-slate-700 bg-transparent font-medium" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      {/* TABLA PREMIUM */}
      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        {isLoading ? (
          <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-indigo-500 w-12 h-12" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[900px]">
              <thead>
                <tr className="bg-slate-100/50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider font-extrabold">
                  <th className="p-5">
                    <div className="flex items-center gap-2"><Users size={16} className="text-indigo-500"/> Administrador</div>
                  </th>
                  <th className="p-5">
                    <div className="flex items-center gap-2"><Building2 size={16} className="text-emerald-500"/> Sucursal Asignada</div>
                  </th>
                  <th className="p-5 text-center">
                    <div className="flex items-center justify-center gap-2"><ShieldCheck size={16} className="text-blue-500"/> Acceso</div>
                  </th>
                  <th className="p-5 text-right">
                    <div className="flex items-center justify-end gap-2"><Wrench size={16} className="text-slate-400"/> Gestión</div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminsFiltrados.length > 0 ? adminsFiltrados.map(admin => (
                  <tr key={admin.id_usuario} className="hover:bg-indigo-50/30 hover:shadow-[inset_4px_0_0_0_#6366f1] transition-all group">
                    
                    {/* 1. INFO ADMINISTRADOR */}
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
                          {admin.nombre_completo.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-800 text-base group-hover:text-indigo-700 transition-colors">
                            {admin.nombre_completo}
                          </p>
                          <div className="text-xs text-slate-500 flex items-center gap-1.5 font-medium mt-1">
                            <Mail size={12} className="text-slate-400"/> {admin.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    {/* 2. SUCURSAL ASIGNADA */}
                    <td className="p-5">
                      {admin.sucursales ? (
                         <div className="flex flex-col gap-1.5 items-start">
                          <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-lg text-xs font-bold border border-emerald-200 flex items-center gap-1.5">
                            <Building2 size={12}/> {admin.sucursales.nombre_sede}
                          </span>
                          {admin.sucursales.nombre_corto && (
                             <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider ml-1">Ref: {admin.sucursales.nombre_corto}</span>
                          )}
                        </div>
                      ) : (
                        <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-lg text-xs font-bold border border-amber-200 flex items-center gap-1.5 w-fit">
                          <ShieldAlert size={12}/> Sin sucursal asignada
                        </span>
                      )}

                      
                    </td>

                    {/* 3. ESTATUS Y ACCESO */}
                    <td className="p-5 text-center">
                      {/* LÓGICA DE 3 ESTADOS PARA EL ESTATUS */}
                      <div className="flex items-center justify-center">
                        {!admin.estatus ? (
                          // 1. Si tú lo suspendiste manualmente
                          <span className="px-3 py-1 bg-rose-100 text-rose-700 text-xs font-bold rounded-full border border-rose-200">
                            Suspendido
                          </span>
                        ) : admin.verificado ? (
                          // 2. Si está activo y YA verificó su correo
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
                            Acceso Permitido
                          </span>
                        ) : (
                          // 3. Si está activo pero AÚN NO verifica su correo
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200">
                              Pendiente de Correo
                            </span>
                            <button 
                                onClick={() => handleReenviarCorreo(admin.email)}
                                className="text-amber-600 hover:text-amber-800 p-1.5 rounded-full hover:bg-amber-200 transition-colors tooltip"
                                title="Reenviar correo de verificación"
                            >
                                <Mail size={16} /> {/* O el ícono que prefieras de Lucide */}
                            </button>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* 4. ACCIONES */}
                    <td className="p-5 text-right">
                      <div className="flex justify-end gap-2.5">
                        <button onClick={() => handleViewDetails(admin)} className="p-2.5 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800 text-slate-500 rounded-xl transition-all shadow-sm hover:shadow" title="Ver Perfil">
                          <Eye size={18} strokeWidth={2.5}/>
                        </button>
                        <button onClick={() => handleEditClick(admin)} className="p-2.5 bg-blue-50 border border-blue-100 hover:bg-blue-600 hover:text-white text-blue-600 rounded-xl transition-all shadow-sm hover:shadow" title="Editar Permisos">
                          <Edit2 size={18} strokeWidth={2.5}/>
                        </button>
                        <button onClick={() => handleToggleEstatus(admin.id_usuario, admin.estatus)} className={`p-2.5 rounded-xl transition-all shadow-sm hover:shadow border ${admin.estatus ? 'bg-rose-50 border-rose-100 hover:bg-rose-600 hover:text-white text-rose-600' : 'bg-emerald-50 border-emerald-100 hover:bg-emerald-600 hover:text-white text-emerald-600'}`} title={admin.estatus ? "Suspender Acceso" : "Restaurar Acceso"}>
                          {admin.estatus ? <PowerOff size={18} strokeWidth={2.5}/> : <Power size={18} strokeWidth={2.5}/>}
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="p-12 text-center text-slate-500 font-medium">No se encontraron administradores.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL DE VISTA DETALLADA (PERFIL DE USUARIO) */}
      {/* ========================================================= */}
      {viewingAdmin && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex justify-center items-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in-up border border-slate-200">
            
            <div className="p-6 bg-gradient-to-b from-indigo-50 to-white flex flex-col items-center relative">
               <button onClick={() => setViewingAdmin(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 bg-white border border-slate-200 rounded-full transition-all shadow-sm"><X size={20} strokeWidth={3}/></button>
               
               <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-4xl font-black border-4 border-white shadow-lg mb-4">
                  {viewingAdmin.nombre_completo.charAt(0).toUpperCase()}
               </div>
               <h3 className="text-2xl font-extrabold text-slate-800 text-center">{viewingAdmin.nombre_completo}</h3>
               <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full mt-2 border border-indigo-200">Rol: Administrador Local</span>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 text-blue-500"><Mail size={20} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Correo de Acceso</p>
                    <p className="font-bold text-slate-700">{viewingAdmin.email}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 text-emerald-500"><Building2 size={20} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Sucursal Asignada</p>
                    <p className="font-bold text-slate-700">{viewingAdmin.sucursales?.nombre_sede || 'Sin asignar'}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 text-purple-500"><Phone size={20} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Teléfono Fijo / Móvil</p>
                    <p className="font-bold text-slate-700">{viewingAdmin.telefono || 'No registrado'}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
                  <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100 text-amber-500"><CalendarClock size={20} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Fecha de Alta</p>
                    <p className="font-bold text-slate-700">
                      {viewingAdmin.fecha_registro ? new Date(viewingAdmin.fecha_registro).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Desconocida'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* ========================================================= */}
      {/* MODAL DE CREACIÓN / EDICIÓN */}
      {/* ========================================================= */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex justify-end z-50">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-slate-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-2xl font-extrabold text-slate-800">{editingId ? 'Editar Perfil' : 'Nuevo Administrador'}</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-700 p-2 bg-white border border-slate-200 rounded-full transition-all hover:shadow"><X size={20} strokeWidth={3}/></button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto bg-white">
              <form id="formAdmin" onSubmit={handleSubmit} className="space-y-5">
                
                <div>
                  <label className="block text-xs font-black text-slate-700 uppercase mb-2">Nombre Completo</label>
                  <input required type="text" value={formData.nombre_completo} onChange={e => setFormData({...formData, nombre_completo: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium" placeholder="Ej. Roberto Martínez Gómez"/>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Correo (Acceso)</label>
                    <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm" placeholder="roberto@clinica.com"/>
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Teléfono</label>
                    <input type="text" value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm" placeholder="10 dígitos"/>
                  </div>
                </div>

                

                <div className="border-t border-slate-100 pt-5 mt-5">
                  <label className="block text-xs font-black text-slate-700 uppercase mb-2 flex items-center gap-1.5"><Building2 size={16} className="text-emerald-500"/> Asignar a Sucursal</label>
                  <select required value={formData.id_sucursal} onChange={e => setFormData({...formData, id_sucursal: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 font-bold text-slate-700 cursor-pointer">
                    <option value="">Selecciona la clínica responsable...</option>
                    {sucursales.map(s => (
                      <option key={s.id_sucursal} value={s.id_sucursal}>{s.nombre_sede} {s.nombre_corto ? `(${s.nombre_corto})` : ''}</option>
                    ))}
                  </select>
                  <p className="text-[10px] font-medium text-slate-400 mt-2 italic">Este administrador solo tendrá acceso a los datos e inventario de la sucursal seleccionada.</p>
                </div>

              </form>
            </div>
            
            <div className="p-6 border-t border-slate-100 bg-slate-50">
              <button type="submit" form="formAdmin" disabled={isSubmitting} className="w-full bg-gradient-to-r from-indigo-600 to-blue-500 hover:from-indigo-500 hover:to-blue-400 text-white py-4 rounded-xl font-black text-lg transition-all shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 flex justify-center items-center gap-3">
                {isSubmitting && <Loader2 className="animate-spin w-6 h-6" />}
                {isSubmitting ? 'PROCESANDO...' : (editingId ? 'ACTUALIZAR PERFIL' : 'CREAR ADMINISTRADOR')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Administradores;