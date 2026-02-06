import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { aiSystemAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Checkbox } from '../components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/ui/accordion';
import {
  ArrowLeft,
  Save,
  Loader2,
  FileText,
  Building2,
  Cpu,
  Shield,
  Activity,
  Plus,
  Trash2,
  Link2,
  Database,
  GitBranch,
  TestTube,
  FileCheck,
  Eye,
  Scale,
  Users,
  ChevronRight,
  AlertTriangle,
  Server,
  HardDrive,
  Globe,
  BarChart3,
  Layers,
} from 'lucide-react';
import { toast } from 'sonner';

// ============================================================
// SECTION CONFIGURATION
// ============================================================
const SECTIONS = [
  { id: 'provider', name: 'Proveedor', icon: Building2, description: 'Información del proveedor del sistema' },
  { id: 'models', name: 'Modelos de IA', icon: Cpu, description: 'Modelos, datasets y entrenamiento' },
  { id: 'datasets', name: 'Datasets', icon: Database, description: 'Conjuntos de datos utilizados' },
  { id: 'metrics', name: 'Métricas', icon: BarChart3, description: 'Métricas de medición y umbrales' },
  { id: 'tests', name: 'Pruebas', icon: TestTube, description: 'Ensayos y validaciones' },
  { id: 'components', name: 'Componentes', icon: Layers, description: 'Software, hardware y sistemas externos' },
  { id: 'oversight', name: 'Supervisión', icon: Eye, description: 'Supervisión humana y transparencia' },
  { id: 'security', name: 'Ciberseguridad', icon: Shield, description: 'Vulnerabilidades y controles' },
  { id: 'performance', name: 'Rendimiento', icon: Activity, description: 'Precisión, solidez y limitaciones' },
  { id: 'bias', name: 'Sesgos', icon: Scale, description: 'Detección y mitigación de sesgos' },
  { id: 'standards', name: 'Normas', icon: FileCheck, description: 'Normas armonizadas aplicadas' },
  { id: 'compliance', name: 'Conformidad', icon: FileText, description: 'Declaración UE y registro' },
];

const DATASET_PURPOSES = [
  { value: 'training', label: 'Entrenamiento' },
  { value: 'validation', label: 'Validación' },
  { value: 'test', label: 'Prueba' },
];

const DATA_SOURCE_TYPES = [
  { value: 'public', label: 'Públicamente disponible' },
  { value: 'private', label: 'Privado de terceros' },
  { value: 'crawled', label: 'Extraído en línea' },
  { value: 'synthetic', label: 'Sintético' },
  { value: 'user_data', label: 'Datos de usuarios' },
  { value: 'other', label: 'Otra fuente' },
];

const TEST_PHASES = [
  { value: 'conception', label: 'Concepción' },
  { value: 'design', label: 'Diseño' },
  { value: 'development', label: 'Desarrollo' },
  { value: 'verification', label: 'Verificación' },
  { value: 'deployment', label: 'Despliegue' },
  { value: 'production', label: 'Producción' },
];

// ============================================================
// ENTITY FORM DIALOGS
// ============================================================

