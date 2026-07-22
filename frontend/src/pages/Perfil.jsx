import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Mail, Phone, Lock, Save, ArrowLeft, ShieldCheck, Camera, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import supabase from '../config/supabase'; // Asegúrate de tener la instancia de supabase cliente

const Perfil = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    nombre_completo: '', correo_electronico: '', telefono: '', 
    nueva_contrasena: '', rol: '', avatar_url: '' 
  });
  
  // Estado para el nombre que se muestra en el banner (no cambia al escribir)
  const [nombreConfirmado, setNombreConfirmado] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    fetchPerfil();
  }, []);

  const fetchPerfil = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/api/perfil', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFormData({ ...res.data, nueva_contrasena: '' });
      setNombreConfirmado(res.data.nombre_completo); // Guardamos el nombre inicial
    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error al cargar perfil' });
    } finally { setIsLoading(false); }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // Función para subir la imagen a Supabase Storage
  const handleUploadFoto = async (e) => {
    try {
      setUploading(true);
      const file = e.target.files[0];
      if (!file) return;

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Subir al bucket 'avatars' (debe estar creado en Supabase con acceso público)
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Obtener URL pública
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setFormData({ ...formData, avatar_url: publicUrl });
      setMensaje({ tipo: 'exito', texto: 'Imagen cargada. Dale a Guardar para confirmar.' });
    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error al subir imagen.' });
    } finally { setUploading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put('http://localhost:3000/api/perfil', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setNombreConfirmado(formData.nombre_completo); // AQUÍ actualizamos el nombre del banner
      setMensaje({ tipo: 'exito', texto: 'Perfil actualizado correctamente.' });
      setFormData({ ...formData, nueva_contrasena: '' });
      setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3000);
    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error al guardar.' });
    } finally { setIsSaving(false); }
  };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500" /></div>;

  return (
    <div className="p-4 sm:p-6 w-full font-sans bg-slate-50/50 min-h-screen">
      <div className="mb-4">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
          <ArrowLeft size={16} /> Panel Principal
        </Link>
      </div>

      {/* BANNER SUPERIOR */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-2xl shadow-xl mb-6 flex items-center justify-between relative overflow-hidden">
        <div className="flex items-center gap-4 z-10">
          <div className="relative group">
            <div className="w-20 h-20 bg-slate-700 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg overflow-hidden border-2 border-emerald-500/30">
              {formData.avatar_url ? (
                <img src={formData.avatar_url} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                nombreConfirmado?.charAt(0)
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 bg-emerald-500 hover:bg-emerald-600 p-2 rounded-xl shadow-lg border-2 border-slate-900 cursor-pointer transition-all">
              {uploading ? <Loader2 size={16} className="animate-spin text-white" /> : <Camera size={16} className="text-white" />}
              <input type="file" className="hidden" accept="image/*" onChange={handleUploadFoto} disabled={uploading} />
            </label>
          </div>
          <div>
            {/* Usamos nombreConfirmado para que no cambie mientras escribes */}
            <h2 className="text-2xl font-extrabold text-white tracking-tight">{nombreConfirmado}</h2>
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold uppercase tracking-wider">
              <ShieldCheck size={14} /> {formData.rol}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-6">
          {mensaje.texto && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border ${mensaje.tipo === 'error' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
              {mensaje.tipo === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
              <p className="font-medium text-sm">{mensaje.texto}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-5">
              <h3 className="font-bold text-slate-800 border-b pb-2">Información Personal</h3>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre Completo</label>
                <div className="relative">
                  <User size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input type="text" name="nombre_completo" value={formData.nombre_completo} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Correo Electrónico</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input type="email" name="correo_electronico" value={formData.correo_electronico} onChange={handleChange} required className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>
            </div>

            <div className="space-y-5">
              <h3 className="font-bold text-slate-800 border-b pb-2">Seguridad y Contacto</h3>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Teléfono</label>
                <div className="relative">
                  <Phone size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Cambiar Contraseña</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
                  <input type={showPassword ? "text" : "password"} name="nueva_contrasena" value={formData.nueva_contrasena} onChange={handleChange} placeholder="Mínimo 6 caracteres para cambiar" className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none" />
                  <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-600 transition-colors"
                      >
                        {showPassword ? (
                          // Ícono de Ojo Abierto
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        ) : (
                          // Ícono de Ojo Cerrado
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        )}
                      </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
            <button type="submit" disabled={isSaving || uploading} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-md disabled:opacity-70 transition-all">
              {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Perfil;