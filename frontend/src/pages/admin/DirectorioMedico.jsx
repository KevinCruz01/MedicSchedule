import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  Stethoscope, Plus, Search, Edit2, Mail, Power, 
  X, Loader2, AlertCircle, CheckCircle2, ArrowLeft 
} from 'lucide-react';

const DirectorioMedico = () => {
  const [medicos, setMedicos] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  const [formData, setFormData] = useState({
    nombre_completo: '', correo_electronico: '', telefono: '',
    id_especialidad: '', cedula_profesional: '', costo_consulta: ''
  });

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchDatos(true); // Carga inicial CON pantalla de carga
  }, []);

  // Agregamos showLoading = false por defecto para la "recarga silenciosa"
  const fetchDatos = async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    try {
      const [resMedicos, resEspecialidades] = await Promise.all([
        axios.get('http://localhost:3000/api/admin/medicos', { headers }),
        axios.get('http://localhost:3000/api/especialidades', { headers })
      ]);
      setMedicos(resMedicos.data);
      setEspecialidades(resEspecialidades.data);
    } catch (error) {
      showAlert('error', 'Error al cargar los datos del servidor.');
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  };

  const openModal = (medico = null) => {
    if (medico) {
      setIsEditing(true);
      setSelectedId(medico.id_usuario);
      const datosMedico = Array.isArray(medico.medicos) ? medico.medicos[0] : medico.medicos;
      setFormData({
        nombre_completo: medico.nombre_completo,
        correo_electronico: medico.correo_electronico,
        telefono: medico.telefono || '',
        id_especialidad: datosMedico?.especialidades?.id_especialidad || '',
        cedula_profesional: datosMedico?.cedula_profesional || '',
        costo_consulta: datosMedico?.costo_consulta || ''
      });
    } else {
      setIsEditing(false);
      setSelectedId(null);
      setFormData({
        nombre_completo: '', correo_electronico: '', telefono: '', 
        id_especialidad: '', cedula_profesional: '', costo_consulta: ''
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await axios.put(`http://localhost:3000/api/admin/medicos/${selectedId}`, {
          telefono: formData.telefono,
          costo_consulta: formData.costo_consulta,
          id_especialidad: formData.id_especialidad
        }, { headers });
        showAlert('success', 'Médico actualizado correctamente.');
      } else {
        const res = await axios.post('http://localhost:3000/api/admin/medicos', formData, { headers });
        showAlert('success', `Médico creado. Contraseña: ${res.data._passwordTemporal}`);
      }
      closeModal();
      fetchDatos(false); // Recarga silenciosa (Sin parpadeo)
    } catch (error) {
      showAlert('error', error.response?.data?.error || 'Ocurrió un error.');
    }
  };

  const handleToggleEstatus = async (id, estatusActual) => {
    try {
      await axios.patch(`http://localhost:3000/api/admin/medicos/${id}/estatus`, { estatus: !estatusActual }, { headers });
      showAlert('success', `El estatus ha sido ${!estatusActual ? 'activado' : 'suspendido'}.`);
      fetchDatos(false); // Recarga silenciosa (Sin parpadeo)
    } catch (error) {
      showAlert('error', 'No se pudo cambiar el estatus.');
    }
  };

  const handleResendAcceso = async (id) => {
    if (!window.confirm('¿Reenviar nuevos accesos? Esto invalidará la contraseña anterior.')) return;
    try {
      const res = await axios.post(`http://localhost:3000/api/admin/medicos/${id}/resend`, {}, { headers });
      showAlert('success', `Accesos enviados. Nueva temporal: ${res.data._passwordTemporal}`);
    } catch (error) {
      showAlert('error', 'Error al reenviar accesos.');
    }
  };

  const medicosFiltrados = medicos.filter(m => 
    m.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.correo_electronico.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 h-screen overflow-hidden bg-slate-50 flex flex-col">
      
      {alert.show && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-bold text-white transition-all ${alert.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}>
          {alert.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {alert.message}
        </div>
      )}

      {/* HEADER CON BOTÓN DE VOLVER */}
      <div className="mb-6">
        <Link to="/dashboard" className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-emerald-500 transition-colors mb-4">
          <ArrowLeft size={16} className="mr-1.5" /> Volver al Dashboard
        </Link>
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Stethoscope className="text-emerald-500" /> Directorio Médico
            </h2>
            <p className="text-slate-500 text-sm mt-1">Gestiona el personal médico de tu sucursal.</p>
          </div>
          <button onClick={() => openModal()} className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-colors shadow-sm">
            <Plus size={18} /> Nuevo Médico
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-t-2xl border border-b-0 border-slate-200 shadow-sm">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Buscar por nombre o correo..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm" />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-b-2xl overflow-y-auto shadow-sm flex-1">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <Loader2 className="animate-spin w-8 h-8 mb-2 text-emerald-500" />
            <p>Cargando directorio...</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-white z-10 shadow-sm">
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                <th className="px-6 py-4 font-bold">Médico</th>
                <th className="px-6 py-4 font-bold">Especialidad</th>
                <th className="px-6 py-4 font-bold">Contacto</th>
                <th className="px-6 py-4 font-bold text-center">Costo Cons.</th>
                <th className="px-6 py-4 font-bold text-center">Estatus</th>
                <th className="px-6 py-4 font-bold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {medicosFiltrados.length === 0 ? (
                <tr><td colSpan="6" className="px-6 py-8 text-center text-slate-500">No se encontraron médicos.</td></tr>
              ) : (
                medicosFiltrados.map((m) => {
                  const datosMedico = Array.isArray(m.medicos) ? m.medicos[0] : m.medicos;
                  return (
                    <tr key={m.id_usuario} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-800">{m.nombre_completo}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{datosMedico?.cedula_profesional}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">
                          {datosMedico?.especialidades?.nombre_especialidad || 'No asignada'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <p>{m.correo_electronico}</p>
                        <p className="text-xs text-slate-400">{m.telefono}</p>
                      </td>
                      <td className="px-6 py-4 text-center font-medium text-slate-700">
                        ${datosMedico?.costo_consulta}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {!m.email_verificado ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700 border border-amber-200">
                            Pendiente
                          </span>
                        ) : (
                          <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${m.estatus ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                            {m.estatus ? 'Activo' : 'Suspendido'}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => openModal(m)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleResendAcceso(m.id_usuario)} className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Reenviar Acceso">
                            <Mail size={16} />
                          </button>
                          <button onClick={() => handleToggleEstatus(m.id_usuario, m.estatus)} className={`p-1.5 rounded-lg transition-colors ${m.estatus ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'}`} title={m.estatus ? 'Suspender' : 'Reactivar'}>
                            <Power size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL LATERAL DERECHO (SLIDE-OVER) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay oscuro */}
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={closeModal}></div>
          
          {/* Panel Lateral */}
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col transform transition-transform duration-300">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                {isEditing ? <Edit2 size={20} className="text-blue-500" /> : <Plus size={20} className="text-emerald-500" />}
                {isEditing ? 'Editar Información' : 'Nuevo Médico'}
              </h3>
              <button onClick={closeModal} className="text-slate-400 hover:bg-slate-200 hover:text-slate-600 p-1.5 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <form id="medicoForm" onSubmit={handleSubmit} className="p-6 space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Nombre Completo (Con título)</label>
                  <input type="text" disabled={isEditing} required value={formData.nombre_completo} onChange={e => setFormData({...formData, nombre_completo: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400" placeholder="Ej. Dra. Carmen Salinas" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Correo Electrónico</label>
                  <input type="email" disabled={isEditing} required value={formData.correo_electronico} onChange={e => setFormData({...formData, correo_electronico: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Cédula Profesional</label>
                  <input type="text" disabled={isEditing} required value={formData.cedula_profesional} onChange={e => setFormData({...formData, cedula_profesional: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Teléfono Móvil</label>
                  <input type="tel" required value={formData.telefono} onChange={e => setFormData({...formData, telefono: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Especialidad</label>
                  <select required value={formData.id_especialidad} onChange={e => setFormData({...formData, id_especialidad: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white">
                    <option value="">Seleccione una...</option>
                    {especialidades.map(esp => (
                      <option key={esp.id_especialidad} value={esp.id_especialidad}>{esp.nombre_especialidad}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Costo de Consulta ($)</label>
                  <input type="number" step="0.01" required value={formData.costo_consulta} onChange={e => setFormData({...formData, costo_consulta: e.target.value})} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3">
              <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors">
                Cancelar
              </button>
              <button type="submit" form="medicoForm" className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl transition-colors shadow-sm">
                {isEditing ? 'Guardar Cambios' : 'Registrar Médico'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DirectorioMedico;