const ModelFormDialog = ({ open, onClose, onSave, model, datasets }) => {
  const [formData, setFormData] = useState(model || {
    name: '', provider: '', version: '', architecture: '',
    input_modalities: [], output_modalities: [], dataset_ids: [],
  });

  useEffect(() => {
    setFormData(model || { name: '', provider: '', version: '', architecture: '', input_modalities: [], output_modalities: [], dataset_ids: [] });
  }, [model]);

  const handleSave = () => {
    if (!formData.name) {
      toast.error('El nombre del modelo es obligatorio');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">{model ? 'Editar Modelo' : 'Añadir Modelo de IA'}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Define los detalles del modelo de IA y vincula los datasets utilizados
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Nombre del modelo *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="form-input"
                placeholder="Ej: GPT-4, Llama 3.1"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Proveedor</Label>
              <Input
                value={formData.provider || ''}
                onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                className="form-input"
                placeholder="Ej: OpenAI, Meta"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Versión</Label>
              <Input
                value={formData.version || ''}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                className="form-input"
                placeholder="Ej: 4-turbo, 3.1-405B"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Arquitectura</Label>
              <Input
                value={formData.architecture || ''}
                onChange={(e) => setFormData({ ...formData, architecture: e.target.value })}
                className="form-input"
                placeholder="Ej: Transformer, CNN"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-300">Finalidades previstas</Label>
            <Textarea
              value={formData.intended_purposes?.join('\n') || ''}
              onChange={(e) => setFormData({ ...formData, intended_purposes: e.target.value.split('\n').filter(Boolean) })}
              className="form-input"
              placeholder="Una finalidad por línea"
              rows={3}
            />
          </div>

          {datasets && datasets.length > 0 && (
            <div className="space-y-2">
              <Label className="text-zinc-300">Datasets vinculados</Label>
              <div className="space-y-2 p-3 bg-zinc-800/50 rounded-lg">
                {datasets.map((ds) => (
                  <div key={ds.id} className="flex items-center gap-3">
                    <Checkbox
                      checked={formData.dataset_ids?.includes(ds.id)}
                      onCheckedChange={(checked) => {
                        const newIds = checked
                          ? [...(formData.dataset_ids || []), ds.id]
                          : formData.dataset_ids?.filter(id => id !== ds.id) || [];
                        setFormData({ ...formData, dataset_ids: newIds });
                      }}
                    />
                    <div>
                      <span className="text-sm text-white">{ds.name}</span>
                      <Badge className="ml-2 text-xs">{ds.purpose}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600">
            {model ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


const DatasetFormDialog = ({ open, onClose, onSave, dataset }) => {
  const [formData, setFormData] = useState(dataset || {
    name: '', purpose: 'training', modalities: [], size: '',
  });

  useEffect(() => {
    setFormData(dataset || { name: '', purpose: 'training', modalities: [], size: '' });
  }, [dataset]);

  const handleSave = () => {
    if (!formData.name) {
      toast.error('El nombre del dataset es obligatorio');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-white">{dataset ? 'Editar Dataset' : 'Añadir Dataset'}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Define las características del conjunto de datos
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Nombre del dataset *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="form-input"
                placeholder="Ej: Dataset de entrenamiento v1"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Propósito *</Label>
              <Select
                value={formData.purpose}
                onValueChange={(v) => setFormData({ ...formData, purpose: v })}
              >
                <SelectTrigger className="form-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {DATASET_PURPOSES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Tamaño</Label>
              <Input
                value={formData.size || ''}
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                className="form-input"
                placeholder="Ej: 10GB, 1M registros"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Fecha de adquisición</Label>
              <Input
                type="date"
                value={formData.last_acquisition_date || ''}
                onChange={(e) => setFormData({ ...formData, last_acquisition_date: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-300">Modalidades</Label>
            <div className="flex flex-wrap gap-2">
              {['Texto', 'Imagen', 'Audio', 'Video', 'Datos estructurados'].map((mod) => (
                <Badge
                  key={mod}
                  className={`cursor-pointer ${
                    formData.modalities?.includes(mod) 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-zinc-800 text-zinc-400'
                  }`}
                  onClick={() => {
                    const newMods = formData.modalities?.includes(mod)
                      ? formData.modalities.filter(m => m !== mod)
                      : [...(formData.modalities || []), mod];
                    setFormData({ ...formData, modalities: newMods });
                  }}
                >
                  {mod}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-300">Características lingüísticas</Label>
            <Input
              value={formData.language_characteristics || ''}
              onChange={(e) => setFormData({ ...formData, language_characteristics: e.target.value })}
              className="form-input"
              placeholder="Ej: Español, Inglés, multilingüe"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600">
            {dataset ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


const MetricFormDialog = ({ open, onClose, onSave, metric }) => {
  const [formData, setFormData] = useState(metric || { name: '', purpose: '', acceptance_threshold: '' });

  useEffect(() => {
    setFormData(metric || { name: '', purpose: '', acceptance_threshold: '' });
  }, [metric]);

  const handleSave = () => {
    if (!formData.name) {
      toast.error('El nombre de la métrica es obligatorio');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">{metric ? 'Editar Métrica' : 'Añadir Métrica'}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-zinc-300">Nombre de la métrica *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-input"
              placeholder="Ej: Accuracy, F1-Score, Latencia"
            />
          </div>
          
          <div className="space-y-2">
            <Label className="text-zinc-300">Propósito</Label>
            <Textarea
              value={formData.purpose || ''}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              className="form-input"
              placeholder="¿Qué mide y por qué es importante?"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Umbral de aceptación</Label>
              <Input
                value={formData.acceptance_threshold || ''}
                onChange={(e) => setFormData({ ...formData, acceptance_threshold: e.target.value })}
                className="form-input"
                placeholder="Ej: >= 0.95"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Frecuencia de control</Label>
              <Input
                value={formData.frequency || ''}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                className="form-input"
                placeholder="Ej: Diaria, En validación"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-300">Acciones si no se cumple</Label>
            <Textarea
              value={formData.actions_on_failure || ''}
              onChange={(e) => setFormData({ ...formData, actions_on_failure: e.target.value })}
              className="form-input"
              placeholder="¿Qué ocurre si el valor está por debajo del umbral?"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600">
            {metric ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


const TestFormDialog = ({ open, onClose, onSave, test, datasets, metrics }) => {
  const [formData, setFormData] = useState(test || { name: '', dataset_ids: [], metric_ids: [] });

  useEffect(() => {
    setFormData(test || { name: '', dataset_ids: [], metric_ids: [] });
  }, [test]);

  const handleSave = () => {
    if (!formData.name) {
      toast.error('El nombre del ensayo es obligatorio');
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">{test ? 'Editar Ensayo' : 'Añadir Ensayo'}</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Define el ensayo y vincula los datasets y métricas utilizadas
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-zinc-300">Nombre del ensayo *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-input"
              placeholder="Ej: Validación de precisión v1"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Fecha inicio</Label>
              <Input
                type="date"
                value={formData.start_date || ''}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="form-input"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Fecha fin</Label>
              <Input
                type="date"
                value={formData.end_date || ''}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="form-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Versión del sistema</Label>
              <Input
                value={formData.system_version || ''}
                onChange={(e) => setFormData({ ...formData, system_version: e.target.value })}
                className="form-input"
                placeholder="Ej: 1.0.0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Fase</Label>
              <Select
                value={formData.phase || ''}
                onValueChange={(v) => setFormData({ ...formData, phase: v })}
              >
                <SelectTrigger className="form-input">
                  <SelectValue placeholder="Selecciona fase" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {TEST_PHASES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-300">Descripción funcional</Label>
            <Textarea
              value={formData.functional_description || ''}
              onChange={(e) => setFormData({ ...formData, functional_description: e.target.value })}
              className="form-input"
              placeholder="Objetivo, alcance, componentes probados..."
              rows={3}
            />
          </div>

          {datasets && datasets.length > 0 && (
            <div className="space-y-2">
              <Label className="text-zinc-300 flex items-center gap-2">
                <Database className="w-4 h-4" />
                Datasets utilizados en este ensayo
              </Label>
              <div className="space-y-2 p-3 bg-zinc-800/50 rounded-lg max-h-40 overflow-y-auto">
                {datasets.map((ds) => (
                  <div key={ds.id} className="flex items-center gap-3">
                    <Checkbox
                      checked={formData.dataset_ids?.includes(ds.id)}
                      onCheckedChange={(checked) => {
                        const newIds = checked
                          ? [...(formData.dataset_ids || []), ds.id]
                          : formData.dataset_ids?.filter(id => id !== ds.id) || [];
                        setFormData({ ...formData, dataset_ids: newIds });
                      }}
                    />
                    <span className="text-sm text-white">{ds.name}</span>
                    <Badge className="text-xs">{ds.purpose}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {metrics && metrics.length > 0 && (
            <div className="space-y-2">
              <Label className="text-zinc-300 flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Métricas medidas en este ensayo
              </Label>
              <div className="space-y-2 p-3 bg-zinc-800/50 rounded-lg max-h-40 overflow-y-auto">
                {metrics.map((m) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <Checkbox
                      checked={formData.metric_ids?.includes(m.id)}
                      onCheckedChange={(checked) => {
                        const newIds = checked
                          ? [...(formData.metric_ids || []), m.id]
                          : formData.metric_ids?.filter(id => id !== m.id) || [];
                        setFormData({ ...formData, metric_ids: newIds });
                      }}
                    />
                    <span className="text-sm text-white">{m.name}</span>
                    {m.acceptance_threshold && (
                      <span className="text-xs text-zinc-500">Umbral: {m.acceptance_threshold}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-zinc-300">Resultado</Label>
            <Textarea
              value={formData.result || ''}
              onChange={(e) => setFormData({ ...formData, result: e.target.value })}
              className="form-input"
              placeholder="Resumen del resultado del ensayo..."
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600">
            {test ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


// ============================================================
// ENTITY CARD COMPONENTS
// ============================================================

const EntityCard = ({ title, icon: Icon, items, onAdd, onEdit, onDelete, emptyText, renderItem }) => (
  <Card className="bg-zinc-900/50 border-zinc-800">
    <CardHeader className="pb-3">
      <div className="flex items-center justify-between">
        <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
          <Icon className="w-5 h-5 text-blue-500" />
          {title}
        </CardTitle>
        <Button size="sm" onClick={onAdd} className="bg-blue-500 hover:bg-blue-600">
          <Plus className="w-4 h-4 mr-1" /> Añadir
        </Button>
      </div>
    </CardHeader>
    <CardContent>
      {items && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div 
              key={item.id || index} 
              className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-zinc-600 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  {renderItem(item)}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onEdit(item)}
                    className="h-8 w-8 text-zinc-400 hover:text-white"
                  >
                    <FileText className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => onDelete(item.id)}
                    className="h-8 w-8 text-zinc-400 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-zinc-500">
          {emptyText}
        </div>
      )}
    </CardContent>
  </Card>
);


// ============================================================
// MAIN COMPONENT
// ============================================================

export const TechnicalDocumentation = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const systemId = id || searchParams.get('systemId');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [system, setSystem] = useState(null);
  const [activeSection, setActiveSection] = useState('models');
  const [docStatus, setDocStatus] = useState(null);
  
  // Dialog states
  const [modelDialog, setModelDialog] = useState({ open: false, data: null });
  const [datasetDialog, setDatasetDialog] = useState({ open: false, data: null });
  const [metricDialog, setMetricDialog] = useState({ open: false, data: null });
  const [testDialog, setTestDialog] = useState({ open: false, data: null });
  
  // Form data for text fields
  const [formData, setFormData] = useState({});

  const fetchData = async () => {
    try {
      const [sysRes, statusRes] = await Promise.all([
        aiSystemAPI.get(systemId),
        aiSystemAPI.getDocumentationStatus(systemId).catch(() => ({ data: null })),
      ]);
      
      setSystem(sysRes.data);
      setDocStatus(statusRes.data);
      setFormData(sysRes.data);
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

  const handleSave = async () => {
    setSaving(true);
    try {
      await aiSystemAPI.updateDocumentation(systemId, formData);
      toast.success('Documentación guardada');
      fetchData();
    } catch (error) {
      toast.error('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  // ============ ENTITY HANDLERS ============
  const handleAddModel = async (data) => {
    try {
      await aiSystemAPI.addModel(systemId, data);
      toast.success('Modelo añadido');
      fetchData();
    } catch (error) {
      toast.error('Error al añadir modelo');
    }
  };

  const handleUpdateModel = async (data) => {
    try {
      await aiSystemAPI.updateModel(systemId, data.id, data);
      toast.success('Modelo actualizado');
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar modelo');
    }
  };

  const handleDeleteModel = async (modelId) => {
    try {
      await aiSystemAPI.deleteModel(systemId, modelId);
      toast.success('Modelo eliminado');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar modelo');
    }
  };

  const handleAddDataset = async (data) => {
    try {
      await aiSystemAPI.addDataset(systemId, data);
      toast.success('Dataset añadido');
      fetchData();
    } catch (error) {
      toast.error('Error al añadir dataset');
    }
  };

  const handleUpdateDataset = async (data) => {
    try {
      await aiSystemAPI.updateDataset(systemId, data.id, data);
      toast.success('Dataset actualizado');
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar dataset');
    }
  };

  const handleDeleteDataset = async (datasetId) => {
    try {
      await aiSystemAPI.deleteDataset(systemId, datasetId);
      toast.success('Dataset eliminado');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar dataset');
    }
  };

  const handleAddMetric = async (data) => {
    try {
      await aiSystemAPI.addMetric(systemId, data);
      toast.success('Métrica añadida');
      fetchData();
    } catch (error) {
      toast.error('Error al añadir métrica');
    }
  };

  const handleUpdateMetric = async (data) => {
    try {
      await aiSystemAPI.updateMetric(systemId, data.id, data);
      toast.success('Métrica actualizada');
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar métrica');
    }
  };

  const handleDeleteMetric = async (metricId) => {
    try {
      await aiSystemAPI.deleteMetric(systemId, metricId);
      toast.success('Métrica eliminada');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar métrica');
    }
  };

  const handleAddTest = async (data) => {
    try {
      await aiSystemAPI.addTest(systemId, data);
      toast.success('Ensayo añadido');
      fetchData();
    } catch (error) {
      toast.error('Error al añadir ensayo');
    }
  };

  const handleUpdateTest = async (data) => {
    try {
      await aiSystemAPI.updateTest(systemId, data.id, data);
      toast.success('Ensayo actualizado');
      fetchData();
    } catch (error) {
      toast.error('Error al actualizar ensayo');
    }
  };

  const handleDeleteTest = async (testId) => {
    try {
      await aiSystemAPI.deleteTest(systemId, testId);
      toast.success('Ensayo eliminado');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar ensayo');
    }
  };

  // ============ RENDER HELPERS ============
  const getDatasetById = (id) => system?.datasets?.find(d => d.id === id);
  const getMetricById = (id) => system?.metrics?.find(m => m.id === id);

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
      {system?.risk_level && system.risk_level !== 'minimal' && (
        <Card className={`border-l-4 ${
          system.risk_level === 'high' ? 'border-l-orange-500 bg-orange-500/10' : 'border-l-amber-500 bg-amber-500/10'
        } bg-zinc-900/50 border-zinc-800`}>
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className={`w-5 h-5 ${
                system.risk_level === 'high' ? 'text-orange-500' : 'text-amber-500'
              }`} />
              <div>
                <p className="text-sm text-white font-medium">
                  Sistema de {system.risk_level === 'high' ? 'Alto Riesgo' : 'Riesgo Limitado'}
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Requiere documentación técnica según el Anexo IV del AI Act
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content */}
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
                      isActive ? 'bg-blue-500/20 text-blue-500' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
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

        {/* Main Content */}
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

          {/* ============ MODELS SECTION ============ */}
          {activeSection === 'models' && (
            <EntityCard
              title="Modelos de IA"
              icon={Cpu}
              items={system?.ai_models || []}
              onAdd={() => setModelDialog({ open: true, data: null })}
              onEdit={(item) => setModelDialog({ open: true, data: item })}
              onDelete={handleDeleteModel}
              emptyText="No hay modelos registrados. Añade el primer modelo de IA."
              renderItem={(model) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{model.name}</span>
                    {model.version && <Badge className="bg-zinc-700 text-zinc-300">{model.version}</Badge>}
                  </div>
                  {model.provider && <p className="text-sm text-zinc-500 mt-1">Proveedor: {model.provider}</p>}
                  {model.architecture && <p className="text-xs text-zinc-600">Arquitectura: {model.architecture}</p>}
                  {model.dataset_ids?.length > 0 && (
                    <div className="flex items-center gap-1 mt-2">
                      <Link2 className="w-3 h-3 text-blue-500" />
                      <span className="text-xs text-blue-400">{model.dataset_ids.length} datasets vinculados</span>
                    </div>
                  )}
                </div>
              )}
            />
          )}

          {/* ============ DATASETS SECTION ============ */}
          {activeSection === 'datasets' && (
            <EntityCard
              title="Datasets"
              icon={Database}
              items={system?.datasets || []}
              onAdd={() => setDatasetDialog({ open: true, data: null })}
              onEdit={(item) => setDatasetDialog({ open: true, data: item })}
              onDelete={handleDeleteDataset}
              emptyText="No hay datasets registrados. Añade conjuntos de datos de entrenamiento, validación o prueba."
              renderItem={(dataset) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{dataset.name}</span>
                    <Badge className={
                      dataset.purpose === 'training' ? 'bg-green-500/20 text-green-400' :
                      dataset.purpose === 'validation' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-purple-500/20 text-purple-400'
                    }>
                      {dataset.purpose === 'training' ? 'Entrenamiento' :
                       dataset.purpose === 'validation' ? 'Validación' : 'Prueba'}
                    </Badge>
                  </div>
                  {dataset.size && <p className="text-sm text-zinc-500 mt-1">Tamaño: {dataset.size}</p>}
                  {dataset.modalities?.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {dataset.modalities.map((mod) => (
                        <Badge key={mod} className="bg-zinc-800 text-zinc-400 text-xs">{mod}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}
            />
          )}

          {/* ============ METRICS SECTION ============ */}
          {activeSection === 'metrics' && (
            <EntityCard
              title="Métricas"
              icon={BarChart3}
              items={system?.metrics || []}
              onAdd={() => setMetricDialog({ open: true, data: null })}
              onEdit={(item) => setMetricDialog({ open: true, data: item })}
              onDelete={handleDeleteMetric}
              emptyText="No hay métricas definidas. Añade métricas de medición y sus umbrales de aceptación."
              renderItem={(metric) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{metric.name}</span>
                    {metric.acceptance_threshold && (
                      <Badge className="bg-emerald-500/20 text-emerald-400">Umbral: {metric.acceptance_threshold}</Badge>
                    )}
                  </div>
                  {metric.purpose && <p className="text-sm text-zinc-500 mt-1">{metric.purpose}</p>}
                  {metric.frequency && <p className="text-xs text-zinc-600">Frecuencia: {metric.frequency}</p>}
                </div>
              )}
            />
          )}

          {/* ============ TESTS SECTION ============ */}
          {activeSection === 'tests' && (
            <EntityCard
              title="Ensayos y Pruebas"
              icon={TestTube}
              items={system?.tests || []}
              onAdd={() => setTestDialog({ open: true, data: null })}
              onEdit={(item) => setTestDialog({ open: true, data: item })}
              onDelete={handleDeleteTest}
              emptyText="No hay ensayos registrados. Añade pruebas de validación vinculadas a datasets y métricas."
              renderItem={(test) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{test.name}</span>
                    {test.phase && <Badge className="bg-zinc-700 text-zinc-300">{test.phase}</Badge>}
                  </div>
                  {test.system_version && <p className="text-sm text-zinc-500 mt-1">Versión: {test.system_version}</p>}
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    {test.dataset_ids?.length > 0 && (
                      <span className="flex items-center gap-1 text-blue-400">
                        <Database className="w-3 h-3" />
                        {test.dataset_ids.length} datasets
                      </span>
                    )}
                    {test.metric_ids?.length > 0 && (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <BarChart3 className="w-3 h-3" />
                        {test.metric_ids.length} métricas
                      </span>
                    )}
                  </div>
                  {test.result && <p className="text-xs text-zinc-600 mt-2">Resultado: {test.result}</p>}
                </div>
              )}
            />
          )}

          {/* ============ OTHER SECTIONS - PLACEHOLDER ============ */}
          {!['models', 'datasets', 'metrics', 'tests'].includes(activeSection) && (
            <Card className="bg-zinc-900/50 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg text-white font-[Manrope]">
                  {SECTIONS.find(s => s.id === activeSection)?.name}
                </CardTitle>
                <CardDescription className="text-zinc-400">
                  {SECTIONS.find(s => s.id === activeSection)?.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-center py-8 text-zinc-500">
                  Esta sección está en desarrollo. Pronto podrás gestionar estos elementos de forma modular.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* ============ DIALOGS ============ */}
      <ModelFormDialog
        open={modelDialog.open}
        onClose={() => setModelDialog({ open: false, data: null })}
        onSave={modelDialog.data ? handleUpdateModel : handleAddModel}
        model={modelDialog.data}
        datasets={system?.datasets || []}
      />

      <DatasetFormDialog
        open={datasetDialog.open}
        onClose={() => setDatasetDialog({ open: false, data: null })}
        onSave={datasetDialog.data ? handleUpdateDataset : handleAddDataset}
        dataset={datasetDialog.data}
      />

      <MetricFormDialog
        open={metricDialog.open}
        onClose={() => setMetricDialog({ open: false, data: null })}
        onSave={metricDialog.data ? handleUpdateMetric : handleAddMetric}
        metric={metricDialog.data}
      />

      <TestFormDialog
        open={testDialog.open}
        onClose={() => setTestDialog({ open: false, data: null })}
        onSave={testDialog.data ? handleUpdateTest : handleAddTest}
        test={testDialog.data}
        datasets={system?.datasets || []}
        metrics={system?.metrics || []}
      />
    </div>
  );
};

export default TechnicalDocumentation;
