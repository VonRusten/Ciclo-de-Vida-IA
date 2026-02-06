import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCaseAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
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
import { ArrowLeft, Save, Loader2, Building2, User, Globe, Cpu } from 'lucide-react';
import { toast } from 'sonner';

const GEOGRAPHIC_REGIONS = [
  { id: 'global', label: 'Global: sin limitación geográfica' },
  { id: 'emea', label: 'EMEA' },
  { id: 'na', label: 'NA (Norteamérica)' },
  { id: 'latam', label: 'LATAM' },
  { id: 'apac', label: 'APAC' },
];

const DATA_TYPES = [
  { id: 'personal_id', label: 'Datos personales identificativos' },
  { id: 'sensitive', label: 'Datos sensibles (salud, religión, etc.)' },
  { id: 'biometric', label: 'Datos biométricos' },
  { id: 'financial', label: 'Datos financieros' },
  { id: 'behavioral', label: 'Datos de comportamiento' },
  { id: 'non_personal', label: 'Solo datos no personales o agregados' },
];

const AFFECTED_GROUPS = [
  { id: 'candidates', label: 'Candidatos (sin contrato laboral)' },
  { id: 'employees', label: 'Trabajadores (contrato vigente)' },
  { id: 'ex_employees', label: 'Extrabajadores' },
  { id: 'contractors', label: 'Prestadores de servicios externos' },
  { id: 'customers', label: 'Clientes' },
  { id: 'general_public', label: 'Público general' },
];

