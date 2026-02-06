import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { aiSystemAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  ArrowLeft,
  Save,
  Loader2,
  FileText,
  Building2,
  Cpu,
  Shield,
  Activity,
  CheckCircle,
  AlertTriangle,
  Plus,
  Trash2,
  Scale,
  Eye,
  Users,
  Database,
  GitBranch,
  TestTube,
  FileCheck,
} from 'lucide-react';
import { toast } from 'sonner';

// Section configuration
const SECTIONS = [
  { id: 'provider', name: 'Proveedor', icon: Building2, description: 'Información del proveedor del sistema' },
  { id: 'models', name: 'Modelos de IA', icon: Cpu, description: 'Modelos y arquitectura' },
  { id: 'components', name: 'Componentes', icon: Database, description: 'Software y hardware' },
  { id: 'oversight', name: 'Supervisión', icon: Eye, description: 'Supervisión humana y transparencia' },
  { id: 'versioning', name: 'Versiones', icon: GitBranch, description: 'Control de versiones' },
  { id: 'testing', name: 'Pruebas', icon: TestTube, description: 'Metodología y métricas' },
  { id: 'security', name: 'Ciberseguridad', icon: Shield, description: 'Medidas de seguridad' },
  { id: 'performance', name: 'Rendimiento', icon: Activity, description: 'Precisión y limitaciones' },
  { id: 'bias', name: 'Sesgos', icon: Scale, description: 'Detección y mitigación' },
  { id: 'compliance', name: 'Conformidad', icon: FileCheck, description: 'Normas y declaraciones' },
  { id: 'postmarket', name: 'Vigilancia', icon: Users, description: 'Vigilancia poscomercialización' },
];

