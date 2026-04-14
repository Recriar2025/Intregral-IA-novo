import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Upload, 
  Search, 
  ShieldCheck, 
  Zap, 
  Stethoscope, 
  ArrowRight,
  FileText,
  CheckCircle2,
  Lock,
  Loader2
} from 'lucide-react';
import { Logo } from './Logo';

interface LandingPageProps {
  onAnalyze: (files: File[]) => void;
  isLoading: boolean;
}

const LandingPage: React.FC<LandingPageProps> = ({ onAnalyze, isLoading }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onAnalyze(files);
    }
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text font-sans">
      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
        <Logo />
        <div className="flex gap-3 items-center">
          <button 
            onClick={triggerUpload}
            className="bg-white border border-gray-200 px-5 py-2 rounded-full text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
          >
            Enviar análise
            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleFileChange} disabled={isLoading} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-4xl mx-auto px-6 pt-16 pb-24 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-brand-main/10 text-brand-accent px-4 py-1.5 rounded-full text-xs font-semibold mb-8"
        >
          <Zap className="w-3 h-3" />
          Medicina Integrativa + IA
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-6xl font-extrabold leading-[1.1] mb-8"
        >
          Entende a tua análise de sangue em minutos – com visão integrativa, sem <span className="text-brand-main">"mediquês"</span>.
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-12"
        >
          Carrega a foto ou o PDF da tua análise e recebe um painel claro com o que está ótimo, o que merece atenção e onde podes melhorar. O nosso relatório cruza medicina convencional com medicina integrativa.
        </motion.p>

        {/* Upload Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl p-12 border-2 border-dashed border-gray-200 shadow-xl max-w-2xl mx-auto relative overflow-hidden group cursor-pointer hover:border-brand-main/30 transition-all"
          onClick={triggerUpload}
        >
          <div className="flex flex-col items-center gap-6 cursor-pointer w-full h-full">
            <div className="bg-gray-50 p-6 rounded-2xl group-hover:bg-brand-main/10 transition-colors">
              <FileText className="w-12 h-12 text-gray-300 group-hover:text-brand-main transition-colors" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold">Arrasta ou clica para enviar a análise</h3>
              <p className="text-gray-400 text-sm">Suporta foto (JPG, PNG) e PDF • Dados protegidos</p>
            </div>
            <div className="bg-brand-main text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-brand-main/20">
              <Upload className="w-5 h-5" />
              {isLoading ? 'A processar...' : 'Enviar análise grátis'}
            </div>
          </div>
        </motion.div>

        <div className="flex justify-center gap-8 mt-8 text-xs font-medium text-gray-400">
          <div className="flex items-center gap-1.5">
            <Lock className="w-3 h-3" /> Dados encriptados
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-brand-main" /> Painel gratuito
          </div>
          <div className="flex items-center gap-1.5">
            <Stethoscope className="w-3 h-3" /> Medicina integrativa
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-24 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-center text-xs font-bold uppercase tracking-widest text-gray-400 mb-16">Porquê o IntegralAI Saúde?</h2>
          <div className="grid md:grid-row-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <Search className="text-brand-main" />, title: "Sem pesquisas no Google", desc: "Entendes cada marcador com linguagem clara, sem termos técnicos confusos." },
              { icon: <CheckCircle2 className="text-brand-main" />, title: "Verde, amarelo e vermelho", desc: "Vês rapidamente o que está ótimo e o que merece atenção, com prioridades claras." },
              { icon: <ShieldCheck className="text-brand-main" />, title: "Prevenção, não só doença", desc: "Transformas uma análise de rotina numa ferramenta de prevenção e otimização." },
              { icon: <Zap className="text-brand-main" />, title: "Visão integrativa", desc: "Recebes recomendações de alimentação, sono e estilo de vida alinhadas com medicina integrativa." },
              { icon: <Stethoscope className="text-brand-main" />, title: "Pronto para a consulta", desc: "Chegas ao médico mais preparado, com perguntas prontas e dados organizados." }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-3xl border border-gray-100 bg-[#fdfdfd] hover:shadow-lg transition-all">
                <div className="bg-brand-main/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Master Report Section */}
      <section className="py-24 bg-[#fcfcfc]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-main/10 text-brand-accent px-4 py-1.5 rounded-full text-xs font-bold mb-8">
            <Zap className="w-3 h-3 fill-brand-main" /> Relatório Master • 9,90 €
          </div>
          <h2 className="text-4xl font-extrabold mb-6">Muito mais que um painel de valores</h2>
          <p className="text-gray-500 mb-12">Além do painel gratuito, o Relatório Master dá-te uma análise integrativa completa por apenas <span className="font-bold text-gray-900">9,90 € – oferta de lançamento.</span></p>
          
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {[
              { icon: "🫀", title: "Análise por Sistemas", desc: "Metabolismo, cardiovascular, fígado, rins, imunidade, hormonas e nutrição" },
              { icon: "🥗", title: "Plano de Ação Integrativo", desc: "Alimentação, sono, stress, movimento e suplementos a discutir com o médico" },
              { icon: "❓", title: "Perguntas ao Médico", desc: "Perguntas prontas, baseadas nos teus resultados, para levar à consulta" },
              { icon: "⚡", title: "Alertas Prioritários", desc: "Marcadores críticos identificados com ação sugerida imediata" }
            ].map((item, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 text-left flex gap-4 items-start shadow-sm">
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <h4 className="font-bold mb-1">{item.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <p className="text-sm text-gray-400"><span className="line-through">29,90 €</span> <span className="text-brand-main font-bold text-lg">9,90 €</span> – oferta de lançamento por tempo limitado</p>
            <button 
              onClick={triggerUpload}
              className="bg-brand-main text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-2 hover:opacity-90 transition-all shadow-lg shadow-brand-main/20 mx-auto"
            >
              <CheckCircle2 className="w-5 h-5" />
              Começar pelo painel gratuito
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <Logo className="justify-center mb-8" />
          <p className="text-[10px] text-gray-400 max-w-xl mx-auto leading-relaxed mb-8">
            <span className="font-bold">⚠️ Aviso legal:</span> Este relatório é informativo e não substitui consulta médica. Não inicies, alteres ou suspendas tratamentos sem falar com o teu médico.
          </p>
          <div className="flex justify-center gap-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            <span>© 2026 IntegralAI Saúde</span>
            <a href="#" className="hover:text-brand-main">Privacidade</a>
            <a href="#" className="hover:text-brand-main">Termos</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
