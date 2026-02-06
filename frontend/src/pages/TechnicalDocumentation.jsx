import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { aiSystemAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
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
  ArrowLeft, Save, Loader2, FileText, Building2, Cpu, Shield, Activity,
  Plus, Trash2, Link2, Database, GitBranch, TestTube, FileCheck, Eye,
  Scale, AlertTriangle, Server, HardDrive, Globe, BarChart3, Layers,
  Download, Network,
} from 'lucide-react';
import { toast } from 'sonner';
import RelationshipGraph from '../components/RelationshipGraph';

// ============================================================
// SECTION CONFIGURATION
// ============================================================
const SECTIONS = [
  { id: 'graph', name: 'Relaciones', icon: Network, description: 'Visualización de relaciones entre entidades' },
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

const TEST_PHASES = [
  { value: 'conception', label: 'Concepción' },
  { value: 'design', label: 'Diseño' },
  { value: 'development', label: 'Desarrollo' },
  { value: 'verification', label: 'Verificación' },
  { value: 'deployment', label: 'Despliegue' },
  { value: 'production', label: 'Producción' },
];

const OVERSIGHT_LEVELS = [
  { value: 'human_in_loop', label: 'Human-in-the-loop', desc: 'Humano aprueba cada decisión' },
  { value: 'human_on_loop', label: 'Human-on-the-loop', desc: 'Humano supervisa sin aprobar cada decisión' },
  { value: 'human_out_loop', label: 'Human-out-of-the-loop', desc: 'Sin supervisión humana directa' },
];

// ============================================================
// ENTITY CARD COMPONENT
// ============================================================
const EntityCard = ({ title, icon: Icon, items, onAdd, onEdit, onDelete, emptyText, renderItem, color = 'blue' }) => (
  <Card className="bg-zinc-900/50 border-zinc-800">
    <CardHeader className="pb-3">
      <div className="flex items-center justify-between">
        <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
          <Icon className={`w-5 h-5 text-${color}-500`} />
          {title}
        </CardTitle>
        <Button size="sm" onClick={onAdd} className={`bg-${color}-500 hover:bg-${color}-600`}>
          <Plus className="w-4 h-4 mr-1" /> Añadir
        </Button>
      </div>
    </CardHeader>
    <CardContent>
      {items && items.length > 0 ? (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={item.id || index} className="p-3 rounded-lg bg-zinc-800/50 border border-zinc-700 hover:border-zinc-600 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">{renderItem(item)}</div>
                <div className="flex items-center gap-1">
                  <Button size="icon" variant="ghost" onClick={() => onEdit(item)} className="h-8 w-8 text-zinc-400 hover:text-white">
                    <FileText className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => onDelete(item.id)} className="h-8 w-8 text-zinc-400 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-zinc-500">{emptyText}</div>
      )}
    </CardContent>
  </Card>
);

// ============================================================
// FORM FIELD SECTION COMPONENT
// ============================================================
const FormSection = ({ title, icon: Icon, children, color = 'blue' }) => (
  <Card className="bg-zinc-900/50 border-zinc-800">
    <CardHeader>
      <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
        <Icon className={`w-5 h-5 text-${color}-500`} />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">{children}</CardContent>
  </Card>
);

