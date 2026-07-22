import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Settings, Building2, MapPin, Phone, Mail, ArrowLeft, Save, AlertCircle, CheckCircle2, User, FileText, Map, Globe } from 'lucide-react';

const Configuracion = () => {
  const [formData, setFormData] = useState({
    nombre_institucion: '', nombre_corto: '', rfc_institucion: '',
    direccion: '', contacto_nombre: '', contacto_email: '', contacto_telefono: '',
    coordenadas_lat: '', coordenadas_lng: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    const fetchInstitucion = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:3000/api/instituciones', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const d = Array.isArray(res.data) ? res.data[0] : res.data;
        if (d) {
          setFormData({
            nombre_institucion: d.nombre_institucion || '', nombre_corto: d.nombre_corto || '',
            rfc_institucion: d.rfc_institucion || '', direccion: d.direccion || '',
            contacto_nombre: d.contacto_nombre || '', contacto_email: d.contacto_email || '',
            contacto_telefono: d.contacto_telefono || '',
            coordenadas_lat: d.coordenadas_lat || '', coordenadas_lng: d.coordenadas_lng || ''
          });
        }
      } catch (error) {
        setMensaje({ tipo: 'error', texto: 'Verifica la ruta en el backend.' });
      } finally {
        setIsLoading(false);
      }
    };
    fetchInstitucion();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:3000/api/instituciones', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMensaje({ tipo: 'exito', texto: 'Configuración guardada correctamente.' });
      setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3000);
    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error al guardar.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500"></div></div>;

  return (
    // p-4 sm:p-6 y w-full sin max-w fijos para ocupar todo el ancho
    <div className="p-4 sm:p-6 w-full font-sans bg-slate-50/50 min-h-screen">
      <div className="mb-4">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors bg-white hover:bg-slate-100 px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
          <ArrowLeft size={16} strokeWidth={2.5} /> Panel Principal
        </Link>
      </div>

      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-2xl shadow-xl mb-6 flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl pointer-events-none"></div>
        <Settings className="text-emerald-400 z-10" size={32} />
        <div className="z-10">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Datos de la Institución</h2>
          <p className="text-slate-400 mt-1 text-sm max-w-xl">Gestiona la información fiscal y de contacto principal de tu organización.</p>
        </div>
      </div>

      {/* Contenedor principal sin anchos fijos molestos */}
      <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6">
          {mensaje.texto && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border ${mensaje.tipo === 'error' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
              {mensaje.tipo === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
              <p className="font-medium text-sm">{mensaje.texto}</p>
            </div>
          )}

          {/* Grilla principal re-equilibrada para evitar el scroll vertical */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            
            {/* Columna Izquierda: Datos Corporativos - Ahora más compacta */}
            <div className="space-y-5">
              <h3 className="font-bold text-slate-800 border-b pb-2 flex items-center gap-2"><Building2 size={18}/> Datos Corporativos</h3>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Razón Social</label>
                <div className="relative">
                  <Building2 size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input type="text" name="nombre_institucion" value={formData.nombre_institucion} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre Corto</label>
                  <input type="text" name="nombre_corto" value={formData.nombre_corto} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">RFC</label>
                  <div className="relative">
                    <FileText size={18} className="absolute left-3 top-3 text-slate-400" />
                    <input type="text" name="rfc_institucion" value={formData.rfc_institucion} onChange={handleChange} className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none uppercase transition-all" />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Dirección Matriz</label>
                <div className="relative">
                  <MapPin size={18} className="absolute left-3 top-3 text-slate-400" />
                  {/* Textarea fijo para evitar deformación */}
                  <textarea name="direccion" value={formData.direccion} onChange={handleChange} rows="2" className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none resize-none transition-all"></textarea>
                </div>
              </div>
            </div>

            {/* Columna Derecha: Contacto y el MAPA para equilibrar altura */}
            <div className="space-y-5">
              <h3 className="font-bold text-slate-800 border-b pb-2 flex items-center gap-2"><User size={18}/> Contacto Principal</h3>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre del Contacto</label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input type="text" name="contacto_nombre" value={formData.contacto_nombre} onChange={handleChange} className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Teléfono</label>
                  <div className="relative">
                    <Phone size={18} className="absolute left-3 top-3 text-slate-400" />
                    <input type="text" name="contacto_telefono" value={formData.contacto_telefono} onChange={handleChange} className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">Correo</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                    <input type="email" name="contacto_email" value={formData.contacto_email} onChange={handleChange} className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition-all" />
                  </div>
                </div>
              </div>

              {/* Minimapa reubicado aquí para equilibrar la altura vertical */}
              <div className="mt-1">
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5"><MapPin size={16} className="text-emerald-500" /> Ubicación en Mapa</label>
                {formData.coordenadas_lat && formData.coordenadas_lng ? (
                  // Mapa más compacto para encajar perfectamente con la columna izquierda
                  <div className="w-full h-32 rounded-xl overflow-hidden border border-slate-200 shadow-inner">
                    <iframe 
                      width="100%" height="100%" style={{ border: 0 }} loading="lazy" allowFullScreen
                      src={`https://maps.google.com/maps?q=${formData.coordenadas_lat},${formData.coordenadas_lng}&hl=es&z=15&output=embed`}
                    ></iframe>
                  </div>
                ) : (
                  <div className="w-full h-32 bg-slate-50 rounded-xl flex flex-col items-center justify-center text-slate-400 border border-slate-200 border-dashed">
                    <Map size={32} className="mb-2 opacity-50" />
                    <span className="text-sm font-medium">Coordenadas no disponibles</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
            <button type="submit" disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md shadow-emerald-100 disabled:opacity-70 transition-all">
              {isSaving ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div> : <Save size={20} />}
              {isSaving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Configuracion;