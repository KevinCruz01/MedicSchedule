import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="relative w-full h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      
      {/* Navbar Minimalista */}
      <nav className="w-full px-6 lg:px-12 py-4 flex justify-between items-center z-50 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white font-bold text-xl shadow-md">M</div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">MedicSchedule</span>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-6 text-sm font-semibold text-slate-600">
            <a href="#beneficios" className="hover:text-emerald-500 transition-colors">Beneficios</a>
            <a href="#cobertura" className="hover:text-emerald-500 transition-colors">Cobertura</a>
          </div>
          <button onClick={() => navigate('/login')} className="px-5 py-2 text-sm font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors shadow-sm">
            Iniciar Sesión
          </button>
        </div>
      </nav>

      {/* Efectos de fondo */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-emerald-200 rounded-full mix-blend-multiply filter blur-[150px] opacity-70 animate-[spin_20s_linear_infinite] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-teal-200 rounded-full mix-blend-multiply filter blur-[150px] opacity-70 animate-[spin_25s_reverse_infinite] pointer-events-none"></div>

      {/* Contenido Principal */}
      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-16 pb-8 min-h-0">
        
        {/* Lado Izquierdo: Textos y Botones */}
        <div className="flex-1 text-center lg:text-left w-full flex flex-col justify-center">
          <div className="inline-block px-4 py+1.0 rounded-full bg-emerald-100/80 text-emerald-800 font-bold text-xs tracking-wider mb-4 border border-emerald-200 backdrop-blur-sm shadow-sm self-center lg:self-start">
            PARA INSTITUCIONES PÚBLICAS Y PRIVADAS
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-extrabold text-slate-900 leading-tight mb-4 tracking-tight">
            El sistema de gestión médica <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">
              más completo de México
            </span>
          </h1>
          
          <div className="space-y-2 mb-6 text-slate-600 font-medium max-w-lg mx-auto lg:mx-0 text-sm lg:text-base">
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 text-xs">✓</span>
              <p>Gestión de citas y expedientes clínicos centralizados.</p>
            </div>
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 text-xs">✓</span>
              <p>Emisión de recetas digitales con código QR.</p>
            </div>
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <span className="flex-shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 text-xs">✓</span>
              <p>Control de sucursales independientes en tiempo real.</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <button 
              onClick={() => navigate('/registro')}
              className="group relative px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg hover:shadow-emerald-500/40 transition-all duration-300 transform hover:-translate-y-1 w-full sm:w-auto text-sm xl:text-base"
            >
              <span className="relative flex items-center justify-center gap-2">
                Registrar mi Institución
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                </svg>
              </span>
            </button>

            <button onClick={() => navigate('/login')} className="px-6 py-3 bg-white text-slate-700 font-bold rounded-xl shadow-md border border-slate-200 hover:bg-slate-50 transition-all duration-300 w-full sm:w-auto text-sm xl:text-base">
              Ingresar al Sistema
            </button>
          </div>
          <p className="mt-4 text-xs text-slate-400 font-medium">Opera en Querétaro, CDMX y toda la República.</p>
        </div>

        {/* Lado Derecho: Arte Abstracto */}
        <div className="flex-1 hidden lg:flex justify-center items-center relative w-full h-full min-h-[300px]">
          <div className="relative w-64 h-64 lg:w-80 lg:h-80 xl:w-96 xl:h-96">
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 bg-white rounded-full shadow-2xl border-4 border-emerald-100 flex items-center justify-center z-20">
              <div className="w-14 h-14 lg:w-16 lg:h-16 xl:w-20 xl:h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-400 animate-pulse"></div>
            </div>
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-12 h-12 lg:w-14 lg:h-14 xl:w-16 xl:h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center z-10 animate-[bounce_4s_infinite]"><span className="text-lg lg:text-xl xl:text-2xl">🏥</span></div>
            <div className="absolute bottom-6 left-0 w-10 h-10 lg:w-12 lg:h-12 xl:w-14 xl:h-14 bg-white rounded-2xl shadow-xl flex items-center justify-center z-10 animate-[bounce_5s_infinite_0.5s]"><span className="text-base lg:text-lg xl:text-xl">👨‍⚕️</span></div>
            <div className="absolute bottom-6 right-0 w-10 h-10 lg:w-12 lg:h-12 xl:w-14 xl:h-14 bg-white rounded-2xl shadow-xl flex items-center justify-center z-10 animate-[bounce_6s_infinite_1s]"><span className="text-base lg:text-lg xl:text-xl">📱</span></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full border border-emerald-200/60 rounded-full animate-[spin_10s_linear_infinite]"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 border border-teal-200/60 rounded-full animate-[spin_15s_reverse_infinite]"></div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LandingPage;