// ============================================================
// DIALOG COMPONENTS
// ============================================================
const ModelFormDialog = ({ open, onClose, onSave, model, datasets }) => {
  const [formData, setFormData] = useState(model || { name: '', provider: '', version: '', architecture: '', dataset_ids: [] });
  useEffect(() => { setFormData(model || { name: '', provider: '', version: '', architecture: '', dataset_ids: [] }); }, [model]);
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">{model ? 'Editar Modelo' : 'Añadir Modelo de IA'}</DialogTitle>
          <DialogDescription className="text-zinc-400">Define los detalles del modelo y vincula datasets</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Nombre del modelo *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="form-input" placeholder="Ej: GPT-4, Llama 3.1" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Proveedor</Label>
              <Input value={formData.provider || ''} onChange={(e) => setFormData({ ...formData, provider: e.target.value })} className="form-input" placeholder="Ej: OpenAI, Meta" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Versión</Label>
              <Input value={formData.version || ''} onChange={(e) => setFormData({ ...formData, version: e.target.value })} className="form-input" placeholder="Ej: 4-turbo" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Arquitectura</Label>
              <Input value={formData.architecture || ''} onChange={(e) => setFormData({ ...formData, architecture: e.target.value })} className="form-input" placeholder="Ej: Transformer" />
            </div>
          </div>
          {datasets?.length > 0 && (
            <div className="space-y-2">
              <Label className="text-zinc-300">Datasets vinculados</Label>
              <div className="space-y-2 p-3 bg-zinc-800/50 rounded-lg max-h-40 overflow-y-auto">
                {datasets.map((ds) => (
                  <div key={ds.id} className="flex items-center gap-3">
                    <Checkbox checked={formData.dataset_ids?.includes(ds.id)} onCheckedChange={(checked) => {
                      const newIds = checked ? [...(formData.dataset_ids || []), ds.id] : formData.dataset_ids?.filter(id => id !== ds.id) || [];
                      setFormData({ ...formData, dataset_ids: newIds });
                    }} />
                    <span className="text-sm text-white">{ds.name}</span>
                    <Badge className="text-xs">{ds.purpose}</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { if (!formData.name) { toast.error('Nombre obligatorio'); return; } onSave(formData); onClose(); }} className="bg-blue-500 hover:bg-blue-600">
            {model ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const DatasetFormDialog = ({ open, onClose, onSave, dataset }) => {
  const [formData, setFormData] = useState(dataset || { name: '', purpose: 'training', modalities: [], size: '' });
  useEffect(() => { setFormData(dataset || { name: '', purpose: 'training', modalities: [], size: '' }); }, [dataset]);
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-white">{dataset ? 'Editar Dataset' : 'Añadir Dataset'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Nombre *</Label>
              <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="form-input" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Propósito *</Label>
              <Select value={formData.purpose} onValueChange={(v) => setFormData({ ...formData, purpose: v })}>
                <SelectTrigger className="form-input"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {DATASET_PURPOSES.map((p) => (<SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Tamaño</Label>
              <Input value={formData.size || ''} onChange={(e) => setFormData({ ...formData, size: e.target.value })} className="form-input" placeholder="Ej: 10GB" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Idiomas</Label>
              <Input value={formData.language_characteristics || ''} onChange={(e) => setFormData({ ...formData, language_characteristics: e.target.value })} className="form-input" placeholder="Ej: Español, Inglés" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">Modalidades</Label>
            <div className="flex flex-wrap gap-2">
              {['Texto', 'Imagen', 'Audio', 'Video', 'Datos estructurados'].map((mod) => (
                <Badge key={mod} className={`cursor-pointer ${formData.modalities?.includes(mod) ? 'bg-blue-500 text-white' : 'bg-zinc-800 text-zinc-400'}`}
                  onClick={() => { const newMods = formData.modalities?.includes(mod) ? formData.modalities.filter(m => m !== mod) : [...(formData.modalities || []), mod]; setFormData({ ...formData, modalities: newMods }); }}>
                  {mod}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { if (!formData.name) { toast.error('Nombre obligatorio'); return; } onSave(formData); onClose(); }} className="bg-blue-500 hover:bg-blue-600">
            {dataset ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const MetricFormDialog = ({ open, onClose, onSave, metric }) => {
  const [formData, setFormData] = useState(metric || { name: '', purpose: '', acceptance_threshold: '' });
  useEffect(() => { setFormData(metric || { name: '', purpose: '', acceptance_threshold: '' }); }, [metric]);
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">{metric ? 'Editar Métrica' : 'Añadir Métrica'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-zinc-300">Nombre *</Label>
            <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="form-input" placeholder="Ej: Accuracy, F1-Score" />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">Propósito</Label>
            <Textarea value={formData.purpose || ''} onChange={(e) => setFormData({ ...formData, purpose: e.target.value })} className="form-input" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Umbral de aceptación</Label>
              <Input value={formData.acceptance_threshold || ''} onChange={(e) => setFormData({ ...formData, acceptance_threshold: e.target.value })} className="form-input" placeholder="Ej: >= 0.95" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Frecuencia</Label>
              <Input value={formData.frequency || ''} onChange={(e) => setFormData({ ...formData, frequency: e.target.value })} className="form-input" placeholder="Ej: Diaria" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { if (!formData.name) { toast.error('Nombre obligatorio'); return; } onSave(formData); onClose(); }} className="bg-blue-500 hover:bg-blue-600">
            {metric ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const TestFormDialog = ({ open, onClose, onSave, test, datasets, metrics }) => {
  const [formData, setFormData] = useState(test || { name: '', dataset_ids: [], metric_ids: [] });
  useEffect(() => { setFormData(test || { name: '', dataset_ids: [], metric_ids: [] }); }, [test]);
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">{test ? 'Editar Ensayo' : 'Añadir Ensayo'}</DialogTitle>
          <DialogDescription className="text-zinc-400">Vincula datasets y métricas al ensayo</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-zinc-300">Nombre *</Label>
            <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="form-input" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Versión del sistema</Label>
              <Input value={formData.system_version || ''} onChange={(e) => setFormData({ ...formData, system_version: e.target.value })} className="form-input" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Fase</Label>
              <Select value={formData.phase || ''} onValueChange={(v) => setFormData({ ...formData, phase: v })}>
                <SelectTrigger className="form-input"><SelectValue placeholder="Selecciona fase" /></SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {TEST_PHASES.map((p) => (<SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">Descripción funcional</Label>
            <Textarea value={formData.functional_description || ''} onChange={(e) => setFormData({ ...formData, functional_description: e.target.value })} className="form-input" rows={2} />
          </div>
          {datasets?.length > 0 && (
            <div className="space-y-2">
              <Label className="text-zinc-300 flex items-center gap-2"><Database className="w-4 h-4" />Datasets utilizados</Label>
              <div className="space-y-2 p-3 bg-zinc-800/50 rounded-lg max-h-32 overflow-y-auto">
                {datasets.map((ds) => (
                  <div key={ds.id} className="flex items-center gap-3">
                    <Checkbox checked={formData.dataset_ids?.includes(ds.id)} onCheckedChange={(checked) => {
                      const newIds = checked ? [...(formData.dataset_ids || []), ds.id] : formData.dataset_ids?.filter(id => id !== ds.id) || [];
                      setFormData({ ...formData, dataset_ids: newIds });
                    }} />
                    <span className="text-sm text-white">{ds.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {metrics?.length > 0 && (
            <div className="space-y-2">
              <Label className="text-zinc-300 flex items-center gap-2"><BarChart3 className="w-4 h-4" />Métricas medidas</Label>
              <div className="space-y-2 p-3 bg-zinc-800/50 rounded-lg max-h-32 overflow-y-auto">
                {metrics.map((m) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <Checkbox checked={formData.metric_ids?.includes(m.id)} onCheckedChange={(checked) => {
                      const newIds = checked ? [...(formData.metric_ids || []), m.id] : formData.metric_ids?.filter(id => id !== m.id) || [];
                      setFormData({ ...formData, metric_ids: newIds });
                    }} />
                    <span className="text-sm text-white">{m.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label className="text-zinc-300">Resultado</Label>
            <Textarea value={formData.result || ''} onChange={(e) => setFormData({ ...formData, result: e.target.value })} className="form-input" rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { if (!formData.name) { toast.error('Nombre obligatorio'); return; } onSave(formData); onClose(); }} className="bg-blue-500 hover:bg-blue-600">
            {test ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ComponentFormDialog = ({ open, onClose, onSave, component, type }) => {
  const [formData, setFormData] = useState(component || { name: '', type: type, description: '', version: '' });
  useEffect(() => { setFormData(component || { name: '', type: type, description: '', version: '' }); }, [component, type]);
  
  const titles = { software: 'Componente Software', hardware: 'Componente Hardware', external: 'Sistema Externo' };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">{component ? 'Editar' : 'Añadir'} {titles[type]}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-zinc-300">Nombre *</Label>
            <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="form-input" />
          </div>
          {type !== 'external' && (
            <div className="space-y-2">
              <Label className="text-zinc-300">Versión</Label>
              <Input value={formData.version || ''} onChange={(e) => setFormData({ ...formData, version: e.target.value })} className="form-input" />
            </div>
          )}
          <div className="space-y-2">
            <Label className="text-zinc-300">Descripción</Label>
            <Textarea value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="form-input" rows={3} />
          </div>
          {type === 'external' && (
            <div className="space-y-2">
              <Label className="text-zinc-300">Mecanismo de integración</Label>
              <Select value={formData.interaction_mechanism || ''} onValueChange={(v) => setFormData({ ...formData, interaction_mechanism: v })}>
                <SelectTrigger className="form-input"><SelectValue placeholder="Selecciona" /></SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="api">API</SelectItem>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="direct">Directo</SelectItem>
                  <SelectItem value="file">Archivo</SelectItem>
                  <SelectItem value="network">Red</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { if (!formData.name) { toast.error('Nombre obligatorio'); return; } onSave(formData); onClose(); }} className="bg-blue-500 hover:bg-blue-600">
            {component ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const VulnerabilityFormDialog = ({ open, onClose, onSave, vulnerability }) => {
  const [formData, setFormData] = useState(vulnerability || { type: '', description: '', severity: '', control_applied: '' });
  useEffect(() => { setFormData(vulnerability || { type: '', description: '', severity: '', control_applied: '' }); }, [vulnerability]);
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">{vulnerability ? 'Editar Vulnerabilidad' : 'Añadir Vulnerabilidad'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-zinc-300">Tipo *</Label>
              <Input value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="form-input" placeholder="Ej: SQL Injection" />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-300">Severidad</Label>
              <Select value={formData.severity || ''} onValueChange={(v) => setFormData({ ...formData, severity: v })}>
                <SelectTrigger className="form-input"><SelectValue placeholder="Selecciona" /></SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="high">Alta</SelectItem>
                  <SelectItem value="medium">Media</SelectItem>
                  <SelectItem value="low">Baja</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">Descripción</Label>
            <Textarea value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="form-input" rows={2} />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">Control aplicado</Label>
            <Textarea value={formData.control_applied || ''} onChange={(e) => setFormData({ ...formData, control_applied: e.target.value })} className="form-input" rows={2} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { if (!formData.type) { toast.error('Tipo obligatorio'); return; } onSave(formData); onClose(); }} className="bg-blue-500 hover:bg-blue-600">
            {vulnerability ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const StandardFormDialog = ({ open, onClose, onSave, standard }) => {
  const [formData, setFormData] = useState(standard || { name: '', purpose: '', certification_obtained: false });
  useEffect(() => { setFormData(standard || { name: '', purpose: '', certification_obtained: false }); }, [standard]);
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-zinc-800 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">{standard ? 'Editar Norma' : 'Añadir Norma Armonizada'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-zinc-300">Nombre de la norma *</Label>
            <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="form-input" placeholder="Ej: ISO/IEC 42001" />
          </div>
          <div className="space-y-2">
            <Label className="text-zinc-300">Propósito de aplicación</Label>
            <Textarea value={formData.purpose || ''} onChange={(e) => setFormData({ ...formData, purpose: e.target.value })} className="form-input" rows={2} />
          </div>
          <div className="flex items-center gap-3">
            <Checkbox checked={formData.certification_obtained} onCheckedChange={(v) => setFormData({ ...formData, certification_obtained: v })} />
            <Label className="text-zinc-300">Certificación obtenida</Label>
          </div>
          {formData.certification_obtained && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-zinc-300">Fecha certificación</Label>
                <Input type="date" value={formData.certification_date || ''} onChange={(e) => setFormData({ ...formData, certification_date: e.target.value })} className="form-input" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Fecha caducidad</Label>
                <Input type="date" value={formData.expiry_date || ''} onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })} className="form-input" />
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => { if (!formData.name) { toast.error('Nombre obligatorio'); return; } onSave(formData); onClose(); }} className="bg-blue-500 hover:bg-blue-600">
            {standard ? 'Actualizar' : 'Añadir'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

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
  const [activeSection, setActiveSection] = useState('graph');
  const [docStatus, setDocStatus] = useState(null);
  const [formData, setFormData] = useState({});
  
  // Dialog states
  const [modelDialog, setModelDialog] = useState({ open: false, data: null });
  const [datasetDialog, setDatasetDialog] = useState({ open: false, data: null });
  const [metricDialog, setMetricDialog] = useState({ open: false, data: null });
  const [testDialog, setTestDialog] = useState({ open: false, data: null });
  const [componentDialog, setComponentDialog] = useState({ open: false, data: null, type: 'software' });
  const [vulnerabilityDialog, setVulnerabilityDialog] = useState({ open: false, data: null });
  const [standardDialog, setStandardDialog] = useState({ open: false, data: null });

  const fetchData = useCallback(async () => {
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
  }, [systemId, navigate]);

  useEffect(() => {
    if (systemId) fetchData();
    else setLoading(false);
  }, [systemId, fetchData]);

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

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

  const handleDownloadPdf = async () => {
    try {
      toast.info('Generando PDF...');
      const response = await aiSystemAPI.downloadPdf(systemId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `DocumentacionTecnica_${system?.system_name?.replace(/\s+/g, '_') || 'Sistema'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('PDF descargado');
    } catch (error) {
      toast.error('Error al generar PDF');
    }
  };

  // Entity handlers
  const handleAddModel = async (data) => { try { await aiSystemAPI.addModel(systemId, data); toast.success('Modelo añadido'); fetchData(); } catch { toast.error('Error'); } };
  const handleUpdateModel = async (data) => { try { await aiSystemAPI.updateModel(systemId, data.id, data); toast.success('Modelo actualizado'); fetchData(); } catch { toast.error('Error'); } };
  const handleDeleteModel = async (modelId) => { try { await aiSystemAPI.deleteModel(systemId, modelId); toast.success('Modelo eliminado'); fetchData(); } catch { toast.error('Error'); } };
  
  const handleAddDataset = async (data) => { try { await aiSystemAPI.addDataset(systemId, data); toast.success('Dataset añadido'); fetchData(); } catch { toast.error('Error'); } };
  const handleUpdateDataset = async (data) => { try { await aiSystemAPI.updateDataset(systemId, data.id, data); toast.success('Dataset actualizado'); fetchData(); } catch { toast.error('Error'); } };
  const handleDeleteDataset = async (id) => { try { await aiSystemAPI.deleteDataset(systemId, id); toast.success('Dataset eliminado'); fetchData(); } catch { toast.error('Error'); } };
  
  const handleAddMetric = async (data) => { try { await aiSystemAPI.addMetric(systemId, data); toast.success('Métrica añadida'); fetchData(); } catch { toast.error('Error'); } };
  const handleUpdateMetric = async (data) => { try { await aiSystemAPI.updateMetric(systemId, data.id, data); toast.success('Métrica actualizada'); fetchData(); } catch { toast.error('Error'); } };
  const handleDeleteMetric = async (id) => { try { await aiSystemAPI.deleteMetric(systemId, id); toast.success('Métrica eliminada'); fetchData(); } catch { toast.error('Error'); } };
  
  const handleAddTest = async (data) => { try { await aiSystemAPI.addTest(systemId, data); toast.success('Ensayo añadido'); fetchData(); } catch { toast.error('Error'); } };
  const handleUpdateTest = async (data) => { try { await aiSystemAPI.updateTest(systemId, data.id, data); toast.success('Ensayo actualizado'); fetchData(); } catch { toast.error('Error'); } };
  const handleDeleteTest = async (id) => { try { await aiSystemAPI.deleteTest(systemId, id); toast.success('Ensayo eliminado'); fetchData(); } catch { toast.error('Error'); } };
  
  const handleAddComponent = async (data, type) => {
    try {
      if (type === 'software') await aiSystemAPI.addSoftwareComponent(systemId, data);
      else if (type === 'hardware') await aiSystemAPI.addHardwareComponent(systemId, data);
      else await aiSystemAPI.addExternalSystem(systemId, data);
      toast.success('Componente añadido');
      fetchData();
    } catch { toast.error('Error'); }
  };
  
  const handleAddVulnerability = async (data) => { try { await aiSystemAPI.addVulnerability(systemId, data); toast.success('Vulnerabilidad añadida'); fetchData(); } catch { toast.error('Error'); } };
  const handleAddStandard = async (data) => { try { await aiSystemAPI.addStandard(systemId, data); toast.success('Norma añadida'); fetchData(); } catch { toast.error('Error'); } };

  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
  
  if (!systemId) return (
    <Card className="bg-zinc-900/50 border-zinc-800">
      <CardContent className="py-16 text-center">
        <FileText className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-white mb-2">Selecciona un Sistema de IA</h3>
        <Button onClick={() => navigate('/inventory')} className="bg-blue-500 hover:bg-blue-600">Ir al Inventario</Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 animate-fade-in" data-testid="tech-doc-page">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(`/inventory/${systemId}`)} className="text-zinc-400 hover:text-white">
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
          <Button onClick={handleDownloadPdf} variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white">
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-blue-500 hover:bg-blue-600">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Guardar
          </Button>
        </div>
      </div>

      {/* Risk Level Banner */}
      {system?.risk_level && system.risk_level !== 'minimal' && (
        <Card className={`border-l-4 ${system.risk_level === 'high' ? 'border-l-orange-500 bg-orange-500/10' : 'border-l-amber-500 bg-amber-500/10'} bg-zinc-900/50 border-zinc-800`}>
          <CardContent className="py-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className={`w-5 h-5 ${system.risk_level === 'high' ? 'text-orange-500' : 'text-amber-500'}`} />
              <p className="text-sm text-white font-medium">Sistema de {system.risk_level === 'high' ? 'Alto Riesgo' : 'Riesgo Limitado'} - Requiere documentación completa según Anexo IV</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      <div className="flex gap-6">
        {/* Sidebar */}
        <Card className="hidden lg:block w-56 shrink-0 bg-zinc-900/50 border-zinc-800 h-fit sticky top-6">
          <CardContent className="p-2">
            <nav className="space-y-1">
              {SECTIONS.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button key={section.id} onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${isActive ? 'bg-blue-500/20 text-blue-500' : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'}`}>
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
              <SelectTrigger className="form-input"><SelectValue /></SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                {SECTIONS.map((section) => (<SelectItem key={section.id} value={section.id}>{section.name}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>

          {/* GRAPH SECTION */}
          {activeSection === 'graph' && <RelationshipGraph system={system} />}

          {/* PROVIDER SECTION */}
          {activeSection === 'provider' && (
            <FormSection title="Información del Proveedor" icon={Building2}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Razón social</Label>
                  <Input value={formData.provider_legal_name || ''} onChange={(e) => handleChange('provider_legal_name', e.target.value)} className="form-input" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Nombre comercial</Label>
                  <Input value={formData.provider_commercial_name || ''} onChange={(e) => handleChange('provider_commercial_name', e.target.value)} className="form-input" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Domicilio social</Label>
                <Textarea value={formData.provider_address || ''} onChange={(e) => handleChange('provider_address', e.target.value)} className="form-input" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Datos de contacto</Label>
                <Input value={formData.provider_contact || ''} onChange={(e) => handleChange('provider_contact', e.target.value)} className="form-input" />
              </div>
              <div className="pt-4 border-t border-zinc-800">
                <h4 className="text-sm font-medium text-zinc-300 mb-4">Representante autorizado (fuera del EEE)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Nombre del representante</Label>
                    <Input value={formData.authorized_representative_name || ''} onChange={(e) => handleChange('authorized_representative_name', e.target.value)} className="form-input" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Contacto del representante</Label>
                    <Input value={formData.authorized_representative_contact || ''} onChange={(e) => handleChange('authorized_representative_contact', e.target.value)} className="form-input" />
                  </div>
                </div>
              </div>
            </FormSection>
          )}

          {/* MODELS SECTION */}
          {activeSection === 'models' && (
            <EntityCard title="Modelos de IA" icon={Cpu} color="purple"
              items={system?.ai_models || []}
              onAdd={() => setModelDialog({ open: true, data: null })}
              onEdit={(item) => setModelDialog({ open: true, data: item })}
              onDelete={handleDeleteModel}
              emptyText="No hay modelos. Añade el primer modelo de IA."
              renderItem={(model) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{model.name}</span>
                    {model.version && <Badge className="bg-zinc-700 text-zinc-300">{model.version}</Badge>}
                  </div>
                  {model.provider && <p className="text-sm text-zinc-500 mt-1">Proveedor: {model.provider}</p>}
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

          {/* DATASETS SECTION */}
          {activeSection === 'datasets' && (
            <EntityCard title="Datasets" icon={Database} color="blue"
              items={system?.datasets || []}
              onAdd={() => setDatasetDialog({ open: true, data: null })}
              onEdit={(item) => setDatasetDialog({ open: true, data: item })}
              onDelete={handleDeleteDataset}
              emptyText="No hay datasets. Añade conjuntos de datos de entrenamiento, validación o prueba."
              renderItem={(dataset) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{dataset.name}</span>
                    <Badge className={dataset.purpose === 'training' ? 'bg-green-500/20 text-green-400' : dataset.purpose === 'validation' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}>
                      {dataset.purpose === 'training' ? 'Entrenamiento' : dataset.purpose === 'validation' ? 'Validación' : 'Prueba'}
                    </Badge>
                  </div>
                  {dataset.size && <p className="text-sm text-zinc-500 mt-1">Tamaño: {dataset.size}</p>}
                  {dataset.modalities?.length > 0 && <div className="flex gap-1 mt-2">{dataset.modalities.map((mod) => (<Badge key={mod} className="bg-zinc-800 text-zinc-400 text-xs">{mod}</Badge>))}</div>}
                </div>
              )}
            />
          )}

          {/* METRICS SECTION */}
          {activeSection === 'metrics' && (
            <EntityCard title="Métricas" icon={BarChart3} color="emerald"
              items={system?.metrics || []}
              onAdd={() => setMetricDialog({ open: true, data: null })}
              onEdit={(item) => setMetricDialog({ open: true, data: item })}
              onDelete={handleDeleteMetric}
              emptyText="No hay métricas. Añade métricas de medición y sus umbrales."
              renderItem={(metric) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{metric.name}</span>
                    {metric.acceptance_threshold && <Badge className="bg-emerald-500/20 text-emerald-400">Umbral: {metric.acceptance_threshold}</Badge>}
                  </div>
                  {metric.purpose && <p className="text-sm text-zinc-500 mt-1">{metric.purpose}</p>}
                </div>
              )}
            />
          )}

          {/* TESTS SECTION */}
          {activeSection === 'tests' && (
            <EntityCard title="Ensayos y Pruebas" icon={TestTube} color="pink"
              items={system?.tests || []}
              onAdd={() => setTestDialog({ open: true, data: null })}
              onEdit={(item) => setTestDialog({ open: true, data: item })}
              onDelete={handleDeleteTest}
              emptyText="No hay ensayos. Añade pruebas de validación vinculadas a datasets y métricas."
              renderItem={(test) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{test.name}</span>
                    {test.phase && <Badge className="bg-zinc-700 text-zinc-300">{test.phase}</Badge>}
                  </div>
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    {test.dataset_ids?.length > 0 && <span className="flex items-center gap-1 text-blue-400"><Database className="w-3 h-3" />{test.dataset_ids.length} datasets</span>}
                    {test.metric_ids?.length > 0 && <span className="flex items-center gap-1 text-emerald-400"><BarChart3 className="w-3 h-3" />{test.metric_ids.length} métricas</span>}
                  </div>
                </div>
              )}
            />
          )}

          {/* COMPONENTS SECTION */}
          {activeSection === 'components' && (
            <div className="space-y-6">
              <EntityCard title="Componentes Software" icon={Server} color="indigo"
                items={system?.software_components || []}
                onAdd={() => setComponentDialog({ open: true, data: null, type: 'software' })}
                onEdit={(item) => setComponentDialog({ open: true, data: item, type: 'software' })}
                onDelete={() => {}}
                emptyText="No hay componentes software registrados."
                renderItem={(comp) => (<div><span className="font-medium text-white">{comp.name}</span>{comp.version && <Badge className="ml-2 bg-zinc-700 text-zinc-300">{comp.version}</Badge>}</div>)}
              />
              <EntityCard title="Componentes Hardware" icon={HardDrive} color="orange"
                items={system?.hardware_components || []}
                onAdd={() => setComponentDialog({ open: true, data: null, type: 'hardware' })}
                onEdit={(item) => setComponentDialog({ open: true, data: item, type: 'hardware' })}
                onDelete={() => {}}
                emptyText="No hay componentes hardware registrados."
                renderItem={(comp) => (<div><span className="font-medium text-white">{comp.name}</span>{comp.description && <p className="text-sm text-zinc-500 mt-1">{comp.description}</p>}</div>)}
              />
              <EntityCard title="Sistemas Externos" icon={Globe} color="cyan"
                items={system?.external_systems || []}
                onAdd={() => setComponentDialog({ open: true, data: null, type: 'external' })}
                onEdit={(item) => setComponentDialog({ open: true, data: item, type: 'external' })}
                onDelete={() => {}}
                emptyText="No hay sistemas externos registrados."
                renderItem={(comp) => (<div><span className="font-medium text-white">{comp.name}</span>{comp.interaction_mechanism && <Badge className="ml-2 bg-zinc-700">{comp.interaction_mechanism}</Badge>}</div>)}
              />
            </div>
          )}

          {/* OVERSIGHT SECTION */}
          {activeSection === 'oversight' && (
            <FormSection title="Supervisión Humana" icon={Eye} color="amber">
              <div className="space-y-2">
                <Label className="text-zinc-300">Nivel de supervisión humana</Label>
                <Select value={formData.human_oversight_level || ''} onValueChange={(v) => handleChange('human_oversight_level', v)}>
                  <SelectTrigger className="form-input"><SelectValue placeholder="Selecciona el nivel" /></SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {OVERSIGHT_LEVELS.map((level) => (<SelectItem key={level.value} value={level.value}>{level.label} - {level.desc}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Medidas técnicas de supervisión</Label>
                <Textarea value={formData.human_oversight_technical_measures || ''} onChange={(e) => handleChange('human_oversight_technical_measures', e.target.value)} className="form-input" rows={3} />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Medidas organizativas</Label>
                <Textarea value={formData.human_oversight_organizational_measures || ''} onChange={(e) => handleChange('human_oversight_organizational_measures', e.target.value)} className="form-input" rows={3} />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Configuración de archivos de registro (logs)</Label>
                <Textarea value={formData.logging_configuration || ''} onChange={(e) => handleChange('logging_configuration', e.target.value)} className="form-input" rows={3} />
              </div>
            </FormSection>
          )}

          {/* SECURITY SECTION */}
          {activeSection === 'security' && (
            <div className="space-y-6">
              <FormSection title="Plan de Ciberseguridad" icon={Shield} color="red">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Plan de ciberseguridad</Label>
                  <Textarea value={formData.cybersecurity_plan || ''} onChange={(e) => handleChange('cybersecurity_plan', e.target.value)} className="form-input" rows={4} />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Alcance del plan</Label>
                  <Textarea value={formData.cybersecurity_scope || ''} onChange={(e) => handleChange('cybersecurity_scope', e.target.value)} className="form-input" rows={3} />
                </div>
              </FormSection>
              <EntityCard title="Vulnerabilidades y Controles" icon={AlertTriangle} color="red"
                items={system?.vulnerabilities || []}
                onAdd={() => setVulnerabilityDialog({ open: true, data: null })}
                onEdit={(item) => setVulnerabilityDialog({ open: true, data: item })}
                onDelete={() => {}}
                emptyText="No hay vulnerabilidades registradas."
                renderItem={(vuln) => (
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{vuln.type}</span>
                      {vuln.severity && <Badge className={vuln.severity === 'high' ? 'bg-red-500/20 text-red-400' : vuln.severity === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400'}>{vuln.severity}</Badge>}
                    </div>
                    {vuln.control_applied && <p className="text-sm text-zinc-500 mt-1">Control: {vuln.control_applied}</p>}
                  </div>
                )}
              />
            </div>
          )}

          {/* PERFORMANCE SECTION */}
          {activeSection === 'performance' && (
            <FormSection title="Rendimiento del Sistema" icon={Activity} color="emerald">
              <div className="space-y-2">
                <Label className="text-zinc-300">Nivel de precisión</Label>
                <Textarea value={formData.accuracy_level || ''} onChange={(e) => handleChange('accuracy_level', e.target.value)} className="form-input" rows={3} placeholder="Describe el nivel de precisión y las métricas utilizadas..." />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Nivel de solidez (robustez)</Label>
                <Textarea value={formData.robustness_level || ''} onChange={(e) => handleChange('robustness_level', e.target.value)} className="form-input" rows={3} placeholder="Describe la robustez ante errores y manipulaciones..." />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Limitaciones conocidas</Label>
                <Textarea value={formData.performance_limitations || ''} onChange={(e) => handleChange('performance_limitations', e.target.value)} className="form-input" rows={3} />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Usos indebidos previsibles</Label>
                <Textarea value={formData.foreseeable_misuse || ''} onChange={(e) => handleChange('foreseeable_misuse', e.target.value)} className="form-input" rows={3} />
              </div>
            </FormSection>
          )}

          {/* BIAS SECTION */}
          {activeSection === 'bias' && (
            <FormSection title="Sesgos y Discriminación" icon={Scale} color="yellow">
              <div className="space-y-2">
                <Label className="text-zinc-300">Medidas de detección de sesgos</Label>
                <Textarea value={formData.bias_detection_measures || ''} onChange={(e) => handleChange('bias_detection_measures', e.target.value)} className="form-input" rows={3} />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Medidas de mitigación</Label>
                <Textarea value={formData.bias_mitigation_measures || ''} onChange={(e) => handleChange('bias_mitigation_measures', e.target.value)} className="form-input" rows={3} />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Efectos discriminatorios potenciales</Label>
                <Textarea value={formData.discriminatory_effects || ''} onChange={(e) => handleChange('discriminatory_effects', e.target.value)} className="form-input" rows={3} />
              </div>
            </FormSection>
          )}

          {/* STANDARDS SECTION */}
          {activeSection === 'standards' && (
            <EntityCard title="Normas Armonizadas" icon={FileCheck} color="teal"
              items={system?.harmonized_standards || []}
              onAdd={() => setStandardDialog({ open: true, data: null })}
              onEdit={(item) => setStandardDialog({ open: true, data: item })}
              onDelete={() => {}}
              emptyText="No hay normas registradas. Añade las normas armonizadas aplicadas."
              renderItem={(standard) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{standard.name}</span>
                    {standard.certification_obtained && <Badge className="bg-emerald-500/20 text-emerald-400">Certificado</Badge>}
                  </div>
                  {standard.purpose && <p className="text-sm text-zinc-500 mt-1">{standard.purpose}</p>}
                </div>
              )}
            />
          )}

          {/* COMPLIANCE SECTION */}
          {activeSection === 'compliance' && (
            <FormSection title="Declaración de Conformidad UE" icon={FileText} color="teal">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Lugar de la declaración</Label>
                  <Input value={formData.conformity_declaration_place || ''} onChange={(e) => handleChange('conformity_declaration_place', e.target.value)} className="form-input" placeholder="Ciudad, País" />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Fecha de la declaración</Label>
                  <Input type="date" value={formData.conformity_declaration_date || ''} onChange={(e) => handleChange('conformity_declaration_date', e.target.value)} className="form-input" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Firmante de la declaración</Label>
                <Input value={formData.conformity_declaration_signer || ''} onChange={(e) => handleChange('conformity_declaration_signer', e.target.value)} className="form-input" placeholder="Nombre y cargo" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Enlace a la declaración</Label>
                <Input value={formData.conformity_declaration_link || ''} onChange={(e) => handleChange('conformity_declaration_link', e.target.value)} className="form-input" placeholder="URL" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Entrada en el Registro UE de sistemas de IA</Label>
                <Input value={formData.eu_registry_entry || ''} onChange={(e) => handleChange('eu_registry_entry', e.target.value)} className="form-input" placeholder="URL del registro" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-300">Evaluación del impacto en derechos fundamentales</Label>
                <Textarea value={formData.fundamental_rights_assessment || ''} onChange={(e) => handleChange('fundamental_rights_assessment', e.target.value)} className="form-input" rows={3} />
              </div>
            </FormSection>
          )}
        </div>
      </div>

      {/* DIALOGS */}
      <ModelFormDialog open={modelDialog.open} onClose={() => setModelDialog({ open: false, data: null })} onSave={modelDialog.data ? handleUpdateModel : handleAddModel} model={modelDialog.data} datasets={system?.datasets || []} />
      <DatasetFormDialog open={datasetDialog.open} onClose={() => setDatasetDialog({ open: false, data: null })} onSave={datasetDialog.data ? handleUpdateDataset : handleAddDataset} dataset={datasetDialog.data} />
      <MetricFormDialog open={metricDialog.open} onClose={() => setMetricDialog({ open: false, data: null })} onSave={metricDialog.data ? handleUpdateMetric : handleAddMetric} metric={metricDialog.data} />
      <TestFormDialog open={testDialog.open} onClose={() => setTestDialog({ open: false, data: null })} onSave={testDialog.data ? handleUpdateTest : handleAddTest} test={testDialog.data} datasets={system?.datasets || []} metrics={system?.metrics || []} />
      <ComponentFormDialog open={componentDialog.open} onClose={() => setComponentDialog({ open: false, data: null, type: 'software' })} onSave={(data) => handleAddComponent(data, componentDialog.type)} component={componentDialog.data} type={componentDialog.type} />
      <VulnerabilityFormDialog open={vulnerabilityDialog.open} onClose={() => setVulnerabilityDialog({ open: false, data: null })} onSave={handleAddVulnerability} vulnerability={vulnerabilityDialog.data} />
      <StandardFormDialog open={standardDialog.open} onClose={() => setStandardDialog({ open: false, data: null })} onSave={handleAddStandard} standard={standardDialog.data} />
    </div>
  );
};

export default TechnicalDocumentation;
