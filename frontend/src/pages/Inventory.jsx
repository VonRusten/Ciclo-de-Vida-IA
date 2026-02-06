import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { aiSystemAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '../components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Database,
  AlertTriangle,
  Bot,
  Brain,
  Cpu,
  Scale,
  FileText,
  Loader2,
  CheckCircle,
  Clock,
} from 'lucide-react';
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
    case 'prohibited': return 'Prohibido';
    case 'high': return 'Alto';
    case 'limited': return 'Limitado';
    case 'minimal': return 'Mínimo';
    default: return 'Sin clasificar';
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'production': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    case 'pilot': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    case 'development': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    case 'ideation': return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
    case 'retired': return 'bg-red-500/20 text-red-400 border-red-500/30';
    default: return 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30';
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
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
};

const getSystemIcon = (type) => {
  switch (type) {
    case 'generative': return <Bot className="w-5 h-5" />;
    case 'predictive': return <Brain className="w-5 h-5" />;
    default: return <Cpu className="w-5 h-5" />;
  }
};

export const Inventory = () => {
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchSystems();
  }, [statusFilter, riskFilter]);

  const fetchSystems = async () => {
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (riskFilter !== 'all') params.risk_level = riskFilter;
      
      const res = await aiSystemAPI.list(params);
      setSystems(res.data || []);
    } catch (error) {
      toast.error('Error al cargar los sistemas de IA');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await aiSystemAPI.delete(deleteDialog.id);
      toast.success('Sistema eliminado correctamente');
      fetchSystems();
    } catch (error) {
      toast.error('Error al eliminar el sistema');
    } finally {
      setDeleteDialog({ open: false, id: null, name: '' });
    }
  };

  const filteredSystems = systems.filter((sys) =>
    sys.system_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sys.system_description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sys.intended_purpose?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats
  const stats = {
    total: systems.length,
    classified: systems.filter(s => s.classification_completed).length,
    highRisk: systems.filter(s => s.risk_level === 'high').length,
    production: systems.filter(s => s.lifecycle_status === 'production').length,
  };

  return (
    <div className="space-y-6 animate-fade-in" data-testid="inventory-page">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-[Manrope]">Inventario de Sistemas de IA</h1>
          <p className="text-zinc-400 mt-1">Gestiona todos los sistemas de inteligencia artificial de tu organización</p>
        </div>
        <Button
          onClick={() => navigate('/inventory/new')}
          className="bg-blue-500 hover:bg-blue-600"
          data-testid="btn-new-system"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Sistema
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <Database className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.total}</p>
                <p className="text-xs text-zinc-500">Total Sistemas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/20">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.classified}</p>
                <p className="text-xs text-zinc-500">Clasificados</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/20">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.highRisk}</p>
                <p className="text-xs text-zinc-500">Alto Riesgo</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <Cpu className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{stats.production}</p>
                <p className="text-xs text-zinc-500">En Producción</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="pt-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar sistemas..."
                className="pl-10 form-input"
                data-testid="search-input"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48 form-input" data-testid="filter-status">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="ideation">Ideación</SelectItem>
                <SelectItem value="development">Desarrollo</SelectItem>
                <SelectItem value="pilot">Piloto</SelectItem>
                <SelectItem value="production">Producción</SelectItem>
                <SelectItem value="retired">Retirado</SelectItem>
              </SelectContent>
            </Select>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-full md:w-48 form-input" data-testid="filter-risk">
                <SelectValue placeholder="Nivel de riesgo" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all">Todos los niveles</SelectItem>
                <SelectItem value="high">Alto Riesgo</SelectItem>
                <SelectItem value="limited">Riesgo Limitado</SelectItem>
                <SelectItem value="minimal">Riesgo Mínimo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Systems List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : filteredSystems.length === 0 ? (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="py-16">
            <div className="text-center">
              <Database className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                {searchTerm || statusFilter !== 'all' || riskFilter !== 'all'
                  ? 'No se encontraron sistemas'
                  : 'No hay sistemas registrados'}
              </h3>
              <p className="text-zinc-500 mb-4">
                {searchTerm || statusFilter !== 'all' || riskFilter !== 'all'
                  ? 'Prueba con otros filtros de búsqueda'
                  : 'Registra tu primer sistema de IA para comenzar'}
              </p>
              {!searchTerm && statusFilter === 'all' && riskFilter === 'all' && (
                <Button onClick={() => navigate('/inventory/new')} className="bg-blue-500 hover:bg-blue-600">
                  <Plus className="w-4 h-4 mr-2" />
                  Registrar Sistema
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredSystems.map((sys) => (
            <Card
              key={sys.id}
              className="bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
              onClick={() => navigate(`/inventory/${sys.id}`)}
              data-testid={`system-card-${sys.id}`}
            >
              <CardContent className="p-5">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  {/* Icon & Basic Info */}
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`p-3 rounded-xl ${
                      sys.ai_system_type === 'generative' ? 'bg-purple-500/20 text-purple-400' :
                      sys.ai_system_type === 'predictive' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-zinc-500/20 text-zinc-400'
                    }`}>
                      {getSystemIcon(sys.ai_system_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-semibold text-white truncate">{sys.system_name}</h3>
                        <Badge className={getStatusColor(sys.lifecycle_status)}>
                          {getStatusLabel(sys.lifecycle_status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-zinc-400 mt-1 line-clamp-2">{sys.system_description}</p>
                      <div className="flex items-center gap-4 mt-3 text-xs text-zinc-500">
                        <span>{getSystemTypeLabel(sys.ai_system_type)}</span>
                        <span>•</span>
                        <span>Creado: {formatDate(sys.created_at)}</span>
                        {sys.owner_name && (
                          <>
                            <span>•</span>
                            <span>{sys.owner_name}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Status Badges */}
                  <div className="flex items-center gap-3">
                    {/* Risk Level */}
                    <Badge className={getRiskLevelColor(sys.risk_level)}>
                      {sys.classification_completed ? (
                        <>
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          {getRiskLevelLabel(sys.risk_level)}
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3 mr-1" />
                          Pendiente
                        </>
                      )}
                    </Badge>

                    {/* Classification Status */}
                    {sys.classification_completed ? (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Clasificado
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-blue-500/50 text-blue-400 hover:bg-blue-500/20"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/normative?systemId=${sys.id}`);
                        }}
                      >
                        <Scale className="w-3 h-3 mr-1" />
                        Clasificar
                      </Button>
                    )}

                    {/* Actions Menu */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="bg-zinc-900 border-zinc-800" align="end">
                        <DropdownMenuItem
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/inventory/${sys.id}`);
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver detalle
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/inventory/${sys.id}/edit`);
                          }}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/documentation/${sys.id}`);
                          }}
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          Documentación
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-zinc-800" />
                        <DropdownMenuItem
                          className="text-red-400 focus:text-red-300 focus:bg-red-500/20"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteDialog({ open: true, id: sys.id, name: sys.system_name });
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">Eliminar Sistema</DialogTitle>
            <DialogDescription className="text-zinc-400">
              ¿Estás seguro de que deseas eliminar &ldquo;{deleteDialog.name}&rdquo;? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="ghost"
              onClick={() => setDeleteDialog({ open: false, id: null, name: '' })}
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

export default Inventory;
