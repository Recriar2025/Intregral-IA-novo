import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ClipboardList, 
  AlertCircle, 
  MessageSquare, 
  Zap, 
  Heart, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Info,
  User,
  Mail,
  Calendar,
  Scale,
  Ruler
} from 'lucide-react';
import { QuestionnaireData } from '../types';

interface QuestionnaireProps {
  onComplete: (data: QuestionnaireData) => void;
  onBack: () => void;
}

const steps = [
  'Motivo da Análise',
  'Dados Biométricos',
  'Histórico & Hábitos',
  'Sintomas',
  'Contacto'
];

const Questionnaire: React.FC<QuestionnaireProps> = ({ onComplete, onBack }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showErrors, setShowErrors] = useState(false);
  const [formData, setFormData] = useState<Partial<QuestionnaireData>>({
    reason: '',
    sex: 'Feminino',
    birthDate: '',
    age: 0,
    height: 170,
    weight: 70,
    bmi: 24.2,
    bmiStatus: 'Peso saudável',
    conditions: [],
    medications: '',
    supplements: '',
    sleepHours: 7,
    stressLevel: 3,
    physicalActivity: '',
    dietType: '',
    symptoms: [],
    observations: '',
    fullName: '',
    email: '',
    confirmEmail: '',
    acceptedTerms: false,
    acceptedDisclaimer: false,
    acceptedMarketing: false
  });

  // Calculate Age from BirthDate
  useEffect(() => {
    if (formData.birthDate) {
      const birth = new Date(formData.birthDate);
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      setFormData(prev => ({ ...prev, age }));
    }
  }, [formData.birthDate]);

  // Calculate BMI
  useEffect(() => {
    if (formData.weight && formData.height) {
      const heightInMeters = formData.height / 100;
      const bmi = parseFloat((formData.weight / (heightInMeters * heightInMeters)).toFixed(1));
      
      let bmiStatus = '';
      if (bmi < 18.5) bmiStatus = 'Baixo peso';
      else if (bmi < 25) bmiStatus = 'Peso saudável';
      else if (bmi < 30) bmiStatus = 'Sobrepeso';
      else bmiStatus = 'Obesidade';

      setFormData(prev => ({ ...prev, bmi, bmiStatus }));
    }
  }, [formData.weight, formData.height]);

  const handleNext = () => {
    if (currentStep === 5) {
      const isStep5Valid = formData.fullName && 
                           formData.email && 
                           formData.email === formData.confirmEmail && 
                           formData.acceptedTerms && 
                           formData.acceptedDisclaimer;
      
      if (!isStep5Valid) {
        setShowErrors(true);
        return;
      }
    }

    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
      setShowErrors(false);
      window.scrollTo(0, 0);
    } else {
      onComplete(formData as QuestionnaireData);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    } else {
      onBack();
    }
  };

  const updateField = (field: keyof QuestionnaireData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayField = (field: 'conditions' | 'symptoms', value: string) => {
    setFormData(prev => {
      const current = prev[field] as string[];
      if (current.includes(value)) {
        return { ...prev, [field]: current.filter(v => v !== value) };
      } else {
        return { ...prev, [field]: [...current, value] };
      }
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight">Qual é o principal motivo desta análise?</h2>
              <p className="text-gray-500">Selecione a opção que melhor descreve o seu caso</p>
            </div>
            <div className="grid gap-4">
              {[
                { id: 'checkup', icon: <ClipboardList className="text-brand-main" />, title: 'Check-up de rotina', desc: 'Quero perceber o meu estado geral de saúde' },
                { id: 'chronic', icon: <AlertCircle className="text-brand-accent" />, title: 'Acompanhamento de condição crónica', desc: 'Tenho uma condição diagnosticada e quero monitorizar' },
                { id: 'symptoms', icon: <MessageSquare className="text-brand-main" />, title: 'Investigação de sintomas', desc: 'Tenho sintomas sem explicação e quero perceber' },
                { id: 'performance', icon: <Zap className="text-brand-accent" />, title: 'Otimização de performance', desc: 'Quero maximizar energia, foco e bem-estar' },
                { id: 'pregnancy', icon: <Heart className="text-brand-main" />, title: 'Preparação para gravidez', desc: 'Quero garantir que estou em ótima condição' },
              ].map((option) => (
                <button
                  key={option.id}
                  onClick={() => updateField('reason', option.title)}
                  className={`flex items-center gap-6 p-6 rounded-3xl border-2 transition-all text-left ${
                    formData.reason === option.title 
                      ? 'border-brand-main bg-brand-main/5 shadow-md' 
                      : 'border-gray-100 hover:border-brand-main/20 bg-white'
                  }`}
                >
                  <div className={`p-4 rounded-2xl ${formData.reason === option.title ? 'bg-white' : 'bg-gray-50'}`}>
                    {option.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{option.title}</h4>
                    <p className="text-sm text-gray-400">{option.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight">Os seus dados de saúde</h2>
              <p className="text-gray-500">Estes dados personalizam a análise integrativa</p>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-8">
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Sexo biológico</label>
                <div className="grid grid-cols-2 gap-4">
                  {['Feminino', 'Masculino'].map((s) => (
                    <button
                      key={s}
                      onClick={() => updateField('sex', s)}
                      className={`py-4 rounded-2xl font-bold border-2 transition-all ${
                        formData.sex === s 
                          ? 'border-brand-main bg-brand-main/5 text-brand-accent' 
                          : 'border-gray-100 text-gray-400 hover:border-brand-main/20'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" /> Data de nascimento
                  </label>
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => updateField('birthDate', e.target.value)}
                    className="w-full p-4 rounded-2xl border border-gray-100 focus:border-brand-main focus:ring-2 focus:ring-brand-main/10 outline-none transition-all"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700">Idade</label>
                  <div className="w-full p-4 rounded-2xl border border-gray-100 bg-gray-50 text-gray-400 font-medium">
                    {formData.age ? `${formData.age} anos` : '---'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-gray-400" /> Altura (cm)
                  </label>
                  <input
                    type="number"
                    value={formData.height}
                    onChange={(e) => updateField('height', parseInt(e.target.value))}
                    className="w-full p-4 rounded-2xl border border-gray-100 focus:border-brand-main focus:ring-2 focus:ring-brand-main/10 outline-none transition-all"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Scale className="w-4 h-4 text-gray-400" /> Peso (kg)
                  </label>
                  <input
                    type="number"
                    value={formData.weight}
                    onChange={(e) => updateField('weight', parseInt(e.target.value))}
                    className="w-full p-4 rounded-2xl border border-gray-100 focus:border-brand-main focus:ring-2 focus:ring-brand-main/10 outline-none transition-all"
                  />
                </div>
              </div>

              <div className={`p-4 rounded-2xl flex items-center gap-3 border transition-all ${
                formData.bmiStatus === 'Peso saudável' 
                  ? 'bg-brand-main/10 border-brand-main/20 text-brand-accent' 
                  : 'bg-amber-50 border-amber-100 text-amber-700'
              }`}>
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-bold">IMC: {formData.bmi} — {formData.bmiStatus}</span>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight">Historial clínico e estilo de vida</h2>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-8">
              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Condições médicas diagnosticadas</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    'Diabetes', 'Hipertensão', 'Doenças autoimunes', 'Nenhuma',
                    'Hipotiroidismo', 'Dislipidemia', 'Depressão / Ansiedade'
                  ].map((condition) => (
                    <label key={condition} className="flex items-center gap-3 p-3 rounded-xl border border-gray-50 hover:bg-gray-50 cursor-pointer transition-all">
                      <input
                        type="checkbox"
                        checked={formData.conditions?.includes(condition)}
                        onChange={() => toggleArrayField('conditions', condition)}
                        className="w-5 h-5 rounded border-gray-300 text-brand-main focus:ring-brand-main"
                      />
                      <span className="text-sm text-gray-600">{condition}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Medicamentos atuais</label>
                <input
                  type="text"
                  placeholder="Nome, dose e frequência (ex.: Levotiroxina 50mcg, 1x/dia)"
                  value={formData.medications}
                  onChange={(e) => updateField('medications', e.target.value)}
                  className="w-full p-4 rounded-2xl border border-gray-100 focus:border-brand-main focus:ring-2 focus:ring-brand-main/10 outline-none transition-all"
                />
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Suplementos atuais</label>
                <input
                  type="text"
                  placeholder="Ex.: Vitamina D 2000 UI, Magnésio 300 mg"
                  value={formData.supplements}
                  onChange={(e) => updateField('supplements', e.target.value)}
                  className="w-full p-4 rounded-2xl border border-gray-100 focus:border-brand-main focus:ring-2 focus:ring-brand-main/10 outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-gray-700">Horas de sono</label>
                    <span className="text-brand-main font-bold">{formData.sleepHours}h</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="12"
                    step="1"
                    value={formData.sleepHours}
                    onChange={(e) => updateField('sleepHours', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-brand-main"
                  />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-gray-700">Nível de stress (1–5)</label>
                    <span className="text-brand-main font-bold">{formData.stressLevel}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={formData.stressLevel}
                    onChange={(e) => updateField('stressLevel', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-brand-main"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Atividade física</label>
                <div className="grid grid-cols-2 gap-3">
                  {['Sedentário', '1-2×/semana', '3-4×/semana', 'Diariamente'].map((act) => (
                    <button
                      key={act}
                      onClick={() => updateField('physicalActivity', act)}
                      className={`p-4 rounded-2xl border-2 font-medium transition-all ${
                        formData.physicalActivity === act 
                          ? 'border-brand-main bg-brand-main/5 text-brand-accent' 
                          : 'border-gray-100 text-gray-500 hover:border-brand-main/20'
                      }`}
                    >
                      {act}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Tipo de dieta principal</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {['Omnívora', 'Vegetariana', 'Vegana', 'Mediterrânea', 'Low-carb', 'Outra'].map((diet) => (
                    <button
                      key={diet}
                      onClick={() => updateField('dietType', diet)}
                      className={`p-4 rounded-2xl border-2 font-medium transition-all ${
                        formData.dietType === diet 
                          ? 'border-brand-main bg-brand-main/5 text-brand-accent' 
                          : 'border-gray-100 text-gray-500 hover:border-brand-main/20'
                      }`}
                    >
                      {diet}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight">Sintomas nos últimos 3 meses</h2>
              <p className="text-gray-500">Selecione todos os que se aplicam</p>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-8">
              <div className="grid grid-cols-1 gap-3">
                {[
                  'Fadiga persistente ou cansaço excessivo',
                  'Queda de cabelo ou cabelo fraco',
                  'Névoa mental (dificuldade de concentração, esquecimentos)',
                  'Alterações digestivas (inchaço, gases, obstipação, diarreia)',
                  'Dores articulares ou musculares',
                  'Alterações de humor, ansiedade ou tristeza',
                  'Dificuldade em perder peso apesar de esforço',
                  'Pele seca, acne ou alterações na pele',
                  'Palpitações ou batimento cardíaco irregular',
                  'Intolerância ao frio ou ao calor',
                  'Nenhum dos anteriores'
                ].map((symptom) => (
                  <label key={symptom} className="flex items-center gap-4 p-4 rounded-2xl border border-gray-50 hover:bg-gray-50 cursor-pointer transition-all">
                    <input
                      type="checkbox"
                      checked={formData.symptoms?.includes(symptom)}
                      onChange={() => toggleArrayField('symptoms', symptom)}
                      className="w-6 h-6 rounded border-gray-300 text-brand-main focus:ring-brand-main"
                    />
                    <span className="text-gray-700 font-medium">{symptom}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-gray-700">Observações adicionais (opcional)</label>
                <textarea
                  placeholder="Descreva o que considera relevante para a sua análise..."
                  rows={4}
                  value={formData.observations}
                  onChange={(e) => updateField('observations', e.target.value)}
                  className="w-full p-4 rounded-2xl border border-gray-100 focus:border-brand-main focus:ring-2 focus:ring-brand-main/10 outline-none transition-all resize-none"
                />
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold tracking-tight">Quase lá!</h2>
              <p className="text-gray-500">Precisamos de alguns dados para enviar o seu relatório</p>
            </div>
            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm space-y-8">
              <div className="space-y-6">
                <div className="space-y-4">
                  <label className={`text-sm font-bold flex items-center gap-2 transition-colors ${showErrors && !formData.fullName ? 'text-red-500' : 'text-gray-700'}`}>
                    <User className={`w-4 h-4 ${showErrors && !formData.fullName ? 'text-red-500' : 'text-gray-400'}`} /> Nome completo *
                  </label>
                  <input
                    type="text"
                    placeholder="Ex.: João Ferreira"
                    value={formData.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    className={`w-full p-4 rounded-2xl border focus:ring-2 outline-none transition-all ${
                      showErrors && !formData.fullName 
                        ? 'border-red-500 focus:ring-red-500/10' 
                        : 'border-gray-100 focus:border-brand-main focus:ring-brand-main/10'
                    }`}
                  />
                  {showErrors && !formData.fullName && (
                    <p className="text-[10px] text-red-500 font-bold ml-1">O nome completo é obrigatório.</p>
                  )}
                </div>
                <div className="space-y-4">
                  <label className={`text-sm font-bold flex items-center gap-2 transition-colors ${showErrors && !formData.email ? 'text-red-500' : 'text-gray-700'}`}>
                    <Mail className={`w-4 h-4 ${showErrors && !formData.email ? 'text-red-500' : 'text-gray-400'}`} /> E-mail *
                  </label>
                  <input
                    type="email"
                    placeholder="joao.ferreira@email.com"
                    value={formData.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    className={`w-full p-4 rounded-2xl border focus:ring-2 outline-none transition-all ${
                      showErrors && !formData.email 
                        ? 'border-red-500 focus:ring-red-500/10' 
                        : 'border-gray-100 focus:border-brand-main focus:ring-brand-main/10'
                    }`}
                  />
                  {showErrors && !formData.email && (
                    <p className="text-[10px] text-red-500 font-bold ml-1">O e-mail é obrigatório.</p>
                  )}
                </div>
                <div className="space-y-4">
                  <label className={`text-sm font-bold transition-colors ${showErrors && formData.email !== formData.confirmEmail ? 'text-red-500' : 'text-gray-700'}`}>
                    Confirmar e-mail *
                  </label>
                  <input
                    type="email"
                    placeholder="Repita o e-mail"
                    value={formData.confirmEmail}
                    onChange={(e) => updateField('confirmEmail', e.target.value)}
                    className={`w-full p-4 rounded-2xl border focus:ring-2 outline-none transition-all ${
                      showErrors && formData.email !== formData.confirmEmail 
                        ? 'border-red-500 focus:ring-red-500/10' 
                        : 'border-gray-100 focus:border-brand-main focus:ring-brand-main/10'
                    }`}
                  />
                  {showErrors && formData.email !== formData.confirmEmail && (
                    <p className="text-[10px] text-red-500 font-bold ml-1">Os e-mails não coincidem.</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={formData.acceptedTerms}
                      onChange={(e) => updateField('acceptedTerms', e.target.checked)}
                      className={`mt-1 w-5 h-5 rounded border-gray-300 focus:ring-brand-main transition-colors ${
                        showErrors && !formData.acceptedTerms ? 'border-red-500 text-red-500' : 'text-brand-main'
                      }`}
                    />
                    <span className={`text-xs leading-relaxed transition-colors ${
                      showErrors && !formData.acceptedTerms ? 'text-red-500 font-bold' : 'text-gray-500 group-hover:text-gray-700'
                    }`}>
                      Aceito os Termos de Serviço e a Política de Privacidade (RGPD) *
                    </span>
                  </label>
                </div>
                <div className="space-y-1">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={formData.acceptedDisclaimer}
                      onChange={(e) => updateField('acceptedDisclaimer', e.target.checked)}
                      className={`mt-1 w-5 h-5 rounded border-gray-300 focus:ring-brand-main transition-colors ${
                        showErrors && !formData.acceptedDisclaimer ? 'border-red-500 text-red-500' : 'text-brand-main'
                      }`}
                    />
                    <span className={`text-xs leading-relaxed transition-colors ${
                      showErrors && !formData.acceptedDisclaimer ? 'text-red-500 font-bold' : 'text-gray-500 group-hover:text-gray-700'
                    }`}>
                      Compreendo que este relatório é informativo e educativo, não constitui diagnóstico médico nem substitui consulta com profissional de saúde *
                    </span>
                  </label>
                </div>
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.acceptedMarketing}
                    onChange={(e) => updateField('acceptedMarketing', e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-gray-300 text-brand-main focus:ring-brand-main"
                  />
                  <span className="text-xs text-gray-500 leading-relaxed group-hover:text-gray-700 transition-colors">
                    Autorizo o envio de mensagens sobre melhorias, novidades e promoções do IntegraMed para o meu e-mail.
                  </span>
                </label>
              </div>

              <div className="bg-brand-main/5 p-4 rounded-2xl flex items-start gap-3 border border-brand-main/10">
                <ShieldCheck className="w-5 h-5 text-brand-main shrink-0 mt-0.5" />
                <p className="text-[10px] text-brand-accent leading-relaxed">
                  Os seus dados são encriptados (AES-256) e nunca partilhados com terceiros. Pode solicitar a eliminação a qualquer momento.
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg py-12 px-6">
      <div className="max-w-2xl mx-auto space-y-12">
        {/* Progress Bar */}
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs font-bold text-brand-main uppercase tracking-widest">
            <span>Passo {currentStep} de {steps.length}</span>
            <span>{steps[currentStep - 1]}</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / steps.length) * 100}%` }}
              className="h-full bg-brand-main"
            />
          </div>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex gap-4 pt-8">
          <button
            onClick={handlePrev}
            className="flex-1 bg-white border border-gray-200 text-gray-600 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar
          </button>
          <button
            onClick={handleNext}
            disabled={currentStep === 1 && !formData.reason}
            className="flex-[2] bg-brand-main text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-accent transition-all shadow-lg shadow-brand-main/10 disabled:opacity-50"
          >
            {currentStep === steps.length ? 'Finalizar e Analisar' : 'Continuar'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Questionnaire;
