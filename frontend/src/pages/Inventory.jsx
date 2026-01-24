import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCaseAPI } from '../lib/api';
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
} from 'lucide-react';
import { 
  getRiskLevelColor, 
  getRiskLevelLabel, 
  getStatusColor, 
  getStatusLabel,
  getSystemTypeLabel,
  formatDate 
} from '../lib/utils';
import { toast } from 'sonner';

export const Inventory = () => {
  const [useCases, setUseCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });
  const navigate = useNavigate();

  useEffect(() => {
    fetchUseCases();
  }, [statusFilter, riskFilter]);

  const fetchUseCases = async () => {
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (riskFilter !== 'all') params.risk_level = riskFilter;
      
      const res = await useCaseAPI.list(params);
      setUseCases(res.data);
    } catch (error) {
      toast.error('Error al cargar los casos de uso');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await useCaseAPI.delete(deleteDialog.id);
      toast.success('Caso de uso eliminado');
      fetchUseCases();
    } catch (error) {
      toast.error('Error al eliminar el caso de uso');
    } finally {
      setDeleteDialog({ open: false, id: null });
    }
  };

  const filteredUseCases = useCases.filter((uc) =>
    uc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    uc.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSystemIcon = (type) => {
    switch (type) {
      case 'generative': return <Bot className="w-5 h-5" />;
      case 'predictive': return <Brain className="w-5 h-5" />;
      case 'rules_based': return <Cpu className="w-5 h-5" />;
      default: return <Database className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in" data-testid="inventory-page">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white font-[Manrope]">Inventario de IA</h1>
          <p className="text-zinc-400 mt-1">Gestiona todos los casos de uso de IA en tu organización</p>
        </div>
        <Button asChild className="bg-blue-500 hover:bg-blue-600" data-testid="new-usecase-btn">
          <Link to="/inventory/new">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Caso de Uso
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Buscar casos de uso..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 form-input"
                data-testid="search-input"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 form-input" data-testid="status-filter">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="ideation">En Ideación</SelectItem>
                <SelectItem value="pilot">Piloto</SelectItem>
                <SelectItem value="production">Producción</SelectItem>
                <SelectItem value="retired">Retirado</SelectItem>
              </SelectContent>
            </Select>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-full sm:w-48 form-input" data-testid="risk-filter">
                <SelectValue placeholder="Nivel de Riesgo" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800">
                <SelectItem value="all">Todos los niveles</SelectItem>
                <SelectItem value="prohibited">Prohibido</SelectItem>
                <SelectItem value="high">Alto Riesgo</SelectItem>
                <SelectItem value="limited">Riesgo Limitado</SelectItem>
                <SelectItem value="minimal">Riesgo Mínimo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Use Cases List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton h-48 rounded-xl" />
          ))}
        </div>
      ) : filteredUseCases.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUseCases.map((useCase) => (
            <Card 
              key={useCase.id} 
              className="bg-zinc-900/50 border-zinc-800 card-hover"
              data-testid={`usecase-card-${useCase.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
                      {getSystemIcon(useCase.ai_system_type)}
                    </div>
                    <div>
                      <CardTitle className="text-base text-white font-[Manrope] line-clamp-1">
                        {useCase.name}
                      </CardTitle>
                      <p className="text-xs text-zinc-500">{useCase.business_unit}</p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`usecase-menu-${useCase.id}`}>
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                      <DropdownMenuItem 
                        className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                        onClick={() => navigate(`/inventory/${useCase.id}`)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Ver detalles
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-zinc-300 focus:text-white focus:bg-zinc-800"
                        onClick={() => navigate(`/inventory/${useCase.id}/edit`)}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-red-400 focus:text-red-400 focus:bg-red-500/10"
                        onClick={() => setDeleteDialog({ open: true, id: useCase.id })}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-zinc-400 line-clamp-2 mb-4">{useCase.description}</p>
                
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="outline" className={getStatusColor(useCase.status)}>
                    {getStatusLabel(useCase.status)}
                  </Badge>
                  {useCase.risk_level && (
                    <Badge variant="outline" className={getRiskLevelColor(useCase.risk_level)}>
                      {getRiskLevelLabel(useCase.risk_level)}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>{getSystemTypeLabel(useCase.ai_system_type)}</span>
                  <span>{formatDate(useCase.created_at)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="py-16">
            <div className="empty-state">
              <Database className="empty-state-icon" />
              <h3 className="text-lg font-medium text-white mb-2">No hay casos de uso</h3>
              <p className="text-zinc-500 mb-4">
                {searchTerm || statusFilter !== 'all' || riskFilter !== 'all'
                  ? 'No se encontraron resultados con los filtros aplicados'
                  : 'Comienza registrando tu primer caso de uso de IA'}
              </p>
              {!searchTerm && statusFilter === 'all' && riskFilter === 'all' && (
                <Button asChild className="bg-blue-500 hover:bg-blue-600">
                  <Link to="/inventory/new">
                    <Plus className="w-4 h-4 mr-2" />
                    Crear Caso de Uso
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, id: null })}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">Confirmar eliminación</DialogTitle>
            <DialogDescription className="text-zinc-400">
              ¿Estás seguro de que quieres eliminar este caso de uso? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialog({ open: false, id: null })}
              className="border-zinc-700"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              data-testid="confirm-delete-btn"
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