export const UseCaseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [formData, setFormData] = useState({
    // Basic info
    name: '',
    description: '',
    owner_name: '',
    owner_email: '',
    
    // Organizational scope
    organization_scope: 'all_companies',
    business_units: [],
    geographic_regions: [],
    legal_entity: '',
    business_process: '',
    
    // Technical info
    ai_system_type: 'generative',
    is_third_party: false,
    is_own_development: true,
    development_type: 'internal',
    provider: '',
    model_name: '',
    
    // Status
    status: 'ideation',
    purpose: '',
    data_types: [],
    affected_groups: [],
  });

  useEffect(() => {
    if (isEditing) {
      fetchUseCase();
    }
  }, [id]);

  const fetchUseCase = async () => {
    try {
      const res = await useCaseAPI.get(id);
      setFormData({
        ...formData,
        ...res.data,
        business_units: res.data.business_units || [],
        geographic_regions: res.data.geographic_regions || [],
        data_types: res.data.data_types || [],
        affected_groups: res.data.affected_groups || [],
      });
    } catch (error) {
      toast.error('Error al cargar el caso de uso');
      navigate('/inventory');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (field, itemId, checked) => {
    setFormData((prev) => ({
      ...prev,
      [field]: checked
        ? [...prev[field], itemId]
        : prev[field].filter((id) => id !== itemId),
    }));
  };

  const handleBooleanChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value === 'true' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditing) {
        await useCaseAPI.update(id, formData);
        toast.success('Caso de uso actualizado');
      } else {
        const res = await useCaseAPI.create(formData);
        toast.success('Caso de uso creado');
        navigate(`/inventory/${res.data.id}`);
        return;
      }
      navigate('/inventory');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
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

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto" data-testid="usecase-form">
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
            {isEditing ? 'Editar Caso de Uso' : 'Nuevo Caso de Uso'}
          </h1>
          <p className="text-zinc-400 mt-1">
            {isEditing ? 'Actualiza la información del caso de uso' : 'Registra un nuevo sistema de IA en el inventario'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Owner Info */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" />
              <CardTitle className="text-lg text-white font-[Manrope]">Responsable (Owner)</CardTitle>
            </div>
            <CardDescription className="text-zinc-400">
              Indica el responsable del sistema de IA
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="owner_name" className="text-zinc-300">Nombre y apellidos</Label>
                <Input
                  id="owner_name"
                  name="owner_name"
                  value={formData.owner_name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Juan García López"
                  data-testid="owner-name-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="owner_email" className="text-zinc-300">Correo electrónico</Label>
                <Input
                  id="owner_email"
                  name="owner_email"
                  type="email"
                  value={formData.owner_email}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="juan.garcia@empresa.com"
                  data-testid="owner-email-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Basic Info */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-purple-500" />
              <CardTitle className="text-lg text-white font-[Manrope]">Información del Sistema</CardTitle>
            </div>
            <CardDescription className="text-zinc-400">
              Datos generales del sistema de IA
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-zinc-300">Nombre del sistema de IA *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="form-input"
                placeholder="Ej: Chatbot de atención al cliente"
                data-testid="name-input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-zinc-300">Descripción *</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="form-input min-h-[100px]"
                placeholder="Describe el sistema de IA y su funcionamiento..."
                data-testid="description-input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose" className="text-zinc-300">Propósito y objetivo *</Label>
              <Textarea
                id="purpose"
                name="purpose"
                value={formData.purpose}
                onChange={handleChange}
                required
                className="form-input min-h-[80px]"
                placeholder="¿Cuál es el objetivo principal de este sistema de IA?"
                data-testid="purpose-input"
              />
            </div>
          </CardContent>
        </Card>

        {/* Organizational Scope */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald-500" />
              <CardTitle className="text-lg text-white font-[Manrope]">Alcance Organizativo</CardTitle>
            </div>
            <CardDescription className="text-zinc-400">
              Define el alcance de utilización del sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Alcance organizativo</Label>
              <Select
                value={formData.organization_scope}
                onValueChange={(v) => handleSelectChange('organization_scope', v)}
              >
                <SelectTrigger className="form-input" data-testid="org-scope-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="all_companies">Todas las empresas del grupo</SelectItem>
                  <SelectItem value="specific_companies">Solo determinadas empresas</SelectItem>
                  <SelectItem value="all_units">Todas las Unidades de negocio</SelectItem>
                  <SelectItem value="specific_units">Determinadas Unidades de negocio</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="legal_entity" className="text-zinc-300">Entidad Legal</Label>
                <Input
                  id="legal_entity"
                  name="legal_entity"
                  value={formData.legal_entity}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Nombre de la empresa"
                  data-testid="legal-entity-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="business_process" className="text-zinc-300">Proceso de Negocio / Área</Label>
                <Input
                  id="business_process"
                  name="business_process"
                  value={formData.business_process}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Ej: Atención al Cliente, RRHH, etc."
                  data-testid="business-process-input"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-zinc-300">Alcance geográfico</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {GEOGRAPHIC_REGIONS.map((region) => (
                  <div key={region.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={`region-${region.id}`}
                      checked={formData.geographic_regions.includes(region.id)}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange('geographic_regions', region.id, checked)
                      }
                      data-testid={`region-${region.id}`}
                    />
                    <label
                      htmlFor={`region-${region.id}`}
                      className="text-sm text-zinc-300 cursor-pointer"
                    >
                      {region.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Info */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-amber-500" />
              <CardTitle className="text-lg text-white font-[Manrope]">Información Técnica</CardTitle>
            </div>
            <CardDescription className="text-zinc-400">
              Detalles técnicos y rol de la organización
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-zinc-300">¿Es un producto de terceros?</Label>
                <Select
                  value={formData.is_third_party ? 'true' : 'false'}
                  onValueChange={(v) => handleBooleanChange('is_third_party', v)}
                >
                  <SelectTrigger className="form-input" data-testid="third-party-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="true">Sí, producto comercial de terceros</SelectItem>
                    <SelectItem value="false">No, desarrollo propio o personalizado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Tipo de desarrollo</Label>
                <Select
                  value={formData.development_type}
                  onValueChange={(v) => handleSelectChange('development_type', v)}
                >
                  <SelectTrigger className="form-input" data-testid="dev-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="internal">Desarrollo interno con medios propios</SelectItem>
                    <SelectItem value="external_support">Desarrollo con apoyo de proveedores</SelectItem>
                    <SelectItem value="turnkey">Desarrollo llave en mano por proveedor</SelectItem>
                    <SelectItem value="undecided">Aún no está decidido</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-zinc-300">Tipo de sistema de IA *</Label>
                <Select
                  value={formData.ai_system_type}
                  onValueChange={(v) => handleSelectChange('ai_system_type', v)}
                >
                  <SelectTrigger className="form-input" data-testid="system-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="generative">IA Generativa</SelectItem>
                    <SelectItem value="predictive">IA Predictiva</SelectItem>
                    <SelectItem value="rules_based">Basado en Reglas</SelectItem>
                    <SelectItem value="hybrid">Híbrido</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Estado *</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => handleSelectChange('status', v)}
                >
                  <SelectTrigger className="form-input" data-testid="status-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="ideation">En Ideación</SelectItem>
                    <SelectItem value="pilot">Piloto</SelectItem>
                    <SelectItem value="production">Producción</SelectItem>
                    <SelectItem value="retired">Retirado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="provider" className="text-zinc-300">Proveedor</Label>
                <Input
                  id="provider"
                  name="provider"
                  value={formData.provider}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Ej: OpenAI, Microsoft, Interno"
                  data-testid="provider-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model_name" className="text-zinc-300">Modelo</Label>
                <Input
                  id="model_name"
                  name="model_name"
                  value={formData.model_name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Ej: GPT-4, Claude, Modelo propio"
                  data-testid="model-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data & Impact */}
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-lg text-white font-[Manrope]">Datos e Impacto</CardTitle>
            <CardDescription className="text-zinc-400">
              Información sobre los datos utilizados y grupos afectados
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label className="text-zinc-300">Tipos de datos procesados</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {DATA_TYPES.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={`data-${item.id}`}
                      checked={formData.data_types.includes(item.id)}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange('data_types', item.id, checked)
                      }
                      data-testid={`data-type-${item.id}`}
                    />
                    <label
                      htmlFor={`data-${item.id}`}
                      className="text-sm text-zinc-300 cursor-pointer"
                    >
                      {item.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-zinc-300">Grupos afectados</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {AFFECTED_GROUPS.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={`group-${item.id}`}
                      checked={formData.affected_groups.includes(item.id)}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange('affected_groups', item.id, checked)
                      }
                      data-testid={`affected-group-${item.id}`}
                    />
                    <label
                      htmlFor={`group-${item.id}`}
                      className="text-sm text-zinc-300 cursor-pointer"
                    >
                      {item.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/inventory')}
            className="border-zinc-700"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600"
            disabled={loading}
            data-testid="submit-btn"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {isEditing ? 'Guardar cambios' : 'Crear caso de uso'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default UseCaseForm;
