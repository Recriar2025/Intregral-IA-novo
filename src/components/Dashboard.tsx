import React from 'react';
import { motion } from 'motion/react';
import { useReactToPrint } from 'react-to-print';
import { 
  ArrowLeft, 
  ArrowRight,
  Download, 
  Zap, 
  Lock, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  FileText,
  Stethoscope,
  Heart,
  Utensils,
  Moon,
  Activity,
  BookOpen,
  ShieldAlert,
  Calendar,
  Users,
  User,
  Scale,
  Smile,
  Info,
  Coffee,
  Ban
} from 'lucide-react';
import { AnalysisData, QuestionnaireData } from '../types';
import MarkerCard from './MarkerCard';
import { cn } from '../lib/utils';
import { Logo } from './Logo';

interface DashboardProps {
  data: AnalysisData;
  userData: QuestionnaireData;
  isMasterUnlocked: boolean;
  onUnlock: () => void;
  onApplyVoucher: (code: string) => Promise<boolean>;
  onNewAnalysis: () => void;
  autoPrint?: boolean;
  isUnlocking?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ data, userData, isMasterUnlocked, onUnlock, onApplyVoucher, onNewAnalysis, autoPrint, isUnlocking }) => {
  const componentRef = React.useRef<HTMLDivElement>(null);
  const [voucherCode, setVoucherCode] = React.useState('');
  const [isApplyingVoucher, setIsApplyingVoucher] = React.useState(false);
  
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Relatorio_Integrativo_${userData.fullName.replace(/\s+/g, '_')}`,
  });

  const onPrintClick = () => {
    console.log('Botão de PDF clicado');
    handlePrint();
  };

  React.useEffect(() => {
    if (autoPrint) {
      // Small delay to ensure everything is rendered
      const timer = setTimeout(() => {
        handlePrint();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [autoPrint, handlePrint]);

  const summary = {
    optimal: data.markers.filter(m => m.status === 'optimal').length,
    attention: data.markers.filter(m => m.status === 'attention').length,
    alert: data.markers.filter(m => m.status === 'alert').length,
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-gray-900 font-sans pb-24">
      {/* Top Header */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-20 print:hidden">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <Logo />
          <div className="flex gap-2">
            <button 
              onClick={onNewAnalysis}
              className="bg-white border border-gray-200 px-4 py-1.5 rounded-full text-xs font-bold hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              Enviar nova análise
            </button>
          </div>
        </div>
      </nav>

      <main ref={componentRef} className="max-w-5xl mx-auto px-6 pt-8 print:p-10 print:max-w-none print:bg-white">
        {/* Print Only Header */}
        <div className="hidden print:flex justify-between items-center mb-10 border-b pb-6">
          <Logo />
          <div className="text-right">
            <h2 className="text-xl font-bold text-brand-main">Relatório de Saúde Integrativa</h2>
            <p className="text-xs text-gray-400">Gerado em {new Date().toLocaleDateString('pt-PT')}</p>
          </div>
        </div>

        {/* Breadcrumb & Title */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <button onClick={onNewAnalysis} className="flex items-center gap-1.5 text-xs font-bold text-gray-400 hover:text-brand-main transition-colors mb-4 print:hidden">
              <ArrowLeft className="w-3 h-3" /> Nova análise
            </button>
            <h1 className="text-3xl font-extrabold mb-2">O teu Painel de Análise</h1>
            {data.patientInfo && (
              <div className="flex flex-wrap gap-4 mt-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  <User className="w-3 h-3 text-brand-main" /> {data.patientInfo.fullName}
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  <Calendar className="w-3 h-3 text-brand-main" /> {data.patientInfo.age} anos
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                  <Scale className="w-3 h-3 text-brand-main" /> IMC: {data.patientInfo.bmi} ({data.patientInfo.bmiStatus})
                </div>
              </div>
            )}
            <p className="text-xs text-gray-400 font-medium mt-4">Análise gerada com IA Integrativa</p>
          </div>
          <div className="flex gap-3">
            <div className="bg-gray-100 text-gray-500 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
              <Lock className="w-3 h-3" /> {isMasterUnlocked ? 'Relatório Master' : 'Painel Básico Gratuito'}
            </div>
            <button 
              id="download-pdf-btn-main"
              onClick={onPrintClick}
              className="bg-brand-main text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-brand-accent transition-colors flex items-center gap-2 shadow-md print:hidden"
            >
              <Download className="w-3 h-3" /> Guardar PDF
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-8 flex flex-wrap gap-6 items-center shadow-sm">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mr-2">Legenda:</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-brand-main" />
            <span className="text-[11px] font-medium text-gray-600">Intervalo ótimo integrativo</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-[11px] font-medium text-gray-600">Dentro da ref. mas fora do ótimo</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-[11px] font-medium text-gray-600">Fora da referência laboratorial</span>
          </div>
        </div>

        {/* What is Integrative Medicine */}
        <section className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-5 h-5 text-brand-main" />
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">O que é Medicina Integrativa?</h2>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
            <p className="text-sm text-gray-600 leading-relaxed">
              A Medicina Integrativa combina a medicina convencional com terapias complementares validadas cientificamente, focando-se na promoção da saúde e no bem-estar global.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Olha para a pessoa como um todo, considerando não apenas o corpo físico, mas também a mente, as emoções e o contexto social em que vive. Esta abordagem privilegia a prevenção, a mudança de estilo de vida e a personalização do cuidado, sempre com base em evidência científica e numa avaliação rigorosa de riscos e benefícios.
            </p>
            <div className="bg-brand-main/5 p-4 rounded-2xl border border-brand-main/10">
              <p className="text-xs text-brand-accent font-medium leading-relaxed">
                <strong>Aviso:</strong> A Medicina Integrativa não substitui a medicina convencional, mas trabalha em conjunto com ela para promover uma saúde plena e resiliente.
              </p>
            </div>
          </div>
        </section>

        {/* Markers Grid */}
        <div className="space-y-4 mb-12">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Painel de Marcadores</h2>
          {data.markers.map((marker, i) => (
            <MarkerCard key={i} marker={marker} />
          ))}
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-3 gap-4 mb-12">
          <div className="bg-white border border-gray-100 p-6 rounded-3xl text-center shadow-sm">
            <div className="text-3xl font-black text-brand-main mb-1">{summary.optimal}</div>
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-brand-accent uppercase">
              <CheckCircle2 className="w-3 h-3" /> Ótimo
            </div>
          </div>
          <div className="bg-white border border-gray-100 p-6 rounded-3xl text-center shadow-sm">
            <div className="text-3xl font-black text-amber-500 mb-1">{summary.attention}</div>
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-600 uppercase">
              <AlertCircle className="w-3 h-3" /> Atenção
            </div>
          </div>
          <div className="bg-white border border-gray-100 p-6 rounded-3xl text-center shadow-sm">
            <div className="text-3xl font-black text-red-500 mb-1">{summary.alert}</div>
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-red-600 uppercase">
              <AlertCircle className="w-3 h-3" /> Fora do Limite
            </div>
          </div>
        </div>

        {/* Unlock Master CTA - Redesigned for High Conversion */}
        {!isMasterUnlocked && (
          <motion.section 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 bg-white rounded-[48px] p-8 md:p-16 border-2 border-brand-main/10 relative overflow-hidden shadow-2xl shadow-brand-main/5 mb-16 print:hidden"
          >
            {/* Background Decoration */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-main/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-brand-accent/5 rounded-full blur-3xl" />

            <div className="relative z-10 text-center max-w-3xl mx-auto mb-16">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-brand-main/10 text-brand-accent px-4 py-1.5 rounded-full text-sm font-bold mb-6"
              >
                <Zap className="w-4 h-4 fill-brand-main" /> Relatório Master
              </motion.div>
              
              <h2 className="text-4xl md:text-6xl font-black text-brand-text tracking-tighter leading-[0.95] mb-6">
                Assume o comando da tua biologia.
              </h2>
              
              <p className="text-lg md:text-xl text-gray-500 leading-relaxed">
                Dados brutos não servem de nada sem inteligência. O <span className="font-bold text-brand-text">Relatório Master</span> é o teu manual de biohacking para otimizar energia, foco e longevidade.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-16 relative z-10">
              {[
                { 
                  icon: "🫀", 
                  title: "Raio-X Sistémico", 
                  desc: "Percebe como o teu metabolismo, hormonas e imunidade comunicam entre si." 
                },
                { 
                  icon: "🥗", 
                  title: "Protocolo de Biohacking", 
                  desc: "Ajustes finos em nutrição e suplementação desenhados para o teu perfil único." 
                },
                { 
                  icon: "❓", 
                  title: "Vantagem na Consulta", 
                  desc: "Chega ao teu médico com dados estruturados e as perguntas de alto nível que ele precisa de ouvir." 
                }
              ].map((benefit, i) => (
                <div key={i} className="bg-gray-50/50 p-8 rounded-[32px] border border-white hover:border-brand-main/20 transition-all group">
                  <div className="text-4xl mb-6 group-hover:scale-110 transition-transform inline-block">{benefit.icon}</div>
                  <h4 className="text-xl font-bold mb-3 text-brand-text">{benefit.title}</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">{benefit.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col items-center gap-8 relative z-10">
              <div className="flex flex-col items-center">
                <span className="text-gray-400 text-lg line-through mb-1">29,90 €</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-7xl md:text-8xl font-black text-brand-accent tracking-tighter">9,90 €</span>
                </div>
                <p className="text-brand-main font-bold text-sm mt-2 flex items-center gap-2">
                  <Zap className="w-4 h-4 fill-brand-main" /> 
                  OFERTA DE LANÇAMENTO • APENAS ESTA SEMANA
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xl justify-center">
                <div className="flex-1 flex flex-col gap-2">
                  <div className="relative group">
                    <input 
                      type="text" 
                      placeholder="CUPÃO DE DESCONTO"
                      value={voucherCode}
                      onChange={(e) => setVoucherCode(e.target.value)}
                      className="w-full h-16 bg-gray-50 border-2 border-transparent focus:border-brand-main/50 rounded-2xl px-6 text-sm font-bold uppercase tracking-widest outline-none transition-all"
                    />
                    <button 
                      onClick={async () => {
                        if (!voucherCode.trim()) return;
                        setIsApplyingVoucher(true);
                        const success = await onApplyVoucher(voucherCode);
                        setIsApplyingVoucher(false);
                        if (success) setVoucherCode('');
                      }}
                      disabled={isApplyingVoucher || isUnlocking}
                      className="absolute right-2 top-2 bottom-2 bg-gray-200 hover:bg-brand-main hover:text-white text-gray-500 px-6 rounded-xl text-xs font-black transition-all disabled:opacity-50"
                    >
                      {isApplyingVoucher ? <Loader2 className="w-4 h-4 animate-spin" /> : 'APLICAR'}
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold px-2 uppercase tracking-tighter">
                    Tens um convite? Insere o código acima.
                  </p>
                </div>

                <button 
                  onClick={() => onUnlock()}
                  disabled={isUnlocking || isApplyingVoucher}
                  className="sm:w-auto flex-1 bg-brand-main text-white h-16 px-8 rounded-2xl text-xl font-bold hover:bg-brand-accent transition-all shadow-xl shadow-brand-main/20 flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isUnlocking ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      A processar...
                    </>
                  ) : (
                    <>
                      Quero o meu Relatório Master
                      <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              <p className="text-[10px] text-gray-400 flex items-center justify-center gap-4">
                <span>🛡️ Pagamento seguro</span>
                <span>⚡ Acesso imediato</span>
                <span>📅 Sem assinatura</span>
              </p>
            </div>
          </motion.section>
        )}

        {/* Master Report Content */}
        <div className={cn("space-y-12 transition-all duration-700", !isMasterUnlocked && "blur-md pointer-events-none select-none opacity-50")}>
          {isMasterUnlocked && (
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex items-center gap-3 text-emerald-700 font-bold text-sm mb-8">
              <CheckCircle2 className="w-5 h-5" /> Relatório Master Desbloqueado!
            </div>
          )}
          
          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Interpretação e Correlações (Relatório Master)</h2>
            <div className="space-y-6">
              {data.systemAnalysis.map((system, i) => (
                <div key={i} className={cn(
                  "bg-white p-8 rounded-3xl border-l-4 shadow-sm",
                  system.score > 80 ? "border-emerald-200" : system.score > 60 ? "border-amber-200" : "border-red-200"
                )}>
                  <div className="flex items-center gap-3 mb-4">
                    <Activity className={cn(
                      "w-5 h-5",
                      system.score > 80 ? "text-emerald-500" : system.score > 60 ? "text-amber-500" : "text-red-500"
                    )} />
                    <h3 className="font-bold text-lg">{system.system}</h3>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-line">{system.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Recomendações Personalizadas</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {data.recommendations.map((rec, i) => {
                const getIcon = (cat: string) => {
                  if (cat.toLowerCase().includes('nutrição') || cat.toLowerCase().includes('alimentação')) return <Utensils className="w-5 h-5 text-emerald-500" />;
                  if (cat.toLowerCase().includes('estilo de vida')) return <Activity className="w-5 h-5 text-amber-500" />;
                  if (cat.toLowerCase().includes('suplementação')) return <Zap className="w-5 h-5 text-indigo-500" />;
                  return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
                };

                return (
                  <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      {getIcon(rec.category)}
                      <h3 className="font-bold text-sm">{rec.category}</h3>
                    </div>
                    <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">{rec.text}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Perguntas para o Médico</h2>
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <FileText className="w-5 h-5 text-brand-main" />
                <h3 className="font-bold text-lg">Leva estas perguntas à tua consulta</h3>
              </div>
              <div className="space-y-4">
                {data.doctorQuestions.map((q, i) => (
                  <div key={i} className="flex gap-4 items-start p-4 bg-gray-50 rounded-2xl">
                    <span className="bg-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-brand-main shadow-sm shrink-0">{i+1}</span>
                    <p className="text-sm text-gray-600 font-medium">{q}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Pilares do teu Estilo de Vida</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { 
                  icon: <Moon className="w-5 h-5 text-brand-main" />, 
                  title: "Sono e recuperação", 
                  importance: "Essencial para a reparação celular e equilíbrio hormonal.",
                  link: "O sono inadequado está ligado ao aumento de marcadores inflamatórios (como a Proteína C-Reativa) e resistência à insulina."
                },
                { 
                  icon: <Utensils className="w-5 h-5 text-emerald-500" />, 
                  title: "Alimentação", 
                  importance: "A base para o fornecimento de nutrientes e energia ao organismo.",
                  link: "Influencia diretamente os níveis de colesterol, glicose e a saúde da microbiota intestinal."
                },
                { 
                  icon: <Activity className="w-5 h-5 text-brand-accent" />, 
                  title: "Movimento e atividade física", 
                  importance: "Melhora a função cardiovascular e a sensibilidade à insulina.",
                  link: "Aumenta o \"bom\" colesterol (HDL) e ajuda no controlo da glicemia em jejum."
                },
                { 
                  icon: <Smile className="w-5 h-5 text-brand-main" />, 
                  title: "Gestão de stress e emoções", 
                  importance: "O stress crónico eleva o cortisol, o que pode desregular o sistema imunitário.",
                  link: "Níveis elevados de stress estão associados a maior risco cardiometabólico e inflamação sistémica."
                },
                { 
                  icon: <Users className="w-5 h-5 text-brand-accent" />, 
                  title: "Relações e apoio social", 
                  importance: "Conexões humanas saudáveis reduzem o risco de doenças crónicas e depressão.",
                  link: "O isolamento social está correlacionado com piores resultados de saúde e maior mortalidade."
                },
                { 
                  icon: <Ban className="w-5 h-5 text-red-500" />, 
                  title: "Substâncias (álcool, tabaco, outras)", 
                  importance: "O consumo de substâncias tóxicas sobrecarrega o fígado e aumenta o stress oxidativo.",
                  link: "O tabaco e o álcool elevam significativamente o risco de doenças cardiovasculares e cancro."
                }
              ].map((pilar, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    {pilar.icon}
                    <h3 className="font-bold text-sm">{pilar.title}</h3>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-700 font-medium">{pilar.importance}</p>
                    <p className="text-sm text-gray-500 leading-relaxed italic">{pilar.link}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Terapias Integrativas com Evidência</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  title: "Mindfulness/meditação",
                  help: "Ajuda na redução do stress, ansiedade e melhoria da qualidade do sono.",
                  evidence: "O nível de evidência é forte para a gestão de sintomas psicológicos e bem-estar geral.",
                  note: "Deve ser usada como complemento, não como substituto de tratamentos médicos."
                },
                {
                  title: "Yoga ou Tai Chi",
                  help: "Útil para melhorar a flexibilidade, o equilíbrio e reduzir a dor crónica.",
                  evidence: "Apresenta evidência moderada a forte na melhoria da qualidade de vida em diversas condições.",
                  note: "Deve ser usada como complemento, não como substituto de tratamentos médicos."
                },
                {
                  title: "Acupuntura",
                  help: "Frequentemente utilizada para o alívio de dores crónicas e náuseas.",
                  evidence: "O nível de evidência é moderado para várias condições de dor e recuperação.",
                  note: "Deve ser usada como complemento, não como substituto de tratamentos médicos."
                },
                {
                  title: "Programas estruturados de gestão de stress",
                  help: "Eficazes na redução da carga alostática e melhoria da saúde cardiovascular.",
                  evidence: "Evidência moderada no apoio à saúde mental e física.",
                  note: "Deve ser usada como complemento, não como substituto de tratamentos médicos."
                },
                {
                  title: "Terapia cognitivo-comportamental (TCC)",
                  help: "Fundamental para a mudança sustentável de comportamentos como alimentação e exercício.",
                  evidence: "Nível de evidência forte para a modificação de hábitos e gestão de doenças crónicas.",
                  note: "Deve ser usada como complemento, não como substituto de tratamentos médicos."
                }
              ].map((terapia, i) => (
                <div key={i} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm border-t-4 border-t-brand-main/20">
                  <h3 className="font-bold text-sm mb-3 text-brand-accent">{terapia.title}</h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 leading-relaxed">{terapia.help}</p>
                    <p className="text-sm text-gray-600 leading-relaxed font-medium">{terapia.evidence}</p>
                    <p className="text-xs text-brand-main font-bold uppercase tracking-tighter">{terapia.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-6">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Segurança em Medicina Integrativa</h2>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-red-50 shadow-sm space-y-6">
              <p className="text-sm text-gray-600 leading-relaxed">
                A tua segurança é a nossa prioridade. Antes de iniciares qualquer terapia complementar ou alteração significativa, considera os seguintes pontos fundamentais:
              </p>
              <ul className="space-y-4">
                {[
                  "Procura ajuda médica imediata em caso de sintomas graves ou agudos; estratégias integrativas não substituem cuidados de emergência.",
                  "Existe o risco de interações entre suplementos/fitoterápicos e medicamentos convencionais, o que pode causar toxicidade ou reduzir a eficácia dos tratamentos.",
                  "Informa sempre o teu médico sobre todos os suplementos, plantas medicinais e terapias que estás a utilizar.",
                  "Lembra-te que esta aplicação é uma ferramenta educativa: não faz diagnósticos nem prescreve tratamentos."
                ].map((bullet, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                    <p className="text-sm text-gray-600 leading-relaxed">{bullet}</p>
                  </li>
                ))}
              </ul>
              <div className="pt-6 border-t border-red-50">
                <p className="text-sm text-red-600 font-bold text-center italic">
                  “Nunca substituas uma avaliação médica presencial por conteúdos online. Em caso de dúvida ou agravamento de sintomas, procura sempre o teu médico.”
                </p>
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-5 h-5 text-emerald-500" />
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Plano de Acompanhamento</h2>
            </div>
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
              <div className="space-y-4">
                <p className="text-sm text-gray-600 leading-relaxed">
                  A monitorização regular é fundamental para avaliar a eficácia das mudanças implementadas. O teu médico pode sugerir repetir estas análises em 3 a 6 meses, dependendo do teu caso específico e dos objetivos de saúde traçados.
                </p>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Utiliza este painel ao longo do tempo para acompanhar a evolução dos teus marcadores. Ver a melhoria dos números pode ser uma excelente motivação para manter hábitos saudáveis, sempre sob supervisão clínica.
                </p>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-2xl space-y-4">
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Info className="w-4 h-4 text-brand-main" />
                  Dicas para preparar consultas futuras:
                </h3>
                <ul className="grid md:grid-cols-2 gap-4">
                  {[
                    "Regista diariamente os teus níveis de energia, qualidade do sono, humor e peso.",
                    "Anota todas as mudanças de estilo de vida e novos suplementos que tenhas iniciado.",
                    "Leve uma lista de dúvidas específicas sobre os teus resultados, medicamentos e terapias integrativas.",
                    "Partilha com o teu médico como te sentes em relação ao plano de tratamento atual."
                  ].map((tip, i) => (
                    <li key={i} className="flex gap-3 items-start">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-600 leading-relaxed">{tip}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* Footer Disclaimer */}
        <div className="mt-24 pt-12 border-t border-gray-100 text-center">
          <div className="bg-red-50 border border-red-100 p-8 rounded-3xl max-w-2xl mx-auto mb-12 shadow-sm">
            <div className="flex items-center justify-center gap-2 text-red-600 font-bold mb-4">
              <AlertCircle className="w-5 h-5" />
              <span>Aviso Legal Importante</span>
            </div>
            <p className="text-sm text-red-900 leading-relaxed font-medium">
              Este conteúdo é puramente informativo e baseia-se numa análise de inteligência artificial integrativa. 
              <span className="block mt-2 font-extrabold">Não substitui, em circunstância alguma, a consulta, o diagnóstico ou o tratamento médico profissional.</span>
              Nunca inicies, alteres ou suspendas qualquer tratamento ou medicação sem falar primeiro com o teu médico assistente. A tua saúde é a prioridade.
            </p>
          </div>
          <div className="flex flex-col items-center gap-6">
            <button 
              id="download-pdf-btn-footer"
              onClick={onPrintClick}
              className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-2xl font-bold hover:bg-gray-50 transition-all flex items-center gap-2 shadow-sm print:hidden"
            >
              <Download className="w-4 h-4" /> Guardar PDF do Relatório
            </button>
            <div className="flex justify-center gap-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest print:hidden">
              <span>© 2026 IntegralAI Saúde</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
