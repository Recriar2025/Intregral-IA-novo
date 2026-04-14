import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, ArrowRight, Zap, Download } from 'lucide-react';

interface SuccessPageProps {
  onViewReport: () => void;
  onPrintReport: () => void;
  onBack: () => void;
}

const SuccessPage: React.FC<SuccessPageProps> = ({ onViewReport, onPrintReport, onBack }) => {
  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-3xl p-12 text-center shadow-2xl shadow-brand-main/10 border border-brand-main/5"
      >
        <div className="bg-brand-main/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle2 className="w-10 h-10 text-brand-main" />
        </div>
        
        <h1 className="text-3xl font-extrabold mb-4">Pagamento concluído!</h1>
        <p className="text-gray-500 mb-10 leading-relaxed">
          O teu <span className="font-bold text-gray-900">Relatório Master</span> foi desbloqueado com sucesso. Já podes aceder à análise integrativa completa, plano de ação e perguntas para o médico.
        </p>
        
        <div className="space-y-4">
          <button 
            onClick={onViewReport}
            className="w-full bg-brand-main text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-brand-accent transition-all shadow-lg shadow-brand-main/10"
          >
            Ver Relatório Master
            <ArrowRight className="w-5 h-5" />
          </button>

          <button 
            onClick={onPrintReport}
            className="w-full bg-white border-2 border-brand-main text-brand-accent py-5 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-gray-50 transition-all"
          >
            <Download className="w-5 h-5" />
            Descarregar PDF Master
          </button>
          
          <button 
            onClick={onBack}
            className="w-full bg-white text-gray-400 py-4 rounded-2xl font-bold text-sm hover:text-gray-600 transition-all"
          >
            Voltar ao painel
          </button>
        </div>

        <div className="mt-12 flex items-center justify-center gap-2 text-xs font-bold text-brand-main uppercase tracking-widest">
          <Zap className="w-4 h-4 fill-brand-main" />
          IntegralAI Saúde Master
        </div>
      </motion.div>
    </div>
  );
};

export default SuccessPage;
