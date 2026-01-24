import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCaseAPI, normativeAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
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
} from 'lucide-react';
import { getRiskLevelColor, getRiskLevelLabel } from '../lib/utils';
import { toast } from 'sonner';

export const NormativeClassification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [useCases, setUseCases] = useState([]);
  const [selectedUseCase, setSelectedUseCase] = useState(searchParams.get('useCase') || '');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ucRes, qRes] = await Promise.all([
        useCaseAPI.list(),
        normativeAPI.getQuestions(),
      ]);
      setUseCases(ucRes.data.filter(uc => !uc.risk_level));
      setQuestions(qRes.data);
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

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!selectedUseCase) {
      toast.error('Selecciona un caso de uso');
      return;
    }

    setSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([qId, data]) => ({
        question_id: qId,
        answer: data.answer,
        justification: data.justification,
      }));

      const res = await normativeAPI.classify({
        use_case_id: selectedUseCase,
        answers: formattedAnswers,
      });

      setResult(res.data);
      toast.success('Clasificación completada');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al clasificar');
    } finally {
      setSubmitting(false);
    }
  };

  const progress = questions.length > 0 
    ? ((Object.keys(answers).length / questions.length) * 100) 
    : 0;

  const currentQuestion = questions[currentStep];
  const currentAnswer = answers[currentQuestion?.id];

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'prohibited':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'high_risk':
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case 'limited':
        return <Info className="w-5 h-5 text-amber-500" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
    }
  };

  const getCategoryLabel = (category) => {
    const labels = {
      prohibited: 'Práctica Prohibida',
      high_risk: 'Alto Riesgo (Anexo III)',
      limited: 'Riesgo Limitado',
      data_protection: 'Protección de Datos',
    };
    return labels[category] || category;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (result) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" data-testid="classification-result">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader className="text-center pb-2">
            <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-4 ${
              result.risk_level === 'prohibited' ? 'bg-red-500/20' :
              result.risk_level === 'high' ? 'bg-orange-500/20' :
              result.risk_level === 'limited' ? 'bg-amber-500/20' : 'bg-emerald-500/20'
            }`}>
              {result.risk_level === 'prohibited' ? <XCircle className="w-10 h-10 text-red-500" /> :
               result.risk_level === 'high' ? <AlertTriangle className="w-10 h-10 text-orange-500" /> :
               result.risk_level === 'limited' ? <Info className="w-10 h-10 text-amber-500" /> :
               <CheckCircle2 className="w-10 h-10 text-emerald-500" />}
            </div>
            <CardTitle className="text-2xl text-white font-[Manrope]">
              Clasificación Completada
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <Badge className={`text-lg px-4 py-2 ${getRiskLevelColor(result.risk_level)}`}>
                {getRiskLevelLabel(result.risk_level)}
              </Badge>
            </div>

            <div className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
              <h4 className="text-sm font-medium text-zinc-400 mb-2">Justificación</h4>
              <p className="text-zinc-300">{result.justification}</p>
            </div>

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

            <div className="flex justify-center gap-4 pt-4">
              <Button
                variant="outline"
                onClick={() => navigate(`/inventory/${selectedUseCase}`)}
                className="border-zinc-700"
              >
                Ver Caso de Uso
              </Button>
              <Button
                onClick={() => navigate(`/risk/new?useCase=${selectedUseCase}`)}
                className="bg-blue-500 hover:bg-blue-600"
              >
                Evaluar Riesgos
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
        <h1 className="text-2xl font-bold text-white font-[Manrope]">Clasificación Normativa</h1>
        <p className="text-zinc-400 mt-1">
          Evalúa el nivel de riesgo según el AI Act (UE) 2024/1689
        </p>
      </div>

      {/* Use Case Selection */}
      {!selectedUseCase && (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-lg text-white font-[Manrope]">
              Selecciona un Caso de Uso
            </CardTitle>
            <CardDescription className="text-zinc-400">
              Elige el sistema de IA que deseas clasificar
            </CardDescription>
          </CardHeader>
          <CardContent>
            {useCases.length > 0 ? (
              <Select value={selectedUseCase} onValueChange={setSelectedUseCase}>
                <SelectTrigger className="form-input" data-testid="usecase-select">
                  <SelectValue placeholder="Selecciona un caso de uso" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {useCases.map((uc) => (
                    <SelectItem key={uc.id} value={uc.id}>
                      {uc.name} - {uc.business_unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="text-center py-8">
                <Scale className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                <p className="text-zinc-500">
                  No hay casos de uso pendientes de clasificar
                </p>
                <Button
                  variant="link"
                  onClick={() => navigate('/inventory/new')}
                  className="text-blue-500 mt-2"
                >
                  Crear nuevo caso de uso
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Questions */}
      {selectedUseCase && currentQuestion && (
        <>
          {/* Progress */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-zinc-400">
                  Pregunta {currentStep + 1} de {questions.length}
                </span>
                <span className="text-sm text-zinc-400">
                  {Math.round(progress)}% completado
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </CardContent>
          </Card>

          {/* Current Question */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <div className="flex items-start gap-3">
                {getCategoryIcon(currentQuestion.category)}
                <div>
                  <Badge className="mb-2 bg-zinc-800 text-zinc-300">
                    {getCategoryLabel(currentQuestion.category)}
                  </Badge>
                  <CardTitle className="text-lg text-white font-[Manrope]">
                    {currentQuestion.question}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup
                value={currentAnswer?.answer || ''}
                onValueChange={(value) => handleAnswer(currentQuestion.id, value, currentAnswer?.justification || '')}
                className="space-y-3"
              >
                <div className="flex items-center space-x-3 p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50 hover:border-zinc-600 transition-colors">
                  <RadioGroupItem value="sí" id="yes" data-testid="answer-yes" />
                  <Label htmlFor="yes" className="text-white cursor-pointer flex-1">Sí</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50 hover:border-zinc-600 transition-colors">
                  <RadioGroupItem value="no" id="no" data-testid="answer-no" />
                  <Label htmlFor="no" className="text-white cursor-pointer flex-1">No</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50 hover:border-zinc-600 transition-colors">
                  <RadioGroupItem value="no_aplica" id="na" data-testid="answer-na" />
                  <Label htmlFor="na" className="text-white cursor-pointer flex-1">No aplica</Label>
                </div>
              </RadioGroup>

              <div className="space-y-2">
                <Label className="text-zinc-300">Justificación (opcional)</Label>
                <Textarea
                  placeholder="Añade contexto o evidencias que respalden tu respuesta..."
                  value={currentAnswer?.justification || ''}
                  onChange={(e) => handleAnswer(currentQuestion.id, currentAnswer?.answer || '', e.target.value)}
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
              disabled={currentStep === 0}
              className="border-zinc-700"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Anterior
            </Button>

            {currentStep < questions.length - 1 ? (
              <Button
                onClick={handleNext}
                disabled={!currentAnswer?.answer}
                className="bg-blue-500 hover:bg-blue-600"
                data-testid="next-btn"
              >
                Siguiente
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={submitting || Object.keys(answers).length < questions.length}
                className="bg-emerald-500 hover:bg-emerald-600"
                data-testid="submit-btn"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                )}
                Finalizar Clasificación
              </Button>
            )}
          </div>

          {/* Answer Overview */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-sm text-zinc-400 font-normal">
                Resumen de respuestas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {questions.map((q, index) => (
                  <button
                    key={q.id}
                    onClick={() => setCurrentStep(index)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                      currentStep === index
                        ? 'bg-blue-500 text-white'
                        : answers[q.id]
                          ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                          : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
                    }`}
                    data-testid={`step-${index}`}
                  >
                    {index + 1}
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