export const TechnicalDocumentation = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const systemId = id || searchParams.get('systemId');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [system, setSystem] = useState(null);
  const [activeSection, setActiveSection] = useState('provider');
  const [docStatus, setDocStatus] = useState(null);
  
  const [formData, setFormData] = useState({
    // Provider Info
    provider_legal_name: '',
    provider_commercial_name: '',
    provider_address: '',
    provider_contact: '',
    authorized_representative_name: '',
    authorized_representative_contact: '',
    
    // Models
    ai_models: [],
    
    // Components
    software_components: [],
    hardware_components: [],
    external_systems: [],
    
    // Oversight
    human_oversight_level: '',
    output_destination: '',
    user_interaction_type: '',
    transparency_to_users: '',
    end_user_type: '',
    
    // Versioning
    system_version: '',
    documentation_version: '',
    version_history: [],
    
    // Testing
    testing_methodology: '',
    validation_metrics: [],
    test_datasets: [],
    
    // Security
    cybersecurity_plan: '',
    cybersecurity_measures: '',
    vulnerabilities: [],
    
    // Performance
    accuracy_level: '',
    robustness_level: '',
    performance_limitations: '',
    foreseeable_misuse: '',
    
    // Bias
    bias_detection_measures: '',
    bias_mitigation_measures: '',
    discriminatory_effects: '',
    
    // Compliance
    harmonized_standards: [],
    conformity_declaration_place: '',
    conformity_declaration_date: '',
    conformity_declaration_signer: '',
    fundamental_rights_assessment: '',
    eu_registry_entry: '',
    
    // Post-market
    post_market_surveillance: '',
    maintenance_procedures: '',
    system_lifespan: '',
    user_instructions_reference: '',
    usage_conditions: '',
    legal_ethical_restrictions: '',
    main_limitations: '',
  });

  const fetchData = async () => {
    try {
      const [sysRes, statusRes] = await Promise.all([
        aiSystemAPI.get(systemId),
        aiSystemAPI.getDocumentationStatus(systemId).catch(() => ({ data: null })),
      ]);
      
      setSystem(sysRes.data);
      setDocStatus(statusRes.data);
      
      // Populate form with existing data
      const data = sysRes.data;
      setFormData(prev => ({
        ...prev,
        provider_legal_name: data.provider_legal_name || '',
        provider_commercial_name: data.provider_commercial_name || '',
        provider_address: data.provider_address || '',
        provider_contact: data.provider_contact || '',
        authorized_representative_name: data.authorized_representative_name || '',
        authorized_representative_contact: data.authorized_representative_contact || '',
        ai_models: data.ai_models || [],
        software_components: data.software_components || [],
        hardware_components: data.hardware_components || [],
        external_systems: data.external_systems || [],
        human_oversight_level: data.human_oversight_level || '',
        output_destination: data.output_destination || '',
        user_interaction_type: data.user_interaction_type || '',
        transparency_to_users: data.transparency_to_users || '',
        end_user_type: data.end_user_type || '',
        system_version: data.system_version || '',
        documentation_version: data.documentation_version || '',
        version_history: data.version_history || [],
        testing_methodology: data.testing_methodology || '',
        validation_metrics: data.validation_metrics || [],
        test_datasets: data.test_datasets || [],
        cybersecurity_plan: data.cybersecurity_plan || '',
        cybersecurity_measures: data.cybersecurity_measures || '',
        vulnerabilities: data.vulnerabilities || [],
        accuracy_level: data.accuracy_level || '',
        robustness_level: data.robustness_level || '',
        performance_limitations: data.performance_limitations || '',
        foreseeable_misuse: data.foreseeable_misuse || '',
        bias_detection_measures: data.bias_detection_measures || '',
        bias_mitigation_measures: data.bias_mitigation_measures || '',
        discriminatory_effects: data.discriminatory_effects || '',
        harmonized_standards: data.harmonized_standards || [],
        conformity_declaration_place: data.conformity_declaration_place || '',
        conformity_declaration_date: data.conformity_declaration_date || '',
        conformity_declaration_signer: data.conformity_declaration_signer || '',
        fundamental_rights_assessment: data.fundamental_rights_assessment || '',
        eu_registry_entry: data.eu_registry_entry || '',
        post_market_surveillance: data.post_market_surveillance || '',
        maintenance_procedures: data.maintenance_procedures || '',
        system_lifespan: data.system_lifespan || '',
        user_instructions_reference: data.user_instructions_reference || '',
        usage_conditions: data.usage_conditions || '',
        legal_ethical_restrictions: data.legal_ethical_restrictions || '',
        main_limitations: data.main_limitations || '',
      }));
    } catch (error) {
      toast.error('Error al cargar el sistema');
      navigate('/inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (systemId) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [systemId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayAdd = (field, template) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], { ...template, identifier: `${Date.now()}` }]
    }));
  };

  const handleArrayUpdate = (field, index, updates) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? { ...item, ...updates } : item)
    }));
  };

  const handleArrayRemove = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await aiSystemAPI.updateDocumentation(systemId, formData);
      toast.success('Documentación guardada');
      fetchData(); // Refresh status
    } catch (error) {
      toast.error('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!systemId) {
    return (
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="py-16">
          <div className="text-center">
            <FileText className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-white mb-2">Selecciona un Sistema de IA</h3>
            <p className="text-zinc-500 mb-4">
              Debes seleccionar un sistema de IA para completar su documentación técnica
            </p>
            <Button onClick={() => navigate('/inventory')} className="bg-blue-500 hover:bg-blue-600">
              Ir al Inventario
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="tech-doc-page">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/inventory/${systemId}`)}
            className="text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white font-[Manrope]">Documentación Técnica</h1>
            <p className="text-zinc-400 mt-1">{system?.system_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {docStatus && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800/50 border border-zinc-700">
              <span className="text-sm text-zinc-400">Completado:</span>
              <Progress value={docStatus.completion_percentage} className="w-24 h-2" />
              <span className="text-sm font-medium text-white">{docStatus.completion_percentage}%</span>
            </div>
          )}
          <Button onClick={handleSave} disabled={saving} className="bg-blue-500 hover:bg-blue-600">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Guardar
          </Button>
        </div>
      </div>

      {/* Risk Level Banner */}
      {system?.risk_level && (
        <Card className={`border-l-4 ${
          system.risk_level === 'prohibited' ? 'border-l-red-500 bg-red-500/10' :
          system.risk_level === 'high' ? 'border-l-orange-500 bg-orange-500/10' :
          system.risk_level === 'limited' ? 'border-l-amber-500 bg-amber-500/10' :
          'border-l-emerald-500 bg-emerald-500/10'
        } bg-zinc-900/50 border-zinc-800`}>
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className={`w-5 h-5 ${
                system.risk_level === 'prohibited' ? 'text-red-500' :
                system.risk_level === 'high' ? 'text-orange-500' :
                system.risk_level === 'limited' ? 'text-amber-500' :
                'text-emerald-500'
              }`} />
              <div>
                <p className="text-sm text-white font-medium">
                  Nivel de Riesgo: {system.risk_level === 'prohibited' ? 'Inaceptable (Prohibido)' :
                    system.risk_level === 'high' ? 'Alto Riesgo' :
                    system.risk_level === 'limited' ? 'Riesgo Limitado' : 'Riesgo Mínimo'}
                </p>
                {system.risk_level === 'high' && (
                  <p className="text-xs text-zinc-400 mt-1">
                    Este sistema requiere documentación técnica completa según el Anexo IV del AI Act
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sections Navigation */}
      <div className="flex gap-6">
        {/* Sidebar */}
        <Card className="hidden lg:block w-64 shrink-0 bg-zinc-900/50 border-zinc-800 h-fit sticky top-6">
          <CardContent className="p-2">
            <nav className="space-y-1">
              {SECTIONS.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                      isActive 
                        ? 'bg-blue-500/20 text-blue-500' 
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm">{section.name}</span>
                  </button>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Content Area */}
        <div className="flex-1 space-y-6">
          {/* Mobile Section Selector */}
          <div className="lg:hidden">
            <Select value={activeSection} onValueChange={setActiveSection}>
              <SelectTrigger className="form-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                {SECTIONS.map((section) => (
                  <SelectItem key={section.id} value={section.id}>{section.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Provider Section */}
          {activeSection === 'provider' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-500" />
                  Información del Proveedor
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Datos de identificación del proveedor según Anexo IV.2 del AI Act
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Razón social</Label>
                    <Input
                      value={formData.provider_legal_name}
                      onChange={(e) => handleChange('provider_legal_name', e.target.value)}
                      className="form-input"
                      placeholder="Nombre legal completo"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Nombre comercial</Label>
                    <Input
                      value={formData.provider_commercial_name}
                      onChange={(e) => handleChange('provider_commercial_name', e.target.value)}
                      className="form-input"
                      placeholder="Marca o nombre comercial"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Domicilio social</Label>
                  <Textarea
                    value={formData.provider_address}
                    onChange={(e) => handleChange('provider_address', e.target.value)}
                    className="form-input"
                    placeholder="Dirección completa"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Datos de contacto</Label>
                  <Input
                    value={formData.provider_contact}
                    onChange={(e) => handleChange('provider_contact', e.target.value)}
                    className="form-input"
                    placeholder="Email, teléfono, etc."
                  />
                </div>
                
                <div className="pt-4 border-t border-zinc-800">
                  <h4 className="text-sm font-medium text-zinc-300 mb-4">
                    Representante autorizado (si el proveedor está fuera del EEE)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Nombre del representante</Label>
                      <Input
                        value={formData.authorized_representative_name}
                        onChange={(e) => handleChange('authorized_representative_name', e.target.value)}
                        className="form-input"
                        placeholder="Nombre completo"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-300">Contacto del representante</Label>
                      <Input
                        value={formData.authorized_representative_contact}
                        onChange={(e) => handleChange('authorized_representative_contact', e.target.value)}
                        className="form-input"
                        placeholder="Email o teléfono"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Models Section */}
          {activeSection === 'models' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-purple-500" />
                      Modelos de IA
                    </CardTitle>
                    <CardDescription className="text-zinc-400">
                      Información detallada de los modelos utilizados
                    </CardDescription>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleArrayAdd('ai_models', { name: '', provider: '', version: '', architecture: '' })}
                    className="bg-purple-500 hover:bg-purple-600"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Añadir Modelo
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.ai_models.length === 0 ? (
                  <div className="text-center py-8 text-zinc-500">
                    No hay modelos registrados. Haz clic en "Añadir Modelo" para comenzar.
                  </div>
                ) : (
                  formData.ai_models.map((model, index) => (
                    <div key={model.identifier || index} className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700 space-y-4">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-purple-500/20 text-purple-400">Modelo #{index + 1}</Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleArrayRemove('ai_models', index)}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-zinc-300">Nombre del modelo</Label>
                          <Input
                            value={model.name || ''}
                            onChange={(e) => handleArrayUpdate('ai_models', index, { name: e.target.value })}
                            className="form-input"
                            placeholder="Ej: GPT-4, Claude, etc."
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-zinc-300">Proveedor</Label>
                          <Input
                            value={model.provider || ''}
                            onChange={(e) => handleArrayUpdate('ai_models', index, { provider: e.target.value })}
                            className="form-input"
                            placeholder="Ej: OpenAI, Anthropic"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-zinc-300">Versión</Label>
                          <Input
                            value={model.version || ''}
                            onChange={(e) => handleArrayUpdate('ai_models', index, { version: e.target.value })}
                            className="form-input"
                            placeholder="Ej: v1.0, 4-turbo"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-zinc-300">Arquitectura</Label>
                          <Input
                            value={model.architecture || ''}
                            onChange={(e) => handleArrayUpdate('ai_models', index, { architecture: e.target.value })}
                            className="form-input"
                            placeholder="Ej: Transformer, CNN"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {/* Oversight Section */}
          {activeSection === 'oversight' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Eye className="w-5 h-5 text-amber-500" />
                  Supervisión Humana
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Medidas de vigilancia y transparencia según Art. 14 del AI Act
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Nivel de supervisión humana</Label>
                  <Select
                    value={formData.human_oversight_level}
                    onValueChange={(v) => handleChange('human_oversight_level', v)}
                  >
                    <SelectTrigger className="form-input">
                      <SelectValue placeholder="Selecciona el nivel" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      <SelectItem value="human_in_loop">Human-in-the-loop: Humano aprueba cada decisión</SelectItem>
                      <SelectItem value="human_on_loop">Human-on-the-loop: Humano supervisa sin aprobar cada decisión</SelectItem>
                      <SelectItem value="human_out_loop">Human-out-of-the-loop: Sin supervisión humana directa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-zinc-300">Destino de los resultados</Label>
                  <Select
                    value={formData.output_destination}
                    onValueChange={(v) => handleChange('output_destination', v)}
                  >
                    <SelectTrigger className="form-input">
                      <SelectValue placeholder="Selecciona el destino" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      <SelectItem value="human_review">Revisión humana antes de acción</SelectItem>
                      <SelectItem value="direct_action">Acción directa sin revisión humana</SelectItem>
                      <SelectItem value="recommendation">Solo recomendación/sugerencia</SelectItem>
                      <SelectItem value="information">Solo información/análisis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-zinc-300">¿Se informa a los usuarios que interactúan con IA?</Label>
                  <Select
                    value={formData.transparency_to_users}
                    onValueChange={(v) => handleChange('transparency_to_users', v)}
                  >
                    <SelectTrigger className="form-input">
                      <SelectValue placeholder="Selecciona una opción" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-800">
                      <SelectItem value="always">Sí, siempre se informa claramente</SelectItem>
                      <SelectItem value="never">No se informa expresamente</SelectItem>
                      <SelectItem value="depends">Depende del contexto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Performance Section */}
          {activeSection === 'performance' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Activity className="w-5 h-5 text-emerald-500" />
                  Rendimiento del Sistema
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Precisión, solidez y limitaciones según Art. 15 del AI Act
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Nivel de precisión</Label>
                  <Textarea
                    value={formData.accuracy_level}
                    onChange={(e) => handleChange('accuracy_level', e.target.value)}
                    className="form-input"
                    placeholder="Describe el nivel de precisión del sistema y las métricas utilizadas..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Nivel de solidez</Label>
                  <Textarea
                    value={formData.robustness_level}
                    onChange={(e) => handleChange('robustness_level', e.target.value)}
                    className="form-input"
                    placeholder="Describe la robustez del sistema ante errores y manipulaciones..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Limitaciones conocidas</Label>
                  <Textarea
                    value={formData.performance_limitations}
                    onChange={(e) => handleChange('performance_limitations', e.target.value)}
                    className="form-input"
                    placeholder="Describe las limitaciones conocidas del sistema..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Usos indebidos previsibles</Label>
                  <Textarea
                    value={formData.foreseeable_misuse}
                    onChange={(e) => handleChange('foreseeable_misuse', e.target.value)}
                    className="form-input"
                    placeholder="Describe posibles usos indebidos y sus riesgos..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Security Section */}
          {activeSection === 'security' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-500" />
                  Ciberseguridad
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Medidas de seguridad implementadas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Plan de ciberseguridad</Label>
                  <Textarea
                    value={formData.cybersecurity_plan}
                    onChange={(e) => handleChange('cybersecurity_plan', e.target.value)}
                    className="form-input"
                    placeholder="Describe el plan general de ciberseguridad..."
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Medidas implementadas</Label>
                  <Textarea
                    value={formData.cybersecurity_measures}
                    onChange={(e) => handleChange('cybersecurity_measures', e.target.value)}
                    className="form-input"
                    placeholder="Lista las medidas de seguridad implementadas..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Bias Section */}
          {activeSection === 'bias' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Scale className="w-5 h-5 text-yellow-500" />
                  Sesgos y Discriminación
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Medidas de detección y mitigación de sesgos según Art. 10 del AI Act
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Medidas de detección de sesgos</Label>
                  <Textarea
                    value={formData.bias_detection_measures}
                    onChange={(e) => handleChange('bias_detection_measures', e.target.value)}
                    className="form-input"
                    placeholder="Describe las técnicas utilizadas para detectar sesgos..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Medidas de mitigación</Label>
                  <Textarea
                    value={formData.bias_mitigation_measures}
                    onChange={(e) => handleChange('bias_mitigation_measures', e.target.value)}
                    className="form-input"
                    placeholder="Describe las medidas para mitigar los sesgos detectados..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Efectos discriminatorios potenciales</Label>
                  <Textarea
                    value={formData.discriminatory_effects}
                    onChange={(e) => handleChange('discriminatory_effects', e.target.value)}
                    className="form-input"
                    placeholder="Describe los efectos discriminatorios potenciales identificados..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Post-market Section */}
          {activeSection === 'postmarket' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-500" />
                  Vigilancia Poscomercialización
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Sistema de seguimiento según Art. 72 del AI Act
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Sistema de vigilancia</Label>
                  <Textarea
                    value={formData.post_market_surveillance}
                    onChange={(e) => handleChange('post_market_surveillance', e.target.value)}
                    className="form-input"
                    placeholder="Describe el sistema de vigilancia poscomercialización..."
                    rows={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Procedimientos de mantenimiento</Label>
                  <Textarea
                    value={formData.maintenance_procedures}
                    onChange={(e) => handleChange('maintenance_procedures', e.target.value)}
                    className="form-input"
                    placeholder="Describe los procedimientos de mantenimiento del sistema..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Vida útil prevista</Label>
                    <Input
                      value={formData.system_lifespan}
                      onChange={(e) => handleChange('system_lifespan', e.target.value)}
                      className="form-input"
                      placeholder="Ej: 5 años, Indefinida"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Referencia a instrucciones de uso</Label>
                    <Input
                      value={formData.user_instructions_reference}
                      onChange={(e) => handleChange('user_instructions_reference', e.target.value)}
                      className="form-input"
                      placeholder="URL o referencia al documento"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Other sections can follow the same pattern */}
          {activeSection === 'components' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <Database className="w-5 h-5 text-indigo-500" />
                  Componentes del Sistema
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  Software, hardware y sistemas externos
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-zinc-500 text-center py-8">
                  Esta sección permite gestionar los componentes software, hardware y sistemas externos que interoperan con el sistema de IA.
                </p>
              </CardContent>
            </Card>
          )}

          {activeSection === 'versioning' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-green-500" />
                  Control de Versiones
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Versión del sistema</Label>
                    <Input
                      value={formData.system_version}
                      onChange={(e) => handleChange('system_version', e.target.value)}
                      className="form-input"
                      placeholder="Ej: 1.0.0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Versión de la documentación</Label>
                    <Input
                      value={formData.documentation_version}
                      onChange={(e) => handleChange('documentation_version', e.target.value)}
                      className="form-input"
                      placeholder="Ej: 1.0"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'testing' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <TestTube className="w-5 h-5 text-pink-500" />
                  Pruebas y Validación
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Metodología de pruebas</Label>
                  <Textarea
                    value={formData.testing_methodology}
                    onChange={(e) => handleChange('testing_methodology', e.target.value)}
                    className="form-input"
                    placeholder="Describe la metodología de pruebas utilizada..."
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'compliance' && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-teal-500" />
                  Conformidad
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Lugar de la declaración</Label>
                    <Input
                      value={formData.conformity_declaration_place}
                      onChange={(e) => handleChange('conformity_declaration_place', e.target.value)}
                      className="form-input"
                      placeholder="Ciudad, País"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Fecha de la declaración</Label>
                    <Input
                      type="date"
                      value={formData.conformity_declaration_date}
                      onChange={(e) => handleChange('conformity_declaration_date', e.target.value)}
                      className="form-input"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Firmante de la declaración</Label>
                  <Input
                    value={formData.conformity_declaration_signer}
                    onChange={(e) => handleChange('conformity_declaration_signer', e.target.value)}
                    className="form-input"
                    placeholder="Nombre y cargo"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Entrada en el Registro UE</Label>
                  <Input
                    value={formData.eu_registry_entry}
                    onChange={(e) => handleChange('eu_registry_entry', e.target.value)}
                    className="form-input"
                    placeholder="URL del registro"
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default TechnicalDocumentation;
