import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Mail, Lock, Loader2, Eye, EyeOff, Activity, ShieldCheck, ArrowRight } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:3000/api/auth/login', {
        correo: email,
        password: password
      });

      const usuario = response.data.usuario;
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(usuario));
      
      // ==========================================
      // LÓGICA DE REDIRECCIÓN BASADA EN ROLES
      // ==========================================
      switch (usuario.rol) {
        case 'Super_Admin':
        case 'Administrador':
          navigate('/dashboard'); // El panel actual que construimos
          break;
        case 'Medico':
          navigate('/medico'); // El futuro panel del doctor
          break;
        case 'Recepcionista':
          navigate('/recepcion'); // El futuro panel de la recepción
          break;
        case 'Paciente':
          navigate('/portal'); // Futuro portal de pacientes
          break;
        default:
          setError('Rol de usuario no reconocido.');
          localStorage.clear(); // Por seguridad, si el rol es inválido, borramos el token
      }

    } catch (err) {
      setError(err.response?.data?.error || 'Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      
      {/* PANEL IZQUIERDO: Visual / Branding */}
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden bg-slate-900 items-center justify-center">
        {/* Fondo animado (Latido/Pulso tecnológico) */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[20%] left-[20%] w-[400px] h-[400px] bg-emerald-500/40 rounded-full blur-[80px] animate-pulse"></div>
          <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] bg-teal-500/30 rounded-full blur-[90px] animate-pulse" style={{ animationDelay: '0.5s', animationDuration: '3s' }}></div>
        </div>

        {/* Tarjetas flotantes estilo Glassmorphism */}
        <div className="relative z-10 w-full max-w-2xl p-12">
          <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/')}>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl backdrop-blur-md">
              <Activity className="text-emerald-400 w-8 h-8" />
            </div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight">MedicSchedule</h1>
          </div>
          
          <h2 className="text-5xl font-light text-slate-300 mb-6 leading-tight">
            Sistema de <span className="text-emerald-400 font-semibold">Gestión Clínica</span> <br />
            de Alta Precisión.
          </h2>
          <p className="text-lg text-slate-400 mb-12 max-w-lg">
            Infraestructura multi-tenant segura, expedientes inmutables y control de agendas en tiempo real.
          </p>

          {/* Insignias de seguridad */}
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-full backdrop-blur-sm">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="text-sm font-medium text-slate-300">Cifrado AES-256</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 border border-slate-700/50 rounded-full backdrop-blur-sm">
              <Lock className="w-5 h-5 text-emerald-400" />
              <span className="text-sm font-medium text-slate-300">Acceso Restringido</span>
            </div>
          </div>
        </div>
      </div>

      {/* PANEL DERECHO: Formulario de Login */}
      <div className="w-full lg:w-[45%] flex flex-col justify-center px-8 sm:px-16 xl:px-24 bg-gradient-to-br from-slate-50 to-emerald-50/50 relative">
        
        {/* Botón sutil para volver al inicio en móvil */}
        <button onClick={() => navigate('/')} className="absolute top-6 left-6 lg:hidden text-slate-500 hover:text-emerald-600 font-bold flex items-center gap-2 transition-colors text-sm">
          ← Volver
        </button>

        <div className="w-full max-w-md mx-auto">
          {/* Cabecera del formulario */}
          <div className="mb-10 mt-8 lg:mt-0">
            {/* Logo solo visible en móvil */}
            <div className="lg:hidden flex items-center gap-2 mb-8 text-emerald-600">
              <Activity className="w-8 h-8" />
              <span className="text-2xl font-bold text-slate-900">MedicSchedule</span>
            </div>

            <h2 className="text-3xl font-bold text-slate-900 mb-2">Iniciar Sesión</h2>
            <p className="text-slate-500">Ingresa tus credenciales para acceder a la plataforma.</p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleLogin} className="space-y-6">
            
            {/* Mensaje de Error (Ahora con animación suave) */}
            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${error ? 'max-h-24 opacity-100 mb-6' : 'max-h-0 opacity-0'}`}>
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            </div>

            {/* Input Correo */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-xs font-bold text-slate-600 tracking-wide">
                CORREO ELECTRÓNICO
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all duration-300 outline-none shadow-sm"
                  placeholder="usuario@ejemplo.com"
                />
              </div>
            </div>

            {/* Input Contraseña */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-xs font-bold text-slate-600 tracking-wide">
                CONTRASEÑA
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-3.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all duration-300 outline-none shadow-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-emerald-500 transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Opciones */}
            <div className="flex items-center justify-end">
              <a href="#" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            {/* Botón Principal */}
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center items-center py-4 px-4 bg-emerald-600 text-white font-bold text-sm tracking-widest rounded-xl hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/30 overflow-hidden transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-500 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              
              <span className="relative flex items-center gap-2">
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin w-5 h-5" />
                    AUTENTICANDO...
                  </>
                ) : (
                  <>
                    INGRESAR AL SISTEMA
                    <ArrowRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;