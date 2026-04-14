import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import SuccessPage from './components/SuccessPage';
import AdminPanel from './components/AdminPanel';
import Questionnaire from './components/Questionnaire';
import { AnalysisData, QuestionnaireData } from './types';

type Screen = 'landing' | 'questionnaire' | 'dashboard' | 'success';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('landing');
  console.log('App renderizando, path:', window.location.pathname, 'screen:', currentScreen);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(() => {
    const saved = localStorage.getItem('analysisData');
    return saved ? JSON.parse(saved) : null;
  });
  const [questionnaireData, setQuestionnaireData] = useState<QuestionnaireData | null>(() => {
    const saved = localStorage.getItem('questionnaireData');
    return saved ? JSON.parse(saved) : null;
  });
  const [isMasterUnlocked, setIsMasterUnlocked] = useState(() => {
    return localStorage.getItem('isMasterUnlocked') === 'true';
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [shouldPrint, setShouldPrint] = useState(false);

  useEffect(() => {
    if (analysisData) localStorage.setItem('analysisData', JSON.stringify(analysisData));
    else localStorage.removeItem('analysisData');
  }, [analysisData]);

  useEffect(() => {
    if (questionnaireData) localStorage.setItem('questionnaireData', JSON.stringify(questionnaireData));
    else localStorage.removeItem('questionnaireData');
  }, [questionnaireData]);

  useEffect(() => {
    localStorage.setItem('isMasterUnlocked', String(isMasterUnlocked));
  }, [isMasterUnlocked]);

  const handleAnalyze = async (files: File[]) => {
    setPendingFiles(files);
    setCurrentScreen('questionnaire');
  };

  const handleQuestionnaireComplete = async (questionnaireData: QuestionnaireData) => {
    setIsAnalyzing(true);
    try {
      setQuestionnaireData(questionnaireData);
      
      // Record user activity
      fetch('/api/record-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: questionnaireData.email,
          fullName: questionnaireData.fullName,
          type: 'inicio_analise'
        })
      }).catch(err => console.error('Erro ao gravar atividade:', err));

      const formData = new FormData();
      if (pendingFiles && pendingFiles.length > 0) {
        pendingFiles.forEach(file => {
          formData.append('files', file);
        });
      }
      formData.append('questionnaireJSON', JSON.stringify(questionnaireData));

      const responseAnalyze = await fetch('/api/analyze', {
        method: 'POST',
        body: formData
      });
      
      if (!responseAnalyze.ok) {
        const errData = await responseAnalyze.json();
        throw new Error(errData.error || 'Erro na análise do servidor');
      }

      const data = await responseAnalyze.json();
      
      // Add patient info to the data for display
      data.patientInfo = {
        fullName: questionnaireData.fullName,
        age: questionnaireData.age,
        bmi: questionnaireData.bmi,
        bmiStatus: questionnaireData.bmiStatus
      };

      setAnalysisData(data);
      setCurrentScreen('dashboard');
    } catch (error: any) {
      console.error('Erro na análise:', error);
      alert(`Erro: ${error.message || 'Erro desconhecido'}. Por favor, tenta novamente.`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('session_id')) {
      setIsMasterUnlocked(true);
      setCurrentScreen('success');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const detectCurrency = () => {
    const lang = navigator.language.toLowerCase();
    if (lang.includes('br')) return 'brl';
    if (lang.includes('us')) return 'usd';
    return 'eur';
  };

  const handleUnlock = async () => {
    if (!questionnaireData) return;
    
    setIsUnlocking(true);
    try {
      const currency = detectCurrency();
      const response = await fetch('/api/create-master-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: questionnaireData.email,
          currency: currency
        })
      });
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setIsUnlocking(false);
        alert("Erro no checkout: " + (data.error || "Erro desconhecido"));
      }
    } catch (error) {
      setIsUnlocking(false);
      alert("Erro ao conectar com o servidor.");
    }
  };

  const handleApplyVoucher = async (code: string) => {
    if (!questionnaireData) return false;
    
    try {
      const response = await fetch('/api/validate-voucher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code,
          email: questionnaireData.email
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setIsMasterUnlocked(true);
        // Record unlock activity
        fetch('/api/record-activity', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: questionnaireData.email,
            fullName: questionnaireData.fullName,
            type: `voucher_master_unlock: ${code}`
          })
        }).catch(err => console.error('Erro ao gravar atividade:', err));
        
        return true;
      } else {
        alert(data.error || "Cupão inválido.");
        return false;
      }
    } catch (error) {
      alert("Erro ao validar cupão.");
      return false;
    }
  };

  const handleViewReport = () => {
    setShouldPrint(false);
    setCurrentScreen('dashboard');
  };

  const handleBackToDashboard = () => {
    setShouldPrint(false);
    setCurrentScreen('dashboard');
  };

  const handlePrintFromSuccess = () => {
    setIsMasterUnlocked(true);
    setShouldPrint(true);
    setCurrentScreen('dashboard');
  };

  const handleReset = () => {
    setAnalysisData(null);
    setIsMasterUnlocked(false);
    setQuestionnaireData(null);
    localStorage.removeItem('analysisData');
    localStorage.removeItem('questionnaireData');
    localStorage.removeItem('isMasterUnlocked');
    setCurrentScreen('landing');
  };

  // Admin Route
  if (window.location.pathname === '/admin' || window.location.pathname === '/admin/') {
    return <AdminPanel />;
  }

  let screenContent;
  switch (currentScreen) {
    case 'landing':
      screenContent = <LandingPage onAnalyze={handleAnalyze} isLoading={isAnalyzing} />;
      break;
    case 'questionnaire':
      screenContent = <Questionnaire onComplete={handleQuestionnaireComplete} onBack={() => setCurrentScreen('landing')} />;
      break;
    case 'dashboard':
      screenContent = analysisData ? (
        <Dashboard 
          data={analysisData}
          userData={questionnaireData!}
          isMasterUnlocked={isMasterUnlocked} 
          onUnlock={handleUnlock} 
          onApplyVoucher={handleApplyVoucher}
          onNewAnalysis={handleReset}
          autoPrint={shouldPrint}
          isUnlocking={isUnlocking}
        />
      ) : <LandingPage onAnalyze={handleAnalyze} isLoading={isAnalyzing} />;
      break;
    case 'success':
      screenContent = <SuccessPage onViewReport={handleViewReport} onPrintReport={handlePrintFromSuccess} onBack={handleBackToDashboard} />;
      break;
    default:
      screenContent = <LandingPage onAnalyze={handleAnalyze} isLoading={isAnalyzing} />;
  }

  return (
    <div className="relative min-h-screen">
      {screenContent}
      
      {/* Loading Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 bg-brand-bg/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
          <div className="w-16 h-16 border-4 border-brand-main/10 border-t-brand-main rounded-full animate-spin mb-8" />
          <h2 className="text-2xl font-extrabold mb-2 text-brand-text">A processar a tua análise…</h2>
          <p className="text-gray-400">A nossa IA está a analisar os teus marcadores com visão integrativa.</p>
          <p className="text-xs text-gray-500 mt-4">Isto pode demorar até 15 segundos.</p>
        </div>
      )}
    </div>
  );
}
