import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const RegistroPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  const estadoInicial = {
    nombre_institucion: '', nombre_corto: '', rfc_institucion: '',
    tipo_institucion: 'Privada', sector: 'Privado', nivel_atencion: 'Tercer',
    direccion: '', id_estado: 22, 
    contacto_nombre: '', contacto_email: '', contacto_telefono: '',
    admin_nombre_completo: '', admin_curp: '', admin_telefono: '',
    admin_correo: '', admin_password: ''
  };

  const [formData, setFormData] = useState({
    nombre_institucion: 'Hospital Central QRO', nombre_corto: 'Hosp Central', rfc_institucion: 'HCQ260325HZA',
    tipo_institucion: 'Privada', sector: 'Privado', nivel_atencion: 'Tercer',
    direccion: 'Av. 5 de Febrero #100, Querétaro', id_estado: 22, 
    contacto_nombre: 'Dr. Roberto Méndez', contacto_email: 'contacto@hospitalcentral.mx', contacto_telefono: '4421112233',
    admin_nombre_completo: 'Dr. Roberto Méndez', admin_curp: 'MEGR750101HDFRRN09', admin_telefono: '4421112233',
    admin_correo: 'tu_correo_real_aqui@gmail.com', admin_password: 'AdminSeguro2026!'
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMensaje({ tipo: '', texto: '' });

    try {
      const response = await fetch('http://localhost:3000/api/institucion/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData, id_estado: parseInt(formData.id_estado),
          coordenadas_lat: 20.593056, coordenadas_lng: -100.389444
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al registrar');

      setMensaje({ tipo: 'exito', texto: data.mensaje });
      setFormData(estadoInicial); 

    } catch (error) {
      setMensaje({ tipo: 'error', texto: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Estricto h-screen y overflow-hidden para bloquear CUALQUIER scroll en la página
    <div className="w-full h-screen flex flex-col bg-white font-sans overflow-hidden">
      
      {/* ENCABEZADO COMPACTO */}
      <header className="w-full bg-white border-b border-slate-100 px-6 py-3 flex justify-between items-center z-50 flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold text-xl shadow-md">M</div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">MedicSchedule</span>
        </div>
        
        <button onClick={() => navigate('/')} className="text-slate-500 hover:text-emerald-600 font-bold flex items-center gap-2 transition-colors text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Volver
        </button>
      </header>

      {/* CONTENIDO DIVIDIDO - min-h-0 obliga a los hijos a no desbordarse */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* PANEL IZQUIERDO */}
        <div className="hidden lg:flex flex-col justify-center w-5/12 bg-emerald-600 text-white p-10 relative overflow-hidden flex-shrink-0">
          <div className="absolute top-[-10%] left-[-20%] w-[40vw] h-[40vw] bg-emerald-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-50 pointer-events-none"></div>
          <div className="absolute bottom-[-10%] right-[-20%] w-[40vw] h-[40vw] bg-teal-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-50 pointer-events-none"></div>

          <div className="relative z-10">
            <h2 className="text-3xl xl:text-4xl font-bold leading-tight mb-4">
              Comienza a gestionar tu institución como un experto.
            </h2>
            <p className="text-emerald-100 text-base xl:text-lg">
              Configura tu entorno en dos sencillos pasos y obtén acceso total al sistema de control multisucursal.
            </p>
          </div>
        </div>

        {/* PANEL DERECHO (Formulario compactado) */}
        <div className="flex-1 flex flex-col bg-slate-50 relative min-h-0">
          <div className="absolute top-[-10%] left-[-20%] w-[40vw] h-[40vw] bg-emerald-100 rounded-full mix-blend-multiply filter blur-[100px] opacity-60 pointer-events-none"></div>
          
          <div className="flex-1 flex items-center justify-center p-4 lg:p-6 min-h-0 relative z-10">
            {/* Tarjeta del formulario con paddings reducidos para encajar perfecto */}
            <div className="w-full max-w-2xl bg-white p-6 lg:p-8 rounded-2xl shadow-xl border border-slate-100">
              
              {mensaje.tipo === 'exito' ? (
                <div className="text-center py-6 animate-fade-in-up">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                    <span className="text-4xl text-emerald-500">✓</span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-800 mb-2">¡Registro Exitoso!</h3>
                  <p className="text-slate-600 mb-6 text-base">{mensaje.texto}</p>
                  <button onClick={() => navigate('/')} className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-md transition-all w-full sm:w-auto text-sm">
                    Volver a la página principal
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-center mb-4">
                    <div className={`flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs ${step === 1 ? 'bg-emerald-500 text-white shadow-md' : 'bg-emerald-100 text-emerald-600'}`}>1</div>
                    <div className={`w-10 h-1 mx-2 rounded ${step === 2 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
                    <div className={`flex items-center justify-center w-7 h-7 rounded-full font-bold text-xs ${step === 2 ? 'bg-emerald-500 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}>2</div>
                  </div>

                  <div className="text-center mb-4">
                    <h3 className="text-xl font-extrabold text-slate-800">
                      {step === 1 ? 'Datos de la Institución' : 'Cuenta del Administrador'}
                    </h3>
                  </div>

                  {mensaje.tipo === 'error' && (
                    <div className="p-2 rounded-lg mb-4 text-xs font-bold text-center bg-red-50 text-red-600 border border-red-200">
                      {mensaje.texto}
                    </div>
                  )}

                  <form onSubmit={step === 2 ? handleSubmit : (e) => { e.preventDefault(); setStep(2); }} className="flex flex-col gap-3">
                    
                    {step === 1 && (
                      <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                        <div className="col-span-2 sm:col-span-1">
                          <label className="block text-xs font-bold text-slate-600 mb-1">Nombre Institución</label>
                          <input required name="nombre_institucion" placeholder='Hospital Central QRO' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <label className="block text-xs font-bold text-slate-600 mb-1">Nombre Corto</label>
                          <input required name="nombre_corto" placeholder='Hosp Central' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">RFC</label>
                          <input required name="rfc_institucion" placeholder='HCQ260325HZA' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Estado</label>
                          <select 
                            name="id_estado" 
                            value={formData.id_estado} 
                            onChange={handleChange} 
                            className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                          >
                            <option value="">Selecciona un estado</option>
                            <option value="1">Aguascalientes</option>
                            <option value="2">Baja California</option>
                            <option value="3">Baja California Sur</option>
                            <option value="4">Campeche</option>
                            <option value="5">Chiapas</option>
                            <option value="6">Chihuahua</option>
                            <option value="7">Coahuila</option>
                            <option value="8">Colima</option>
                            <option value="9">Ciudad de México</option>
                            <option value="10">Durango</option>
                            <option value="11">Guanajuato</option>
                            <option value="12">Guerrero</option>
                            <option value="13">Hidalgo</option>
                            <option value="14">Jalisco</option>
                            <option value="15">México (Edomex)</option>
                            <option value="16">Michoacán</option>
                            <option value="17">Morelos</option>
                            <option value="18">Nayarit</option>
                            <option value="19">Nuevo León</option>
                            <option value="20">Oaxaca</option>
                            <option value="21">Puebla</option>
                            <option value="22">Querétaro</option>
                            <option value="23">Quintana Roo</option>
                            <option value="24">San Luis Potosí</option>
                            <option value="25">Sinaloa</option>
                            <option value="26">Sonora</option>
                            <option value="27">Tabasco</option>
                            <option value="28">Tamaulipas</option>
                            <option value="29">Tlaxcala</option>
                            <option value="30">Veracruz</option>
                            <option value="31">Yucatán</option>
                            <option value="32">Zacatecas</option>
                          </select>
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-bold text-slate-600 mb-1">Dirección Física</label>
                          <input required name="direccion" placeholder='Av. 5 de Febrero #100, Querétaro' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Email Contacto</label>
                          <input required type="email" name="contacto_email" placeholder='contacto@hospitalcentral.mx' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Teléfono Público</label>
                          <input required name="contacto_telefono" placeholder='4421112233' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                        <div className="col-span-2">
                          <label className="block text-xs font-bold text-slate-600 mb-1">Nombre Completo Super Admin</label>
                          <input required name="admin_nombre_completo" placeholder='Dr. Roberto Méndez' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">CURP</label>
                          <input required name="admin_curp" placeholder='MEGR750101HDFRRN09' onChange={handleChange} maxLength="18" className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none uppercase" />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Teléfono Personal</label>
                          <input required name="admin_telefono" placeholder='4421112233' onChange={handleChange} maxLength="10" className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-xs font-bold text-slate-600 mb-1">Correo Electrónico (Login)</label>
                          <input required type="email" name="admin_correo" placeholder='tu_correo_real_aqui@gmail.com' onChange={handleChange} className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none" />
                        </div>
                        <div className="col-span-2">
  <label className="block text-xs font-bold text-slate-600 mb-1">Contraseña</label>
  <div className="relative">
    <input 
      required 
      type={showPassword ? "text" : "password"} 
      name="admin_password" 
      placeholder='AdminSeguro2026!' 
      onChange={handleChange} 
      minLength="8" 
      className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none pr-10" 
    />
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
                    )}

                    <div className="mt-2 flex justify-between items-center pt-3 border-t border-slate-100">
                      {step === 2 ? (
                        <button type="button" onClick={() => setStep(1)} className="px-4 py-2 text-sm text-slate-500 font-bold hover:text-slate-800 transition-colors">
                          ← Atrás
                        </button>
                      ) : <div></div>}
                      
                      <button type="submit" disabled={isLoading} className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-50 text-sm">
                        {isLoading ? 'Procesando...' : step === 1 ? 'Continuar →' : 'Finalizar Registro'}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegistroPage;