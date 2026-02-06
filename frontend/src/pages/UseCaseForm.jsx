import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { aiSystemAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { ArrowLeft, Save, Loader2, Building2, User, Globe, Cpu, ChevronRight, ChevronLeft, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

// ============================================================
// CONFIGURATION CONSTANTS
// ============================================================

const LIFECYCLE_STATUS = [
  { id: 'ideation', label: 'Ideación', description: 'Fase de concepto y planificación' },
  { id: 'development', label: 'Desarrollo', description: 'En construcción o entrenamiento' },
  { id: 'pilot', label: 'Piloto', description: 'Prueba en entorno controlado' },
  { id: 'production', label: 'Producción', description: 'Desplegado y operativo' },
  { id: 'retired', label: 'Retirado', description: 'Fuera de servicio' },
];

const AI_SYSTEM_TYPES = [
  { id: 'generative', label: 'IA Generativa', description: 'Genera contenido (texto, imágenes, código)' },
  { id: 'predictive', label: 'IA Predictiva', description: 'Predice resultados basándose en datos' },
  { id: 'rules_based', label: 'Basado en Reglas', description: 'Sigue reglas predefinidas' },
  { id: 'hybrid', label: 'Híbrido', description: 'Combina múltiples enfoques' },
];

const MINSAIT_ROLES = [
  { id: 'provider', label: 'Proveedor', description: 'Desarrollamos y comercializamos el sistema' },
  { id: 'deployer', label: 'Desplegador', description: 'Implementamos un sistema de terceros' },
  { id: 'provider_deployer', label: 'Proveedor + Desplegador', description: 'Desarrollamos e implementamos' },
  { id: 'importer', label: 'Importador', description: 'Importamos de fuera de la UE' },
  { id: 'distributor', label: 'Distribuidor', description: 'Solo distribuimos' },
];

const DEVELOPMENT_TYPES = [
  { id: 'internal', label: 'Desarrollo interno', description: 'Desarrollado 100% internamente' },
  { id: 'external_support', label: 'Interno con soporte externo', description: 'Con consultores o contratistas' },
  { id: 'turnkey', label: 'Llave en mano', description: 'Desarrollado por terceros' },
  { id: 'undecided', label: 'No decidido', description: 'Pendiente de definir' },
];

const GEOGRAPHIC_REGIONS = [
  { id: 'eu', label: 'Unión Europea' },
  { id: 'eea', label: 'Espacio Económico Europeo (EEE)' },
  { id: 'global', label: 'Global (sin limitación geográfica)' },
  { id: 'spain', label: 'España' },
  { id: 'latam', label: 'Latinoamérica' },
  { id: 'na', label: 'Norteamérica' },
  { id: 'apac', label: 'Asia-Pacífico' },
];

const DATA_INPUT_TYPES = [
  { id: 'text', label: 'Texto' },
  { id: 'images', label: 'Imágenes' },
  { id: 'audio', label: 'Audio' },
  { id: 'video', label: 'Video' },
  { id: 'structured_data', label: 'Datos estructurados' },
  { id: 'sensor_data', label: 'Datos de sensores' },
  { id: 'biometric', label: 'Datos biométricos' },
];

const AFFECTED_GROUPS = [
  { id: 'employees', label: 'Trabajadores', description: 'Con contrato laboral vigente' },
  { id: 'candidates', label: 'Candidatos', description: 'Sin contrato laboral' },
  { id: 'customers', label: 'Clientes', description: 'Consumidores de productos/servicios' },
  { id: 'general_public', label: 'Público general', description: 'Ciudadanos en general' },
  { id: 'vulnerable', label: 'Grupos vulnerables', description: 'Menores, discapacitados, etc.' },
  { id: 'none', label: 'Sin personas físicas afectadas', description: 'Solo impacto en procesos' },
];

// ============================================================
// FORM STEPS CONFIGURATION
// ============================================================

const STEPS = [
  { id: 'basic', title: 'Identificación', description: 'Datos básicos del sistema' },
  { id: 'scope', title: 'Alcance', description: 'Ámbito organizativo y geográfico' },
  { id: 'technical', title: 'Técnico', description: 'Tipo de sistema y desarrollo' },
  { id: 'purpose', title: 'Propósito', description: 'Finalidad y datos tratados' },
];

// ============================================================
// MAIN COMPONENT
// ============================================================

export const UseCaseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    // Step 1: Basic Identification
    system_name: '',
    system_description: '',
    owner_name: '',
    owner_email: '',
    responsible_unit: '',
    
    // Step 2: Organizational Scope
    organization_scope: '',
    geographic_scope: [],
    legal_entity: '',
    business_process: '',
    
    // Step 3: Technical Classification
    ai_system_type: 'generative',
    minsait_role: '',
    is_third_party: false,
    development_type: '',
    lifecycle_status: 'ideation',
    
    // Step 4: Purpose & Impact
    intended_purpose: '',
    primary_objectives: [],
    application_domain: '',
    data_input_types: [],
    affected_groups: [],
    potential_user_count: '',
  });

  useEffect(() => {
    if (isEditing) {
      fetchSystem();
    }
  }, [id]);

  const fetchSystem = async () => {
    try {
      const res = await aiSystemAPI.get(id);
      const data = res.data;
      setFormData({
        system_name: data.system_name || '',
        system_description: data.system_description || '',
        owner_name: data.owner_name || '',
        owner_email: data.owner_email || '',
        responsible_unit: data.responsible_unit || '',
        organization_scope: data.organization_scope || '',
        geographic_scope: data.geographic_scope || [],
        legal_entity: data.legal_entity || '',
        business_process: data.business_process || '',
        ai_system_type: data.ai_system_type || 'generative',
        minsait_role: data.minsait_role || '',
        is_third_party: data.is_third_party || false,
        development_type: data.development_type || '',
        lifecycle_status: data.lifecycle_status || 'ideation',
        intended_purpose: data.intended_purpose || '',
        primary_objectives: data.primary_objectives || [],
        application_domain: data.application_domain || '',
        data_input_types: data.data_input_types || [],
        affected_groups: data.affected_groups || [],
        potential_user_count: data.potential_user_count || '',
      });
    } catch (error) {
      toast.error('Error al cargar el sistema');
      navigate('/inventory');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleMultiSelect = (field, id) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(id)
        ? prev[field].filter(item => item !== id)
        : [...prev[field], id]
    }));
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 0) {
      if (!formData.system_name.trim()) newErrors.system_name = 'El nombre es obligatorio';
      if (!formData.system_description.trim()) newErrors.system_description = 'La descripción es obligatoria';
      if (!formData.intended_purpose.trim()) newErrors.intended_purpose = 'La finalidad es obligatoria';
    }
    
    if (step === 1) {
      if (formData.geographic_scope.length === 0) newErrors.geographic_scope = 'Selecciona al menos una región';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    
    setLoading(true);
    try {
      // Clean form data: convert empty strings to null for optional fields
      const cleanedData = { ...formData };
      // Convert empty strings to null for email and optional enum fields
      if (cleanedData.owner_email === '') cleanedData.owner_email = null;
      if (cleanedData.minsait_role === '') cleanedData.minsait_role = null;
      if (cleanedData.development_type === '') cleanedData.development_type = null;
      
      if (isEditing) {
        await aiSystemAPI.update(id, cleanedData);
        toast.success('Sistema actualizado correctamente');
      } else {
        const res = await aiSystemAPI.create(cleanedData);
        toast.success('Sistema registrado correctamente');
        navigate(`/inventory/${res.data.id}`);
        return;
      }
      navigate('/inventory');
    } catch (error) {
      // Handle Pydantic validation errors (detail is an array of objects)
      const errorDetail = error.response?.data?.detail;
      let errorMessage = 'Error al guardar';
      if (errorDetail) {
        if (typeof errorDetail === 'string') {
          errorMessage = errorDetail;
        } else if (Array.isArray(errorDetail)) {
          errorMessage = errorDetail.map(e => e.msg || e.message || JSON.stringify(e)).join(', ');
        }
      }
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in" data-testid="ai-system-form">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/inventory')}
          className="text-zinc-400 hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-white font-[Manrope]">
            {isEditing ? 'Editar Sistema de IA' : 'Registrar Sistema de IA'}
          </h1>
          <p className="text-zinc-400 mt-1">
            {STEPS[currentStep].description}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-400">Paso {currentStep + 1} de {STEPS.length}</span>
          <span className="text-zinc-400">{Math.round(progress)}% completado</span>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between">
          {STEPS.map((step, index) => (
            <div
              key={step.id}
              className={`text-xs ${index <= currentStep ? 'text-blue-500' : 'text-zinc-600'}`}
            >
              {step.title}
            </div>
          ))}
        </div>
      </div>

      {/* Form Card */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-white font-[Manrope]">
            {STEPS[currentStep].title}
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Step 1: Basic Identification */}
          {currentStep === 0 && (
            <>
              <div className="space-y-2">
                <Label className="text-zinc-300">Nombre del Sistema de IA *</Label>
                <Input
                  value={formData.system_name}
                  onChange={(e) => handleChange('system_name', e.target.value)}
                  className={`form-input ${errors.system_name ? 'border-red-500' : ''}`}
                  placeholder="Ej: Sistema de Recomendación de Productos"
                  data-testid="input-system-name"
                />
                {errors.system_name && (
                  <p className="text-xs text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.system_name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Descripción *</Label>
                <Textarea
                  value={formData.system_description}
                  onChange={(e) => handleChange('system_description', e.target.value)}
                  className={`form-input ${errors.system_description ? 'border-red-500' : ''}`}
                  placeholder="Describe el sistema de IA, su funcionamiento y contexto..."
                  rows={4}
                  data-testid="input-description"
                />
                {errors.system_description && (
                  <p className="text-xs text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.system_description}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Finalidad prevista *</Label>
                <Textarea
                  value={formData.intended_purpose}
                  onChange={(e) => handleChange('intended_purpose', e.target.value)}
                  className={`form-input ${errors.intended_purpose ? 'border-red-500' : ''}`}
                  placeholder="¿Para qué se utilizará este sistema de IA? ¿Qué problema resuelve?"
                  rows={3}
                  data-testid="input-purpose"
                />
                {errors.intended_purpose && (
                  <p className="text-xs text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.intended_purpose}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Responsable</Label>
                  <Input
                    value={formData.owner_name}
                    onChange={(e) => handleChange('owner_name', e.target.value)}
                    className="form-input"
                    placeholder="Nombre del responsable"
                    data-testid="input-owner-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Email del responsable</Label>
                  <Input
                    type="email"
                    value={formData.owner_email}
                    onChange={(e) => handleChange('owner_email', e.target.value)}
                    className="form-input"
                    placeholder="email@empresa.com"
                    data-testid="input-owner-email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Unidad responsable</Label>
                <Input
                  value={formData.responsible_unit}
                  onChange={(e) => handleChange('responsible_unit', e.target.value)}
                  className="form-input"
                  placeholder="Ej: Departamento de Innovación"
                  data-testid="input-responsible-unit"
                />
              </div>
            </>
          )}

          {/* Step 2: Organizational Scope */}
          {currentStep === 1 && (
            <>
              <div className="space-y-2">
                <Label className="text-zinc-300">Alcance organizativo</Label>
                <Input
                  value={formData.organization_scope}
                  onChange={(e) => handleChange('organization_scope', e.target.value)}
                  className="form-input"
                  placeholder="Ej: Todas las empresas del grupo, Solo matriz..."
                  data-testid="input-org-scope"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-zinc-300">Alcance geográfico *</Label>
                <div className="grid grid-cols-2 gap-2">
                  {GEOGRAPHIC_REGIONS.map((region) => (
                    <div
                      key={region.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        formData.geographic_scope.includes(region.id)
                          ? 'bg-blue-500/20 border-blue-500/50'
                          : 'bg-zinc-800/30 border-zinc-700 hover:border-zinc-600'
                      }`}
                      onClick={() => handleMultiSelect('geographic_scope', region.id)}
                      data-testid={`region-${region.id}`}
                    >
                      <Checkbox
                        checked={formData.geographic_scope.includes(region.id)}
                        className="border-zinc-600"
                      />
                      <span className="text-sm text-zinc-300">{region.label}</span>
                    </div>
                  ))}
                </div>
                {errors.geographic_scope && (
                  <p className="text-xs text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {errors.geographic_scope}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Entidad legal</Label>
                  <Input
                    value={formData.legal_entity}
                    onChange={(e) => handleChange('legal_entity', e.target.value)}
                    className="form-input"
                    placeholder="Razón social"
                    data-testid="input-legal-entity"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Proceso de negocio</Label>
                  <Input
                    value={formData.business_process}
                    onChange={(e) => handleChange('business_process', e.target.value)}
                    className="form-input"
                    placeholder="Ej: Atención al cliente"
                    data-testid="input-business-process"
                  />
                </div>
              </div>
            </>
          )}

          {/* Step 3: Technical Classification */}
          {currentStep === 2 && (
            <>
              <div className="space-y-3">
                <Label className="text-zinc-300">Tipo de Sistema de IA</Label>
                <div className="grid grid-cols-2 gap-3">
                  {AI_SYSTEM_TYPES.map((type) => (
                    <div
                      key={type.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                        formData.ai_system_type === type.id
                          ? 'bg-blue-500/20 border-blue-500'
                          : 'bg-zinc-800/30 border-zinc-700 hover:border-zinc-600'
                      }`}
                      onClick={() => handleChange('ai_system_type', type.id)}
                      data-testid={`type-${type.id}`}
                    >
                      <div className="font-medium text-white text-sm">{type.label}</div>
                      <div className="text-xs text-zinc-500 mt-1">{type.description}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Rol de la organización</Label>
                <Select
                  value={formData.minsait_role}
                  onValueChange={(v) => handleChange('minsait_role', v)}
                >
                  <SelectTrigger className="form-input" data-testid="select-role">
                    <SelectValue placeholder="Selecciona tu rol respecto al sistema" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {MINSAIT_ROLES.map((role) => (
                      <SelectItem key={role.id} value={role.id}>
                        <div className="flex flex-col">
                          <span>{role.label}</span>
                          <span className="text-xs text-zinc-500">{role.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Tipo de desarrollo</Label>
                <Select
                  value={formData.development_type}
                  onValueChange={(v) => handleChange('development_type', v)}
                >
                  <SelectTrigger className="form-input" data-testid="select-dev-type">
                    <SelectValue placeholder="¿Cómo se desarrolla el sistema?" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {DEVELOPMENT_TYPES.map((dev) => (
                      <SelectItem key={dev.id} value={dev.id}>
                        <div className="flex flex-col">
                          <span>{dev.label}</span>
                          <span className="text-xs text-zinc-500">{dev.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Estado del ciclo de vida</Label>
                <Select
                  value={formData.lifecycle_status}
                  onValueChange={(v) => handleChange('lifecycle_status', v)}
                >
                  <SelectTrigger className="form-input" data-testid="select-status">
                    <SelectValue placeholder="Estado actual del sistema" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {LIFECYCLE_STATUS.map((status) => (
                      <SelectItem key={status.id} value={status.id}>
                        <div className="flex flex-col">
                          <span>{status.label}</span>
                          <span className="text-xs text-zinc-500">{status.description}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-lg bg-zinc-800/30 border border-zinc-700">
                <Checkbox
                  checked={formData.is_third_party}
                  onCheckedChange={(v) => handleChange('is_third_party', v)}
                  className="border-zinc-600"
                  data-testid="checkbox-third-party"
                />
                <div>
                  <div className="text-sm text-white">Producto de terceros</div>
                  <div className="text-xs text-zinc-500">El sistema es proporcionado por un proveedor externo</div>
                </div>
              </div>
            </>
          )}

          {/* Step 4: Purpose & Impact */}
          {currentStep === 3 && (
            <>
              <div className="space-y-2">
                <Label className="text-zinc-300">Ámbito de aplicación</Label>
                <Input
                  value={formData.application_domain}
                  onChange={(e) => handleChange('application_domain', e.target.value)}
                  className="form-input"
                  placeholder="Ej: Recursos Humanos, Marketing, Finanzas..."
                  data-testid="input-domain"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-zinc-300">Tipos de datos de entrada</Label>
                <div className="grid grid-cols-2 gap-2">
                  {DATA_INPUT_TYPES.map((type) => (
                    <div
                      key={type.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        formData.data_input_types.includes(type.id)
                          ? 'bg-blue-500/20 border-blue-500/50'
                          : 'bg-zinc-800/30 border-zinc-700 hover:border-zinc-600'
                      }`}
                      onClick={() => handleMultiSelect('data_input_types', type.id)}
                      data-testid={`data-type-${type.id}`}
                    >
                      <Checkbox
                        checked={formData.data_input_types.includes(type.id)}
                        className="border-zinc-600"
                      />
                      <span className="text-sm text-zinc-300">{type.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-zinc-300">Grupos afectados</Label>
                <div className="grid grid-cols-1 gap-2">
                  {AFFECTED_GROUPS.map((group) => (
                    <div
                      key={group.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        formData.affected_groups.includes(group.id)
                          ? 'bg-blue-500/20 border-blue-500/50'
                          : 'bg-zinc-800/30 border-zinc-700 hover:border-zinc-600'
                      }`}
                      onClick={() => handleMultiSelect('affected_groups', group.id)}
                      data-testid={`affected-${group.id}`}
                    >
                      <Checkbox
                        checked={formData.affected_groups.includes(group.id)}
                        className="border-zinc-600"
                      />
                      <div>
                        <div className="text-sm text-white">{group.label}</div>
                        <div className="text-xs text-zinc-500">{group.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-300">Número estimado de usuarios potenciales</Label>
                <Input
                  value={formData.potential_user_count}
                  onChange={(e) => handleChange('potential_user_count', e.target.value)}
                  className="form-input"
                  placeholder="Ej: 10.000 usuarios, Toda la plantilla, etc."
                  data-testid="input-user-count"
                />
              </div>
            </>
          )}
        </CardContent>

        <CardFooter className="flex justify-between border-t border-zinc-800 pt-6">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="text-zinc-400 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Anterior
          </Button>
          
          {currentStep < STEPS.length - 1 ? (
            <Button onClick={handleNext} className="bg-blue-500 hover:bg-blue-600">
              Siguiente
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-600"
              data-testid="submit-button"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {isEditing ? 'Actualizar' : 'Registrar Sistema'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
};

export default UseCaseForm;
