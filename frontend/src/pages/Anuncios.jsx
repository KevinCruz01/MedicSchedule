import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Megaphone, BellRing, Send, AlertTriangle, CheckCircle2, 
  Edit2, Ban, CheckCircle, Clock, X, ArrowLeft
} from 'lucide-react';

const Anuncios = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sucursales, setSucursales] = useState([]);
  const [anunciosList, setAnunciosList] = useState([]);
  
  const [formData, setFormData] = useState({
    titulo: '', contenido: '', fecha_inicio: '', fecha_fin: '', alta_prioridad: false, sucursales_destino: [], id_sucursal_edit: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mensajeStatus, setMensajeStatus] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    const initData = async () => {
      const token = localStorage.getItem('token');
      const storedUserStr = localStorage.getItem('user');

      if (!token || !storedUserStr) return navigate('/login');

      try {
        const storedUser = JSON.parse(storedUserStr);
        setUser(storedUser);
        fetchAnuncios(token);
        if (storedUser.rol === 'Super_Admin') fetchSucursales(token);
      } catch (error) { navigate('/login'); }
    };
    initData();
  }, [navigate]);

  const fetchSucursales = async (token) => {
    try {
      const { data } = await axios.get('http://localhost:3000/api/sucursales', { headers: { Authorization: `Bearer ${token}` } });
      setSucursales(data || []);
    } catch (error) { console.error(error); }
  };

  const fetchAnuncios = async (token) => {
    try {
      const { data } = await axios.get('http://localhost:3000/api/anuncios', { headers: { Authorization: `Bearer ${token}` } });
      setAnunciosList(data || []);
    } catch (error) { console.error(error); }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddDestino = (e) => {
    const val = e.target.value;
    if (!val) return; 

    setFormData(prev => {
      let nuevas = [...prev.sucursales_destino];
      if (val === 'GLOBAL') return { ...prev, sucursales_destino: ['GLOBAL'] };
      
      nuevas = nuevas.filter(s => s !== 'GLOBAL');
      const numVal = Number(val);
      if (!nuevas.includes(numVal)) nuevas.push(numVal);
      return { ...prev, sucursales_destino: nuevas };
    });
    e.target.value = "";
  };

  const handleRemoveDestino = (val) => {
    setFormData(prev => ({
      ...prev,
      sucursales_destino: prev.sucursales_destino.filter(s => s !== val)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (user.rol === 'Super_Admin' && formData.sucursales_destino.length === 0 && !isEditing) {
      return setMensajeStatus({ tipo: 'error', texto: 'Debes seleccionar al menos un destino para el aviso.' });
    }

    setIsSubmitting(true);
    setMensajeStatus({ tipo: '', texto: '' });
    const token = localStorage.getItem('token');

    try {
      if (isEditing) {
        // En edición enviamos el id_sucursal correcto (null si es GLOBAL)
        const payloadEdicion = {
          ...formData,
          id_sucursal: formData.id_sucursal_edit === 'GLOBAL' ? null : Number(formData.id_sucursal_edit)
        };
        await axios.put(`http://localhost:3000/api/anuncios/${editId}`, payloadEdicion, { headers: { Authorization: `Bearer ${token}` } });
        setMensajeStatus({ tipo: 'exito', texto: 'Anuncio actualizado correctamente.' });
      } else {
        await axios.post('http://localhost:3000/api/anuncios', formData, { headers: { Authorization: `Bearer ${token}` } });
        setMensajeStatus({ tipo: 'exito', texto: 'Anuncio publicado exitosamente.' });
      }

      cancelEdit();
      fetchAnuncios(token);
      setTimeout(() => setMensajeStatus({ tipo: '', texto: '' }), 4000);
    } catch (error) {
      setMensajeStatus({ tipo: 'error', texto: error.response?.data?.error || 'Ocurrió un error.' });
    } finally { setIsSubmitting(false); }
  };

  const handleEdit = (anuncio) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsEditing(true);
    setEditId(anuncio.id_anuncio);
    setFormData({
      titulo: anuncio.titulo,
      contenido: anuncio.contenido,
      fecha_inicio: anuncio.fecha_inicio.split('T')[0],
      fecha_fin: anuncio.fecha_fin.split('T')[0],
      alta_prioridad: false, 
      sucursales_destino: [],
      id_sucursal_edit: anuncio.id_sucursal || 'GLOBAL' // Carga la sucursal actual o 'GLOBAL'
    });
  };

  const handleToggle = async (id) => {
    const token = localStorage.getItem('token');
    try {
      await axios.patch(`http://localhost:3000/api/anuncios/${id}/estatus`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchAnuncios(token);
    } catch (error) { alert('Error al cambiar estatus'); }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditId(null);
    setFormData({ titulo: '', contenido: '', fecha_inicio: '', fecha_fin: '', alta_prioridad: false, sucursales_destino: [], id_sucursal_edit: '' });
  };

  if (!user) return null;
  const isSuperAdmin = user.rol === 'Super_Admin';
  const hoy = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* BOTÓN VOLVER */}
      <div className="w-full bg-white border-b border-slate-200 px-8 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 font-bold transition-colors">
            <ArrowLeft size={20} /> Volver al Dashboard
          </Link>
          <div className="flex items-center gap-2 text-slate-800 font-bold">
            <Megaphone className="text-emerald-500" /> Centro de Comunicaciones
          </div>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto p-8 pb-20">
        <div className="max-w-6xl mx-auto">
          
          {mensajeStatus.texto && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 font-medium border ${mensajeStatus.tipo === 'exito' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}`}>
              {mensajeStatus.tipo === 'exito' ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />} {mensajeStatus.texto}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-10">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
              <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg"><BellRing size={24} /></div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">{isEditing ? 'Editar Aviso' : 'Crear Nuevo Aviso'}</h3>
                <p className="text-sm text-slate-500">Configura la visibilidad y alcance del mensaje.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Título *</label>
                  <input type="text" name="titulo" required maxLength={200} value={formData.titulo} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Fecha Inicio *</label>
                  <input type="date" name="fecha_inicio" required value={formData.fecha_inicio} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Fecha Fin *</label>
                  <input type="date" name="fecha_fin" required value={formData.fecha_fin} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all" />
                </div>

                {isSuperAdmin && !isEditing && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Alcance (Agregar destinos) *</label>
                    <select 
                      onChange={handleAddDestino}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all bg-white"
                      defaultValue=""
                    >
                      <option value="" disabled>Selecciona una clínica para agregar a la lista...</option>
                      <option value="GLOBAL" className="font-bold text-indigo-600">🌐 Aviso Global (Todas las clínicas)</option>
                      {sucursales.map(s => <option key={s.id_sucursal} value={s.id_sucursal}>📍 {s.nombre_sede}</option>)}
                    </select>

                    <div className="flex flex-wrap gap-2 mt-3">
                      {formData.sucursales_destino.includes('GLOBAL') ? (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-100 text-indigo-700 font-bold text-sm rounded-lg border border-indigo-200">
                          🌐 Aviso Global (Aplica a toda la Institución)
                          <button type="button" onClick={() => handleRemoveDestino('GLOBAL')} className="hover:text-indigo-900"><X size={16} /></button>
                        </div>
                      ) : (
                        formData.sucursales_destino.map(id => {
                          const sucInfo = sucursales.find(s => s.id_sucursal === id);
                          if(!sucInfo) return null;
                          return (
                            <div key={id} className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 font-bold text-sm rounded-lg border border-emerald-200">
                              📍 {sucInfo.nombre_sede}
                              <button type="button" onClick={() => handleRemoveDestino(id)} className="hover:text-emerald-900"><X size={16} /></button>
                            </div>
                          );
                        })
                      )}
                      {formData.sucursales_destino.length === 0 && <p className="text-sm text-slate-400 italic">No has agregado ninguna clínica destino.</p>}
                    </div>
                  </div>
                )}

                {/* SELECT INDIVIDUAL PARA EDICIÓN */}
                {isSuperAdmin && isEditing && (
                  <div className="md:col-span-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Reasignar Destino (Edición Individual) *</label>
                    <p className="text-xs text-slate-500 mb-3">Estás editando el destino de este registro específico.</p>
                    <select 
                      name="id_sucursal_edit"
                      value={formData.id_sucursal_edit}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 outline-none transition-all bg-white"
                    >
                      <option value="GLOBAL" className="font-bold text-indigo-600">🌐 Convertir a Aviso Global</option>
                      {sucursales.map(s => <option key={s.id_sucursal} value={s.id_sucursal}>📍 {s.nombre_sede}</option>)}
                    </select>
                  </div>
                )}

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Mensaje *</label>
                  <textarea name="contenido" required rows="3" value={formData.contenido} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-emerald-500 outline-none transition-all resize-none"></textarea>
                </div>
              </div>

              {!isEditing && (
                <div className={`p-4 rounded-xl border-2 transition-all ${formData.alta_prioridad ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
                  <label className="flex items-start gap-4 cursor-pointer">
                    <input type="checkbox" name="alta_prioridad" checked={formData.alta_prioridad} onChange={handleChange} className="mt-1 w-5 h-5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer" />
                    <div>
                      <span className="block text-base font-bold text-slate-800">Alerta Activa (Alta Prioridad)</span>
                      <span className="block text-sm text-slate-500">Se enviará una notificación directa por WhatsApp/SMS a los usuarios.</span>
                    </div>
                  </label>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                {isEditing && <button type="button" onClick={cancelEdit} className="px-6 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200">Cancelar</button>}
                <button type="submit" disabled={isSubmitting} className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2">
                  {isSubmitting ? 'Procesando...' : <><Send size={18} /> {isEditing ? 'Guardar Cambios' : 'Publicar'}</>}
                </button>
              </div>
            </form>
          </div>

          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2"><Clock className="text-slate-400" /> Historial de Anuncios</h3>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Anuncio</th>
                    <th className="px-6 py-4">Alcance</th>
                    <th className="px-6 py-4">Vigencia</th>
                    <th className="px-6 py-4 text-center">Estatus</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {anunciosList.map((anuncio) => {
                    const vencido = anuncio.fecha_fin < hoy;
                    const logicaEstado = vencido ? 'vencido' : (anuncio.activo ? 'activo' : 'terminado');

                    return (
                      <tr key={anuncio.id_anuncio} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800">{anuncio.titulo}</p>
                          <p className="text-xs text-slate-500 truncate max-w-xs">{anuncio.contenido}</p>
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-700">
                          {anuncio.sucursales ? anuncio.sucursales.nombre_sede : '🌐 Global'}
                        </td>
                        <td className="px-6 py-4">
                          <p>De: {new Date(anuncio.fecha_inicio).toLocaleDateString('es-MX')}</p>
                          <p>Al: <span className={vencido ? 'text-rose-500 font-bold' : ''}>{new Date(anuncio.fecha_fin).toLocaleDateString('es-MX')}</span></p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {logicaEstado === 'vencido' ? <span className="px-3 py-1 bg-slate-100 text-slate-500 text-xs font-bold rounded-full border border-slate-200">Vencido</span> :
                           logicaEstado === 'activo' ? <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">En Curso</span> :
                           <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200">Cancelado</span>}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button onClick={() => handleEdit(anuncio)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-colors tooltip" title="Editar"><Edit2 size={18} /></button>
                          <button onClick={() => handleToggle(anuncio.id_anuncio)} className={`${anuncio.activo ? 'text-rose-600 hover:bg-rose-50' : 'text-emerald-600 hover:bg-emerald-50'} p-2 rounded-lg transition-colors tooltip`} title={anuncio.activo ? 'Terminar anticipadamente' : 'Reactivar'}>
                            {anuncio.activo ? <Ban size={18} /> : <CheckCircle size={18} />}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {anunciosList.length === 0 && <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500 italic">No hay anuncios registrados.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Anuncios;