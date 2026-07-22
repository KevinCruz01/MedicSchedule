import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Building2, MapPin, Phone, Mail, FileText, Activity, 
  User, CreditCard, Lock, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, X, AlertCircle, Loader2
} from 'lucide-react';

// 1. AHORA ICONINPUT VIVE AFUERA DEL COMPONENTE PRINCIPAL
const IconInput = ({ icon: Icon, type = "text", name, placeholder, value, required = false, onChange }) => (
  <div className="relative group">
    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
      <Icon className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
    </div>
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange} // Recibe la función como prop
      required={required}
      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium"
    />
  </div>
);

// 2. TU COMPONENTE PRINCIPAL
export default function RegisterInstitution() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState(false);

  const [formData, setFormData] = useState({
    nombre_institucion: '', nombre_corto: '', rfc_institucion: '',
    tipo_institucion: 'Privada', direccion: '', contacto_telefono: '', contacto_email: '',
    nombre_completo: '', curp: '', correo_electronico: '', contrasena: '', confirmar_contrasena: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg(''); 
  };

  const nextStep = () => {
    if (!formData.nombre_institucion || !formData.rfc_institucion || !formData.contacto_email) {
      setErrorMsg('Por favor completa los campos obligatorios (*)');
      return;
    }
    setErrorMsg('');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.contrasena !== formData.confirmar_contrasena) {
      setErrorMsg('Las contraseñas no coinciden');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await axios.post('http://localhost:3000/api/instituciones/registro', {
        institucion: {
          nombre: formData.nombre_institucion,
          nombre_corto: formData.nombre_corto,
          rfc: formData.rfc_institucion,
          tipo: formData.tipo_institucion,
          direccion: formData.direccion,
          telefono: formData.contacto_telefono,
          email: formData.contacto_email
        },
        administrador: {
          nombre_completo: formData.nombre_completo,
          curp: formData.curp,
          correo: formData.correo_electronico,
          contrasena: formData.contrasena
        }
      });

      console.log("Respuesta del servidor:", response.data);
      setSuccessMsg(true);
      setTimeout(() => navigate('/'), 3000);

    } catch (error) {
      console.error("Error al registrar:", error);
      setErrorMsg(error.response?.data?.mensaje || 'Hubo un error al conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  // Pantalla de Éxito
  if (successMsg) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-10 rounded-[2rem] shadow-xl max-w-md w-full text-center animate-in zoom-in-95 duration-500">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-2">¡Registro Exitoso!</h2>
          <p className="text-slate-600 font-medium">La institución y la cuenta de administrador han sido creadas. Redirigiendo al inicio de sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 lg:p-8 relative font-sans selection:bg-emerald-500 selection:text-white">
      
      <button 
        onClick={() => navigate('/')}
        className="absolute top-6 right-6 lg:top-8 lg:right-10 z-50 p-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-full text-slate-500 hover:text-slate-900 transition-all shadow-sm group"
      >
        <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
      </button>

      <div className="w-full max-w-6xl bg-white border border-slate-200/60 rounded-[2rem] lg:rounded-[3rem] shadow-2xl shadow-slate-200/50 overflow-hidden flex flex-col lg:flex-row min-h-[85vh]">
        
        {/* Panel Izquierdo */}
        <div className="hidden lg:flex lg:w-[40%] bg-slate-900 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-emerald-500/20 blur-[120px] rounded-full"></div>
          
          <div className="z-10 text-white">
            <div className="flex items-center gap-2 mb-12">
              <div className="bg-emerald-500 p-2 rounded-xl">
                <Building2 size={24} className="text-white" />
              </div>
              <span className="font-black tracking-tight text-2xl">MedicSchedule</span>
            </div>
            
            <h2 className="text-4xl lg:text-5xl font-black leading-[1.1] mb-6">
              {step === 1 ? "Únete a la red médica." : "Protege tu información."}
            </h2>
            <p className="text-slate-300 text-lg font-medium leading-relaxed">
              {step === 1 
                ? "Registra los datos fiscales y operativos de tu clínica para dar de alta tu entorno de trabajo seguro."
                : "Crea las credenciales maestras. Este usuario tendrá control absoluto sobre sucursales, médicos y pacientes."}
            </p>
          </div>
          
          <div className="z-10 bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/10 mt-8">
            <div className="flex items-center gap-3 text-white font-bold text-sm tracking-wide">
              <ShieldCheck size={24} className="text-emerald-400" />
              <span>Conexión encriptada de extremo a extremo</span>
            </div>
          </div>
        </div>

        {/* Panel Derecho */}
        <div className="flex-1 flex flex-col bg-white">
          <div className="px-8 lg:px-12 pt-12 pb-6 flex justify-between items-end border-b border-slate-100">
            <div>
              <span className="text-emerald-500 font-black text-xs tracking-widest uppercase mb-1 block">
                Paso {step} de 2
              </span>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                {step === 1 ? "Datos de la Institución" : "Credenciales de Acceso"}
              </h3>
            </div>
            <div className="flex gap-2 pb-2">
              <div className={`h-2 w-8 lg:w-12 rounded-full transition-all duration-500 ${step === 1 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
              <div className={`h-2 w-8 lg:w-12 rounded-full transition-all duration-500 ${step === 2 ? 'bg-emerald-500' : 'bg-slate-200'}`}></div>
            </div>
          </div>

          {errorMsg && (
            <div className="mx-8 lg:mx-12 mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 animate-in fade-in">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-bold">{errorMsg}</p>
            </div>
          )}

          <div className="flex-1 px-8 lg:px-12 py-8 overflow-y-auto">
            <form id="register-form" className="space-y-6">
              
              {step === 1 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Razón Social / Institución *</label>
                    <IconInput icon={Building2} name="nombre_institucion" placeholder="Ej. Centro Médico Salud Total S.A." value={formData.nombre_institucion} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Nombre Comercial</label>
                    <IconInput icon={Building2} name="nombre_corto" placeholder="Ej. Salud Total" value={formData.nombre_corto} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">RFC *</label>
                    <IconInput icon={FileText} name="rfc_institucion" placeholder="Clave de 12 o 13 caracteres" value={formData.rfc_institucion} onChange={handleChange} />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Dirección Completa</label>
                    <IconInput icon={MapPin} name="direccion" placeholder="Calle, Número, Colonia, Código Postal" value={formData.direccion} onChange={handleChange} />
                  </div>
                  
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Teléfono de Contacto</label>
                    <IconInput icon={Phone} type="tel" name="contacto_telefono" placeholder="A 10 dígitos" value={formData.contacto_telefono} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Correo Institucional *</label>
                    <IconInput icon={Mail} type="email" name="contacto_email" placeholder="contacto@clinica.com" value={formData.contacto_email} onChange={handleChange} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6 animate-in fade-in slide-in-from-left-4 duration-500">
                  <div className="md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Nombre Completo del Administrador *</label>
                    <IconInput icon={User} name="nombre_completo" placeholder="Nombre(s) y Apellidos" value={formData.nombre_completo} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">CURP</label>
                    <IconInput icon={CreditCard} name="curp" placeholder="18 caracteres alfanuméricos" value={formData.curp} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Correo de Acceso (Login) *</label>
                    <IconInput icon={Mail} type="email" name="correo_electronico" placeholder="admin@clinica.com" value={formData.correo_electronico} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Contraseña *</label>
                    <IconInput icon={Lock} type="password" name="contrasena" placeholder="Mínimo 8 caracteres" value={formData.contrasena} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1 mb-2 block">Confirmar Contraseña *</label>
                    <IconInput icon={Lock} type="password" name="confirmar_contrasena" placeholder="Repite la contraseña" value={formData.confirmar_contrasena} onChange={handleChange} />
                  </div>
                </div>
              )}
            </form>
          </div>

          <div className="px-8 lg:px-12 py-6 border-t border-slate-100 bg-slate-50/50">
            <div className="flex gap-4">
              {step === 2 && (
                <button 
                  type="button"
                  onClick={() => setStep(1)}
                  disabled={isLoading}
                  className="w-1/3 bg-white hover:bg-slate-100 text-slate-700 font-bold py-4 rounded-2xl transition-all border border-slate-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <ArrowLeft size={20} /> Atrás
                </button>
              )}
              
              <button 
                type="button"
                onClick={step === 1 ? nextStep : handleSubmit}
                disabled={isLoading}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70"
              >
                {isLoading ? (
                  <><Loader2 size={20} className="animate-spin" /> Procesando...</>
                ) : step === 1 ? (
                  <>Siguiente Paso <ArrowRight size={20} /></>
                ) : (
                  <>Crear Institución <CheckCircle2 size={20} /></>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}