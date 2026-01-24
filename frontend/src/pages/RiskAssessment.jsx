import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useCaseAPI, riskAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Slider } from '../components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  AlertTriangle,
  Plus,
  Trash2,
  Save,
  Loader2,
  ArrowLeft,
  Eye,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';

const RISK_CATEGORIES = [
  { id: 'fundamental_rights', label: 'Derechos Fundamentales', description: 'Impacto en derechos y libertades' },
  { id: 'operational', label: 'Operativo', description: 'Riesgos en la operación del sistema' },
  { id: 'reputational', label: 'Reputacional', description: 'Daño a la imagen de la organización' },
  { id: 'legal', label: 'Legal', description: 'Incumplimiento normativo o contractual' },
  { id: 'technical', label: 'Técnico', description: 'Fallos técnicos, sesgo, deriva' },
];

const COMMON_CONTROLS = [
  'Supervisión humana',
  'Auditoría periódica',
  'Monitorización continua',
  'Documentación técnica',
  'Evaluación de impacto',
  'Consentimiento informado',
  'Anonimización de datos',
  'Pruebas de sesgo',
  'Plan de contingencia',
  'Formación de usuarios',
];

export const RiskAssessment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const useCaseId = searchParams.get('useCase');

  const [useCases, setUseCases] = useState([]);
  const [selectedUseCase, setSelectedUseCase] = useState(useCaseId || '');
  const [risks, setRisks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [overallAssessment, setOverallAssessment] = useState('');

  useEffect(() => {
    fetchUseCases();
  }, []);

  const fetchUseCases = async () => {
    try {
      const res = await useCaseAPI.list();
      setUseCases(res.data);
    } catch (error) {
      toast.error('Error al cargar casos de uso');
    } finally {
      setLoading(false);
    }
  };

  const addRisk = () => {
    setRisks(prev => [...prev, {
      id: Date.now(),
      category: 'operational',
      description: '',
      likelihood: 3,
      impact: 3,
      controls: [],
    }]);
  };

  const updateRisk = (id, field, value) => {
    setRisks(prev => prev.map(r => 
      r.id === id ? { ...r, [field]: value } : r
    ));
  };

  const removeRisk = (id) => {
    setRisks(prev => prev.filter(r => r.id !== id));
  };

  const toggleControl = (riskId, control) => {
    setRisks(prev => prev.map(r => {
      if (r.id !== riskId) return r;
      const hasControl = r.controls.includes(control);
      return {
        ...r,
        controls: hasControl 
          ? r.controls.filter(c => c !== control)
          : [...r.controls, control]
      };
    }));
  };

  const calculateScore = (likelihood, impact) => likelihood * impact;

  const getScoreColor = (score) => {
    if (score >= 16) return 'text-red-500';
    if (score >= 9) return 'text-amber-500';
    return 'text-emerald-500';
  };

  const handleSubmit = async () => {
    if (!selectedUseCase) {
      toast.error('Selecciona un caso de uso');
      return;
    }
    if (risks.length === 0) {
      toast.error('Añade al menos un riesgo');
      return;
    }

    setSubmitting(true);
    try {
      const formattedRisks = risks.map(r => ({
        category: r.category,
        description: r.description,
        likelihood: r.likelihood,
        impact: r.impact,
        controls: r.controls,
      }));

      await riskAPI.create({
        use_case_id: selectedUseCase,
        risks: formattedRisks,
        overall_assessment: overallAssessment,
      });

      toast.success('Evaluación de riesgos guardada');
      navigate(`/inventory/${selectedUseCase}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="risk-assessment-page">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-white font-[Manrope]">Evaluación de Riesgos</h1>
          <p className="text-zinc-400 mt-1">
            Identifica y evalúa los riesgos del sistema de IA
          </p>
        </div>
      </div>

      {/* Use Case Selection */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-white font-[Manrope]">Caso de Uso</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      {/* Risk Matrix Preview */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-white font-[Manrope]">Matriz de Riesgos</CardTitle>
          <CardDescription className="text-zinc-400">
            Visualización de riesgos por probabilidad e impacto
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-1">
            <div></div>
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="text-center text-xs text-zinc-500 py-2">
                Impacto {i}
              </div>
            ))}
            {[5, 4, 3, 2, 1].map(likelihood => (
              <React.Fragment key={likelihood}>
                <div className="text-xs text-zinc-500 flex items-center justify-end pr-2">
                  Prob {likelihood}
                </div>
                {[1, 2, 3, 4, 5].map(impact => {
                  const score = likelihood * impact;
                  const hasRisk = risks.some(r => r.likelihood === likelihood && r.impact === impact);
                  return (
                    <div
                      key={`${likelihood}-${impact}`}
                      className={`aspect-square rounded flex items-center justify-center text-xs font-medium ${
                        score >= 16 ? 'bg-red-500/20 text-red-500' :
                        score >= 9 ? 'bg-amber-500/20 text-amber-500' :
                        'bg-emerald-500/20 text-emerald-500'
                      } ${hasRisk ? 'ring-2 ring-white' : ''}`}
                    >
                      {score}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Risks List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white font-[Manrope]">
            Riesgos Identificados ({risks.length})
          </h2>
          <Button onClick={addRisk} className="bg-blue-500 hover:bg-blue-600" data-testid="add-risk-btn">
            <Plus className="w-4 h-4 mr-2" />
            Añadir Riesgo
          </Button>
        </div>

        {risks.length === 0 ? (
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="py-12">
              <div className="empty-state">
                <AlertTriangle className="empty-state-icon" />
                <h3 className="text-lg font-medium text-white mb-2">Sin riesgos</h3>
                <p className="text-zinc-500 mb-4">
                  Comienza añadiendo los riesgos identificados
                </p>
                <Button onClick={addRisk} className="bg-blue-500 hover:bg-blue-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Añadir Primer Riesgo
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          risks.map((risk, index) => (
            <Card key={risk.id} className="bg-zinc-900/50 border-zinc-800" data-testid={`risk-card-${index}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      calculateScore(risk.likelihood, risk.impact) >= 16 ? 'bg-red-500/20' :
                      calculateScore(risk.likelihood, risk.impact) >= 9 ? 'bg-amber-500/20' :
                      'bg-emerald-500/20'
                    }`}>
                      <span className={`text-lg font-bold ${getScoreColor(calculateScore(risk.likelihood, risk.impact))}`}>
                        {calculateScore(risk.likelihood, risk.impact)}
                      </span>
                    </div>
                    <div>
                      <CardTitle className="text-base text-white font-[Manrope]">
                        Riesgo #{index + 1}
                      </CardTitle>
                      <p className="text-xs text-zinc-500">
                        Puntuación inherente: {calculateScore(risk.likelihood, risk.impact)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRisk(risk.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Categoría</Label>
                    <Select
                      value={risk.category}
                      onValueChange={(v) => updateRisk(risk.id, 'category', v)}
                    >
                      <SelectTrigger className="form-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800">
                        {RISK_CATEGORIES.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Descripción</Label>
                    <Input
                      value={risk.description}
                      onChange={(e) => updateRisk(risk.id, 'description', e.target.value)}
                      placeholder="Describe el riesgo..."
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Probabilidad</Label>
                      <span className="text-sm text-white">{risk.likelihood}/5</span>
                    </div>
                    <Slider
                      value={[risk.likelihood]}
                      onValueChange={([v]) => updateRisk(risk.id, 'likelihood', v)}
                      min={1}
                      max={5}
                      step={1}
                      className="py-2"
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="text-zinc-300">Impacto</Label>
                      <span className="text-sm text-white">{risk.impact}/5</span>
                    </div>
                    <Slider
                      value={[risk.impact]}
                      onValueChange={([v]) => updateRisk(risk.id, 'impact', v)}
                      min={1}
                      max={5}
                      step={1}
                      className="py-2"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-zinc-300">Controles de Mitigación</Label>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_CONTROLS.map((control) => (
                      <Badge
                        key={control}
                        variant="outline"
                        className={`cursor-pointer transition-colors ${
                          risk.controls.includes(control)
                            ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30'
                            : 'bg-zinc-800 text-zinc-400 border-zinc-700 hover:border-zinc-600'
                        }`}
                        onClick={() => toggleControl(risk.id, control)}
                      >
                        {risk.controls.includes(control) && (
                          <Shield className="w-3 h-3 mr-1" />
                        )}
                        {control}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Overall Assessment */}
      {risks.length > 0 && (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-lg text-white font-[Manrope]">Valoración Global</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={overallAssessment}
              onChange={(e) => setOverallAssessment(e.target.value)}
              placeholder="Añade una valoración global de los riesgos identificados..."
              className="form-input min-h-[100px]"
              data-testid="overall-assessment"
            />
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      {risks.length > 0 && (
        <div className="flex items-center justify-end gap-4">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="border-zinc-700"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-blue-500 hover:bg-blue-600"
            data-testid="submit-btn"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Guardar Evaluación
          </Button>
        </div>
      )}
    </div>
  );
};

export default RiskAssessment;
