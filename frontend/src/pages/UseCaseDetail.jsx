import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCaseAPI, normativeAPI, riskAPI, docAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  ArrowLeft,
  Edit,
  Scale,
  AlertTriangle,
  FileText,
  Loader2,
  Bot,
  Brain,
  Cpu,
  Database,
  Clock,
  Building,
  User,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  getRiskLevelColor,
  getRiskLevelLabel,
  getStatusColor,
  getStatusLabel,
  getSystemTypeLabel,
  formatDate,
  formatDateTime,
} from '../lib/utils';
import { toast } from 'sonner';

export const UseCaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [useCase, setUseCase] = useState(null);
  const [classification, setClassification] = useState(null);
  const [riskAssessment, setRiskAssessment] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [ucRes, classRes, riskRes, docsRes] = await Promise.all([
        useCaseAPI.get(id),
        normativeAPI.getClassification(id).catch(() => ({ data: null })),
        riskAPI.getByUseCase(id).catch(() => ({ data: null })),
        docAPI.list(id),
      ]);

      setUseCase(ucRes.data);
      setClassification(classRes.data);
      setRiskAssessment(riskRes.data);
      setDocuments(docsRes.data);
    } catch (error) {
      toast.error('Error al cargar el caso de uso');
      navigate('/inventory');
    } finally {
      setLoading(false);
    }
  };

  const getSystemIcon = (type) => {
    switch (type) {
      case 'generative': return <Bot className="w-6 h-6" />;
      case 'predictive': return <Brain className="w-6 h-6" />;
      case 'rules_based': return <Cpu className="w-6 h-6" />;
      default: return <Database className="w-6 h-6" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!useCase) {
    return null;
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="usecase-detail">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/inventory')}
            className="text-zinc-400 hover:text-white mt-1"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400">
              {getSystemIcon(useCase.ai_system_type)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white font-[Manrope]">{useCase.name}</h1>
              <p className="text-zinc-400 mt-1">{useCase.business_unit}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className={getStatusColor(useCase.status)}>
                  {getStatusLabel(useCase.status)}
                </Badge>
                {useCase.risk_level && (
                  <Badge variant="outline" className={getRiskLevelColor(useCase.risk_level)}>
                    {getRiskLevelLabel(useCase.risk_level)}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate(`/inventory/${id}/edit`)}
          className="border-zinc-700"
          data-testid="edit-btn"
        >
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-zinc-900 border border-zinc-800">
          <TabsTrigger value="overview" className="data-[state=active]:bg-zinc-800">
            Resumen
          </TabsTrigger>
          <TabsTrigger value="classification" className="data-[state=active]:bg-zinc-800">
            Clasificación
          </TabsTrigger>
          <TabsTrigger value="risks" className="data-[state=active]:bg-zinc-800">
            Riesgos
          </TabsTrigger>
          <TabsTrigger value="documents" className="data-[state=active]:bg-zinc-800">
            Documentos
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope]">Descripción</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-zinc-300">{useCase.description}</p>
                
                <div>
                  <h4 className="text-sm font-medium text-zinc-400 mb-2">Propósito</h4>
                  <p className="text-zinc-300">{useCase.purpose}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope]">Detalles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Tipo de sistema</p>
                    <p className="text-sm text-white">{getSystemTypeLabel(useCase.ai_system_type)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                    <Building className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Proveedor</p>
                    <p className="text-sm text-white">{useCase.provider || 'No especificado'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Modelo</p>
                    <p className="text-sm text-white">{useCase.model_name || 'No especificado'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-xs text-zinc-500">Creado</p>
                    <p className="text-sm text-white">{formatDate(useCase.created_at)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Data & Groups */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope]">Tipos de Datos</CardTitle>
              </CardHeader>
              <CardContent>
                {useCase.data_types?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {useCase.data_types.map((type) => (
                      <Badge key={type} variant="outline" className="bg-zinc-800 border-zinc-700">
                        {type}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-zinc-500 text-sm">No especificado</p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope]">Grupos Afectados</CardTitle>
              </CardHeader>
              <CardContent>
                {useCase.affected_groups?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {useCase.affected_groups.map((group) => (
                      <Badge key={group} variant="outline" className="bg-zinc-800 border-zinc-700">
                        {group}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-zinc-500 text-sm">No especificado</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg text-white font-[Manrope]">Acciones</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              {!classification && (
                <Button asChild className="bg-purple-500 hover:bg-purple-600">
                  <Link to={`/normative?useCase=${id}`}>
                    <Scale className="w-4 h-4 mr-2" />
                    Clasificar Normativamente
                  </Link>
                </Button>
              )}
              {!riskAssessment && (
                <Button asChild className="bg-amber-500 hover:bg-amber-600 text-black">
                  <Link to={`/risk/new?useCase=${id}`}>
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Evaluar Riesgos
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline" className="border-zinc-700">
                <Link to={`/documents/generate?useCase=${id}`}>
                  <FileText className="w-4 h-4 mr-2" />
                  Generar Documentación
                </Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Classification Tab */}
        <TabsContent value="classification">
          {classification ? (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-white font-[Manrope]">
                    Clasificación Normativa
                  </CardTitle>
                  <Badge variant="outline" className={getRiskLevelColor(classification.risk_level)}>
                    {getRiskLevelLabel(classification.risk_level)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium text-zinc-400 mb-2">Justificación</h4>
                  <p className="text-zinc-300">{classification.justification}</p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-zinc-400 mb-2">Regulaciones Aplicables</h4>
                  <div className="flex flex-wrap gap-2">
                    {classification.applicable_regulations?.map((reg, i) => (
                      <Badge key={i} className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                        {reg}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-zinc-400 mb-2">Fecha de evaluación</h4>
                  <p className="text-zinc-300">{formatDateTime(classification.created_at)}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="py-16">
                <div className="empty-state">
                  <Scale className="empty-state-icon" />
                  <h3 className="text-lg font-medium text-white mb-2">Sin clasificación</h3>
                  <p className="text-zinc-500 mb-4">
                    Este caso de uso aún no ha sido clasificado normativamente
                  </p>
                  <Button asChild className="bg-purple-500 hover:bg-purple-600">
                    <Link to={`/normative?useCase=${id}`}>
                      <Scale className="w-4 h-4 mr-2" />
                      Clasificar Ahora
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Risks Tab */}
        <TabsContent value="risks">
          {riskAssessment ? (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg text-white font-[Manrope]">
                    Evaluación de Riesgos
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-zinc-400">Puntuación global:</span>
                    <Badge 
                      className={
                        riskAssessment.overall_risk_score > 15 
                          ? 'bg-red-500/10 text-red-500' 
                          : riskAssessment.overall_risk_score > 10 
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-emerald-500/10 text-emerald-500'
                      }
                    >
                      {riskAssessment.overall_risk_score}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {riskAssessment.risks?.map((risk, index) => (
                  <div key={index} className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <Badge className="bg-zinc-700 text-zinc-300 mb-2">{risk.category}</Badge>
                        <p className="text-white">{risk.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-zinc-500">Residual</p>
                        <p className={`text-lg font-bold ${
                          risk.residual_score > 15 ? 'text-red-500' : 
                          risk.residual_score > 10 ? 'text-amber-500' : 'text-emerald-500'
                        }`}>
                          {risk.residual_score}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                      <div>
                        <span className="text-zinc-500">Probabilidad:</span>
                        <span className="text-zinc-300 ml-2">{risk.likelihood}/5</span>
                      </div>
                      <div>
                        <span className="text-zinc-500">Impacto:</span>
                        <span className="text-zinc-300 ml-2">{risk.impact}/5</span>
                      </div>
                    </div>
                    {risk.controls?.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs text-zinc-500 mb-1">Controles:</p>
                        <div className="flex flex-wrap gap-1">
                          {risk.controls.map((ctrl, i) => (
                            <Badge key={i} variant="outline" className="text-xs bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                              {ctrl}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="py-16">
                <div className="empty-state">
                  <AlertTriangle className="empty-state-icon" />
                  <h3 className="text-lg font-medium text-white mb-2">Sin evaluación de riesgos</h3>
                  <p className="text-zinc-500 mb-4">
                    Este caso de uso aún no tiene una evaluación de riesgos
                  </p>
                  <Button asChild className="bg-amber-500 hover:bg-amber-600 text-black">
                    <Link to={`/risk/new?useCase=${id}`}>
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Evaluar Riesgos
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg text-white font-[Manrope]">Documentación</CardTitle>
              <Button asChild className="bg-blue-500 hover:bg-blue-600">
                <Link to={`/documents/generate?useCase=${id}`}>
                  <FileText className="w-4 h-4 mr-2" />
                  Generar Documento
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div 
                      key={doc.id} 
                      className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 border border-zinc-700/50"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="text-white font-medium">{doc.title}</p>
                          <p className="text-xs text-zinc-500">
                            {doc.document_type} · v{doc.version} · {formatDate(doc.created_at)}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link to={`/documents/${doc.id}`}>Ver</Link>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state py-8">
                  <FileText className="empty-state-icon" />
                  <p className="text-zinc-500">Sin documentos generados</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UseCaseDetail;
