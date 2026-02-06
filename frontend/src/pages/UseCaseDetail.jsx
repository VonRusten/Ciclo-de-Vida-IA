import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { aiSystemAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Scale,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Bot,
  Brain,
  Cpu,
  User,
  Building2,
  Globe,
  Calendar,
  Shield,
  ChevronRight,
  Loader2,
  Activity,
  Database,
  Users,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { toast } from 'sonner';

// Utility functions
const getRiskLevelColor = (level) => {
  switch (level) {
    case 'prohibited': return 'bg-red-500/20 text-red-400 border-red-500/30';
    case 'high': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    case 'limited': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    case 'minimal': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    default: return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
  }
};

const getRiskLevelLabel = (level) => {
  switch (level) {
    case 'prohibited': return 'Inaceptable (Prohibido)';
    case 'high': return 'Alto Riesgo';
    case 'limited': return 'Riesgo Limitado';
    case 'minimal': return 'Riesgo Mínimo';
    default: return 'Sin clasificar';
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'production': return 'bg-emerald-500/20 text-emerald-400';
    case 'pilot': return 'bg-blue-500/20 text-blue-400';
    case 'development': return 'bg-purple-500/20 text-purple-400';
    case 'ideation': return 'bg-zinc-500/20 text-zinc-400';
    case 'retired': return 'bg-red-500/20 text-red-400';
    default: return 'bg-zinc-500/20 text-zinc-400';
  }
};

const getStatusLabel = (status) => {
  switch (status) {
    case 'production': return 'Producción';
    case 'pilot': return 'Piloto';
    case 'development': return 'Desarrollo';
    case 'ideation': return 'Ideación';
    case 'retired': return 'Retirado';
    default: return status;
  }
};

const getSystemTypeLabel = (type) => {
  switch (type) {
    case 'generative': return 'IA Generativa';
    case 'predictive': return 'IA Predictiva';
    case 'rules_based': return 'Basado en Reglas';
    case 'hybrid': return 'Híbrido';
    default: return type;
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
};

const getSystemIcon = (type) => {
  switch (type) {
    case 'generative': return Bot;
    case 'predictive': return Brain;
    default: return Cpu;
  }
};

export const UseCaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [system, setSystem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [docStatus, setDocStatus] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [sysRes, statusRes] = await Promise.all([
        aiSystemAPI.get(id),
        aiSystemAPI.getDocumentationStatus(id).catch(() => ({ data: null })),
      ]);
      setSystem(sysRes.data);
      setDocStatus(statusRes.data);
    } catch (error) {
      toast.error('Error al cargar el sistema');
      navigate('/inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await aiSystemAPI.delete(id);
      toast.success('Sistema eliminado correctamente');
      navigate('/inventory');
    } catch (error) {
      toast.error('Error al eliminar el sistema');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!system) {
    return (
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="py-16">
          <div className="text-center">
            <Database className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">Sistema no encontrado</h3>
            <Button onClick={() => navigate('/inventory')} className="bg-blue-500 hover:bg-blue-600">
              Volver al Inventario
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const SystemIcon = getSystemIcon(system.ai_system_type);

  return (
    <div className="space-y-6 animate-fade-in" data-testid="system-detail-page">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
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
            <div className={`p-4 rounded-xl ${
              system.ai_system_type === 'generative' ? 'bg-purple-500/20 text-purple-400' :
              system.ai_system_type === 'predictive' ? 'bg-blue-500/20 text-blue-400' :
              'bg-zinc-500/20 text-zinc-400'
            }`}>
              <SystemIcon className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-white font-[Manrope]">{system.system_name}</h1>
                <Badge className={getStatusColor(system.lifecycle_status)}>
                  {getStatusLabel(system.lifecycle_status)}
                </Badge>
              </div>
              <p className="text-zinc-400 mt-2 max-w-2xl">{system.system_description}</p>
              <div className="flex items-center gap-4 mt-3 text-sm text-zinc-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(system.created_at)}
                </span>
                {system.owner_name && (
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {system.owner_name}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-14 lg:ml-0">
          <Button
            variant="outline"
            onClick={() => navigate(`/inventory/${id}/edit`)}
            className="border-zinc-700 text-zinc-300 hover:text-white"
          >
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
          <Button
            variant="outline"
            onClick={() => setDeleteDialog(true)}
            className="border-red-500/50 text-red-400 hover:bg-red-500/20"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Workflow Progress */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="py-6">
          <div className="flex items-center justify-between">
            {/* Step 1: Inventory */}
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-sm font-medium text-white">Inventario</span>
              <span className="text-xs text-zinc-500">Completado</span>
            </div>

            <ChevronRight className="w-5 h-5 text-zinc-600" />

            {/* Step 2: Classification */}
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                system.classification_completed 
                  ? 'bg-emerald-500/20' 
                  : 'bg-amber-500/20'
              }`}>
                {system.classification_completed 
                  ? <CheckCircle className="w-5 h-5 text-emerald-400" />
                  : <Clock className="w-5 h-5 text-amber-400" />
                }
              </div>
              <span className="text-sm font-medium text-white">Clasificación</span>
              {system.classification_completed ? (
                <Badge className={getRiskLevelColor(system.risk_level)}>
                  {getRiskLevelLabel(system.risk_level)}
                </Badge>
              ) : (
                <Button
                  size="sm"
                  onClick={() => navigate(`/normative?systemId=${id}`)}
                  className="bg-amber-500 hover:bg-amber-600 text-xs h-7"
                >
                  Clasificar ahora
                </Button>
              )}
            </div>

            <ChevronRight className="w-5 h-5 text-zinc-600" />

            {/* Step 3: Documentation */}
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                docStatus?.documentation_completed 
                  ? 'bg-emerald-500/20' 
                  : 'bg-zinc-800'
              }`}>
                {docStatus?.documentation_completed 
                  ? <CheckCircle className="w-5 h-5 text-emerald-400" />
                  : <FileText className="w-5 h-5 text-zinc-500" />
                }
              </div>
              <span className="text-sm font-medium text-white">Doc. Técnica</span>
              {docStatus?.completion_percentage !== undefined ? (
                <div className="flex items-center gap-2">
                  <Progress value={docStatus.completion_percentage} className="w-16 h-1.5" />
                  <span className="text-xs text-zinc-500">{docStatus.completion_percentage}%</span>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/documentation/${id}`)}
                  className="border-zinc-700 text-zinc-400 text-xs h-7"
                >
                  Completar
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Alert (if high risk) */}
      {system.risk_level === 'high' && (
        <Card className="border-l-4 border-l-orange-500 bg-orange-500/10 border-zinc-800">
          <CardContent className="py-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-white">Sistema de Alto Riesgo</h4>
                <p className="text-sm text-zinc-400 mt-1">
                  Este sistema ha sido clasificado como de alto riesgo según el Reglamento de IA de la UE.
                  Debe cumplir con los requisitos obligatorios del Capítulo 2, incluyendo documentación técnica completa.
                </p>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    onClick={() => navigate(`/documentation/${id}`)}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    Completar Documentación
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-zinc-900/50 border border-zinc-800 p-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Resumen
          </TabsTrigger>
          <TabsTrigger value="classification" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Clasificación
          </TabsTrigger>
          <TabsTrigger value="technical" className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white">
            Técnico
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Info */}
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Database className="w-5 h-5 text-blue-500" />
                  Información Básica
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Finalidad prevista</p>
                  <p className="text-zinc-300 mt-1">{system.intended_purpose || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Tipo de sistema</p>
                  <p className="text-zinc-300 mt-1">{getSystemTypeLabel(system.ai_system_type)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Ámbito de aplicación</p>
                  <p className="text-zinc-300 mt-1">{system.application_domain || '-'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Organization */}
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-purple-500" />
                  Organización
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Responsable</p>
                  <p className="text-zinc-300 mt-1">
                    {system.owner_name || '-'}
                    {system.owner_email && <span className="text-zinc-500 ml-2">({system.owner_email})</span>}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Unidad responsable</p>
                  <p className="text-zinc-300 mt-1">{system.responsible_unit || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Alcance geográfico</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {system.geographic_scope?.length > 0 ? (
                      system.geographic_scope.map((region) => (
                        <Badge key={region} className="bg-zinc-800 text-zinc-300">{region}</Badge>
                      ))
                    ) : (
                      <span className="text-zinc-500">-</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Affected Groups */}
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-500" />
                  Grupos Afectados
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {system.affected_groups?.length > 0 ? (
                    system.affected_groups.map((group) => (
                      <Badge key={group} className="bg-amber-500/20 text-amber-400">{group}</Badge>
                    ))
                  ) : (
                    <span className="text-zinc-500">No especificado</span>
                  )}
                </div>
                {system.potential_user_count && (
                  <p className="text-sm text-zinc-400 mt-4">
                    Usuarios potenciales: {system.potential_user_count}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Data Types */}
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-500" />
                  Datos de Entrada
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {system.data_input_types?.length > 0 ? (
                    system.data_input_types.map((type) => (
                      <Badge key={type} className="bg-emerald-500/20 text-emerald-400">{type}</Badge>
                    ))
                  ) : (
                    <span className="text-zinc-500">No especificado</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Classification Tab */}
        <TabsContent value="classification" className="space-y-6">
          {system.classification_completed ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Risk Level */}
              <Card className={`border-l-4 ${
                system.risk_level === 'prohibited' ? 'border-l-red-500 bg-red-500/5' :
                system.risk_level === 'high' ? 'border-l-orange-500 bg-orange-500/5' :
                system.risk_level === 'limited' ? 'border-l-amber-500 bg-amber-500/5' :
                'border-l-emerald-500 bg-emerald-500/5'
              } bg-zinc-900/50 border-zinc-800`}>
                <CardHeader>
                  <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                    <Shield className={`w-5 h-5 ${
                      system.risk_level === 'prohibited' ? 'text-red-500' :
                      system.risk_level === 'high' ? 'text-orange-500' :
                      system.risk_level === 'limited' ? 'text-amber-500' :
                      'text-emerald-500'
                    }`} />
                    Nivel de Riesgo
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge className={`text-lg px-4 py-2 ${getRiskLevelColor(system.risk_level)}`}>
                    {getRiskLevelLabel(system.risk_level)}
                  </Badge>
                  {system.risk_justification && (
                    <p className="text-sm text-zinc-400 mt-4">{system.risk_justification}</p>
                  )}
                </CardContent>
              </Card>

              {/* Applicable Regulations */}
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg text-white font-[Manrope]">Normativa Aplicable</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {system.applicable_regulations?.length > 0 ? (
                    system.applicable_regulations.map((reg, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-zinc-800/50 text-zinc-300 text-sm">
                        {reg}
                      </div>
                    ))
                  ) : (
                    <p className="text-zinc-500">No hay regulaciones específicas aplicables</p>
                  )}
                </CardContent>
              </Card>

              {/* Obligations */}
              {system.obligations?.length > 0 && (
                <Card className="lg:col-span-2 bg-zinc-900/50 border-zinc-800">
                  <CardHeader>
                    <CardTitle className="text-lg text-white font-[Manrope]">Obligaciones</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {system.obligations.map((obligation, idx) => (
                        <div key={idx} className="flex items-start gap-2 p-3 rounded-lg bg-zinc-800/30">
                          <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                          <span className="text-sm text-zinc-300">{obligation}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="py-16">
                <div className="text-center">
                  <Scale className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">Sistema sin clasificar</h3>
                  <p className="text-zinc-500 mb-4">
                    Completa el cuestionario de clasificación para determinar el nivel de riesgo
                  </p>
                  <Button
                    onClick={() => navigate(`/normative?systemId=${id}`)}
                    className="bg-blue-500 hover:bg-blue-600"
                  >
                    <Scale className="w-4 h-4 mr-2" />
                    Iniciar Clasificación
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Technical Tab */}
        <TabsContent value="technical" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope]">Desarrollo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Rol de la organización</p>
                  <p className="text-zinc-300 mt-1">{system.minsait_role || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Tipo de desarrollo</p>
                  <p className="text-zinc-300 mt-1">{system.development_type || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">Producto de terceros</p>
                  <Badge className={system.is_third_party ? 'bg-amber-500/20 text-amber-400' : 'bg-zinc-500/20 text-zinc-400'}>
                    {system.is_third_party ? 'Sí' : 'No'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope]">Documentación Técnica</CardTitle>
              </CardHeader>
              <CardContent>
                {docStatus ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Completado</span>
                      <span className="text-white font-medium">{docStatus.completion_percentage}%</span>
                    </div>
                    <Progress value={docStatus.completion_percentage} className="h-2" />
                    <p className="text-xs text-zinc-500">
                      {docStatus.filled_fields} de {docStatus.total_fields} campos completados
                    </p>
                    <Button
                      className="w-full bg-blue-500 hover:bg-blue-600"
                      onClick={() => navigate(`/documentation/${id}`)}
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {docStatus.completion_percentage === 100 ? 'Ver Documentación' : 'Completar Documentación'}
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <FileText className="w-12 h-12 text-zinc-700 mx-auto mb-2" />
                    <p className="text-zinc-500 mb-4">Documentación no iniciada</p>
                    <Button
                      onClick={() => navigate(`/documentation/${id}`)}
                      className="bg-blue-500 hover:bg-blue-600"
                    >
                      Iniciar Documentación
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Dialog */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">Eliminar Sistema</DialogTitle>
            <DialogDescription className="text-zinc-400">
              ¿Estás seguro de que deseas eliminar &ldquo;{system.system_name}&rdquo;? Esta acción eliminará toda la información del sistema, incluyendo clasificación y documentación.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              onClick={() => setDeleteDialog(false)}
              className="text-zinc-400 hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600"
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UseCaseDetail;
