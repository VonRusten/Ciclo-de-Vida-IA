import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { aiSystemAPI, normativeAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Checkbox } from '../components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Progress } from '../components/ui/progress';
import {
  Scale,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Info,
  FileText,
  AlertOctagon,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';

const RISK_LEVEL_CONFIG = {
  prohibited: {
    icon: XCircle,
    color: 'text-red-500',
    bgColor: 'bg-red-500/20',
    borderColor: 'border-red-500/30',
    label: 'INACEPTABLE (Prohibido)',
  },
  high: {
    icon: AlertTriangle,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/20',
    borderColor: 'border-orange-500/30',
    label: 'Alto Riesgo',
  },
  limited: {
    icon: Info,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-500/30',
    label: 'Riesgo Limitado',
  },
  minimal: {
    icon: CheckCircle2,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/20',
    borderColor: 'border-emerald-500/30',
    label: 'Riesgo Mínimo',
  },
};

export const NormativeClassification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [systems, setSystems] = useState([]);
  const [selectedSystem, setSelectedSystem] = useState(searchParams.get('systemId') || '');
  const [questionnaire, setQuestionnaire] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answers, setAnswers] = useState({});
  const [questionHistory, setQuestionHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (questionnaire && selectedSystem && !currentQuestion) {
      // Start with first question
      const startId = questionnaire.startId;
      const startQ = questionnaire.questions.find(q => q.id === startId);
      setCurrentQuestion(startQ);
      setQuestionHistory([startId]);
    }
  }, [questionnaire, selectedSystem]);

  const fetchData = async () => {
    try {
      const [sysRes, qRes] = await Promise.all([
        aiSystemAPI.list(),
        fetch(`${process.env.REACT_APP_BACKEND_URL}/api/normative/questionnaire`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }).then(r => r.json()),
      ]);
      // Filter to show only unclassified systems
      setSystems((sysRes.data || []).filter(s => !s.classification_completed));
      setQuestionnaire(qRes);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, value, justification = '') => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: { answer: value, justification }
    }));
  };

  const handleMultiAnswer = (questionId, optionValue, checked) => {
    setAnswers(prev => {
      const current = prev[questionId]?.answer || [];
      const newAnswer = checked 
        ? [...current, optionValue]
        : current.filter(v => v !== optionValue);
      return {
        ...prev,
        [questionId]: { answer: newAnswer, justification: prev[questionId]?.justification || '' }
      };
    });
  };

  const getNextQuestionId = (question, answer) => {
    const routes = question.routes || {};
    
    if (Array.isArray(answer)) {
      // For multi-select, check each answer in order
      for (const ans of answer) {
        if (routes[ans]) return routes[ans];
      }
      return routes.default || 'END';
    }
    
    return routes[answer] || routes.default || 'END';
  };

  const handleNext = () => {
    if (!currentQuestion) return;
    
    const answer = answers[currentQuestion.id]?.answer;
    if (!answer || (Array.isArray(answer) && answer.length === 0)) {
      toast.error('Por favor selecciona una respuesta');
      return;
    }

    const nextId = getNextQuestionId(currentQuestion, answer);
    
    if (nextId === 'END') {
      handleSubmit();
      return;
    }

    const nextQuestion = questionnaire.questions.find(q => q.id === nextId);
    if (nextQuestion) {
      setCurrentQuestion(nextQuestion);
      setQuestionHistory(prev => [...prev, nextId]);
    } else {
      // If next question not found, end the questionnaire
      handleSubmit();
    }
  };

  const handlePrev = () => {
    if (questionHistory.length <= 1) return;
    
    const newHistory = [...questionHistory];
    newHistory.pop(); // Remove current
    const prevId = newHistory[newHistory.length - 1];
    
    const prevQuestion = questionnaire.questions.find(q => q.id === prevId);
    if (prevQuestion) {
      setCurrentQuestion(prevQuestion);
      setQuestionHistory(newHistory);
    }
  };

  const handleSubmit = async () => {
    if (!selectedSystem) {
      toast.error('Selecciona un sistema de IA');
      return;
    }

    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([qId, data]) => ({
        question_id: qId,
        answer: data.answer,
        justification: data.justification,
      }));

      // Use the new unified API
      const res = await aiSystemAPI.classify(selectedSystem, formattedAnswers);

      setResult(res.data.classification_result);
      toast.success('Clasificación completada');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al clasificar');
    } finally {
      setSubmitting(false);
    }
  };

  const progress = questionnaire?.questions.length > 0 
    ? ((questionHistory.length / questionnaire.questions.length) * 100)
    : 0;

  const currentAnswer = answers[currentQuestion?.id];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  // Result view
  if (result) {
    const riskConfig = RISK_LEVEL_CONFIG[result.risk_level] || RISK_LEVEL_CONFIG.minimal;
    const RiskIcon = riskConfig.icon;

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" data-testid="classification-result">
        {/* Result Header */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader className="text-center pb-2">
            <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${riskConfig.bgColor}`}>
              <RiskIcon className={`w-12 h-12 ${riskConfig.color}`} />
            </div>
            <CardTitle className="text-2xl text-white font-[Manrope]">
              Clasificación Completada
            </CardTitle>
            <div className="mt-4">
              <Badge className={`text-lg px-6 py-2 ${riskConfig.bgColor} ${riskConfig.color} ${riskConfig.borderColor} border`}>
                {riskConfig.label}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Justification */}
            <div className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
              <h4 className="text-sm font-medium text-zinc-400 mb-2">Justificación</h4>
              <p className="text-zinc-300">{result.justification}</p>
            </div>

            {/* Flags */}
            {result.risk_flags?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-zinc-400 mb-2">Indicadores de Riesgo</h4>
                <div className="flex flex-wrap gap-2">
                  {result.risk_flags.map((flag, i) => (
                    <Badge key={i} variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                      {flag.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Legal Review Required */}
            {result.legal_review_required && (
              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <AlertOctagon className="w-5 h-5 text-amber-500" />
                  <h4 className="text-sm font-medium text-amber-500">Revisión Jurídica Requerida</h4>
                </div>
                <p className="text-sm text-amber-400/80">
                  Este caso de uso requiere una revisión legal detallada antes de proceder.
                </p>
              </div>
            )}

            {/* Applicable Regulations */}
            <div>
              <h4 className="text-sm font-medium text-zinc-400 mb-2">Regulaciones Aplicables</h4>
              <div className="flex flex-wrap gap-2">
                {result.applicable_regulations?.map((reg, i) => (
                  <Badge key={i} className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                    {reg}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Obligations */}
            {result.obligations?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-zinc-400 mb-2">Obligaciones Aplicables</h4>
                <ul className="space-y-2">
                  {result.obligations.map((obl, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                      <Shield className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      {obl}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-center gap-4 pt-4">
              <Button
                variant="outline"
                onClick={() => navigate(`/inventory/${selectedSystem}`)}
                className="border-zinc-700"
              >
                Ver Sistema
              </Button>
              <Button
                onClick={() => navigate(`/documentation/${selectedSystem}`)}
                className="bg-blue-500 hover:bg-blue-600"
              >
                Completar Documentación
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" data-testid="normative-page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white font-[Manrope]">Clasificación Regulatoria</h1>
        <p className="text-zinc-400 mt-1">
          Categorización conforme al Reglamento (UE) 2024/1689 (AI Act)
        </p>
      </div>

      {/* Use Case Selection */}
      {!selectedSystem && (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-lg text-white font-[Manrope]">
              Selecciona un Sistema de IA
            </CardTitle>
            <CardDescription className="text-zinc-400">
              Elige el sistema de IA que deseas clasificar
            </CardDescription>
          </CardHeader>
          <CardContent>
            {systems.length > 0 ? (
              <Select value={selectedSystem} onValueChange={setSelectedSystem}>
                <SelectTrigger className="form-input" data-testid="system-select">
                  <SelectValue placeholder="Selecciona un sistema de IA" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {systems.map((sys) => (
                    <SelectItem key={sys.id} value={sys.id}>
                      {sys.system_name} - {sys.business_process || sys.legal_entity || 'Sin asignar'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="text-center py-8">
                <Scale className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">
                  No hay sistemas de IA pendientes de clasificar
                </p>
                <Button
                  variant="link"
                  onClick={() => navigate('/inventory/new')}
                  className="text-blue-500 mt-2"
                >
                  Registrar nuevo sistema
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Questions */}
      {selectedSystem && currentQuestion && (
        <>
          {/* Progress */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-zinc-400">
                  Pregunta {questionHistory.length}
                </span>
                <span className="text-sm text-zinc-400">
                  Sección: {currentQuestion.section}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </CardContent>
          </Card>

          {/* Current Question */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <div className="space-y-2">
                <Badge className="bg-zinc-800 text-zinc-300">
                  {currentQuestion.field}
                </Badge>
                <CardTitle className="text-lg text-white font-[Manrope]">
                  {currentQuestion.text}
                </CardTitle>
                {currentQuestion.note && (
                  <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 mt-4">
                    <p className="text-sm text-blue-400">{currentQuestion.note}</p>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Single Select */}
              {currentQuestion.type === 'single' && (
                <RadioGroup
                  value={currentAnswer?.answer || ''}
                  onValueChange={(value) => handleAnswer(currentQuestion.id, value, currentAnswer?.justification || '')}
                  className="space-y-3"
                >
                  {currentQuestion.options.map((opt) => (
                    <div 
                      key={opt.value} 
                      className="flex items-start space-x-3 p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50 hover:border-zinc-600 transition-colors"
                    >
                      <RadioGroupItem value={opt.value} id={`opt-${opt.value}`} className="mt-1" />
                      <Label htmlFor={`opt-${opt.value}`} className="text-white cursor-pointer flex-1">
                        {opt.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}

              {/* Multi Select */}
              {currentQuestion.type === 'multi' && (
                <div className="space-y-3">
                  {currentQuestion.options.map((opt) => (
                    <div 
                      key={opt.value}
                      className="flex items-start space-x-3 p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50 hover:border-zinc-600 transition-colors"
                    >
                      <Checkbox
                        id={`opt-${opt.value}`}
                        checked={(currentAnswer?.answer || []).includes(opt.value)}
                        onCheckedChange={(checked) => handleMultiAnswer(currentQuestion.id, opt.value, checked)}
                        className="mt-1"
                      />
                      <label htmlFor={`opt-${opt.value}`} className="text-white cursor-pointer flex-1">
                        {opt.label}
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {/* Text Input */}
              {currentQuestion.type === 'text' && (
                <Textarea
                  placeholder="Escribe tu respuesta aquí..."
                  value={currentAnswer?.answer || ''}
                  onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                  className="form-input min-h-[120px]"
                  data-testid="text-answer"
                />
              )}

              {/* Risk Warning */}
              {currentQuestion.risk && (
                <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-amber-500">Implicaciones de riesgo:</p>
                      <p className="text-sm text-amber-400/80 mt-1">{currentQuestion.risk}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Consequence */}
              {currentQuestion.consequence && (
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                  <div className="flex items-start gap-2">
                    <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-500">Consecuencia:</p>
                      <p className="text-sm text-blue-400/80 mt-1">{currentQuestion.consequence}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Optional Justification */}
              <div className="space-y-2">
                <Label className="text-zinc-300">Justificación (opcional)</Label>
                <Textarea
                  placeholder="Añade contexto o evidencias que respalden tu respuesta..."
                  value={currentAnswer?.justification || ''}
                  onChange={(e) => handleAnswer(
                    currentQuestion.id, 
                    currentAnswer?.answer || (currentQuestion.type === 'multi' ? [] : ''), 
                    e.target.value
                  )}
                  className="form-input min-h-[80px]"
                  data-testid="justification-input"
                />
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={questionHistory.length <= 1}
              className="border-zinc-700"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Anterior
            </Button>

            <Button
              onClick={handleNext}
              disabled={submitting || (!currentAnswer?.answer || (Array.isArray(currentAnswer?.answer) && currentAnswer.answer.length === 0)) && currentQuestion.type !== 'text'}
              className="bg-blue-500 hover:bg-blue-600"
              data-testid="next-btn"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <ArrowRight className="w-4 h-4 mr-2" />
              )}
              {getNextQuestionId(currentQuestion, currentAnswer?.answer) === 'END' ? 'Finalizar' : 'Siguiente'}
            </Button>
          </div>

          {/* Answer History */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-sm text-zinc-400 font-normal">
                Progreso del cuestionario ({questionHistory.length} preguntas respondidas)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {questionHistory.map((qId, index) => (
                  <button
                    key={qId}
                    onClick={() => {
                      const q = questionnaire.questions.find(q => q.id === qId);
                      if (q) {
                        setCurrentQuestion(q);
                        setQuestionHistory(questionHistory.slice(0, index + 1));
                      }
                    }}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                      currentQuestion?.id === qId
                        ? 'bg-blue-500 text-white'
                        : answers[qId]
                          ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
                    }`}
                    data-testid={`step-${index}`}
                  >
                    {qId}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default NormativeClassification;
