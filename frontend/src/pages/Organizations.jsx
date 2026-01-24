import React, { useState, useEffect } from 'react';
import { orgAPI, userAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Building2,
  Plus,
  Users,
  Loader2,
  Globe,
  Calendar,
} from 'lucide-react';
import { formatDate } from '../lib/utils';
import { toast } from 'sonner';

const AI_ACT_ROLES = [
  { id: 'provider', label: 'Proveedor', description: 'Desarrolla o pone en el mercado sistemas de IA' },
  { id: 'deployer', label: 'Desplegador', description: 'Utiliza sistemas de IA bajo su autoridad' },
  { id: 'importer', label: 'Importador', description: 'Introduce sistemas de IA de terceros países' },
  { id: 'distributor', label: 'Distribuidor', description: 'Pone a disposición sistemas de IA en el mercado' },
];

export const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sector: '',
    country: 'ES',
    ai_act_role: 'deployer',
  });

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const res = await orgAPI.list();
      setOrganizations(res.data);
    } catch (error) {
      toast.error('Error al cargar organizaciones');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await orgAPI.create(formData);
      toast.success('Organización creada');
      setDialogOpen(false);
      setFormData({ name: '', sector: '', country: 'ES', ai_act_role: 'deployer' });
      fetchOrganizations();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al crear organización');
    } finally {
      setSubmitting(false);
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'provider': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'deployer': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'importer': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'distributor': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      default: return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20';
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
    <div className="space-y-6 animate-fade-in" data-testid="organizations-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-[Manrope]">Organizaciones</h1>
          <p className="text-zinc-400 mt-1">Gestiona las organizaciones del sistema</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-500 hover:bg-blue-600" data-testid="new-org-btn">
              <Plus className="w-4 h-4 mr-2" />
              Nueva Organización
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-zinc-900 border-zinc-800">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle className="text-white">Nueva Organización</DialogTitle>
                <DialogDescription className="text-zinc-400">
                  Añade una nueva organización al sistema
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="text-zinc-300">Nombre *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="form-input"
                    placeholder="Nombre de la organización"
                    data-testid="org-name-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-zinc-300">Sector</Label>
                  <Input
                    value={formData.sector}
                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                    className="form-input"
                    placeholder="Ej: Tecnología, Finanzas, Salud..."
                    data-testid="org-sector-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-zinc-300">País</Label>
                    <Select 
                      value={formData.country} 
                      onValueChange={(v) => setFormData({ ...formData, country: v })}
                    >
                      <SelectTrigger className="form-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800">
                        <SelectItem value="ES">España</SelectItem>
                        <SelectItem value="FR">Francia</SelectItem>
                        <SelectItem value="DE">Alemania</SelectItem>
                        <SelectItem value="IT">Italia</SelectItem>
                        <SelectItem value="PT">Portugal</SelectItem>
                        <SelectItem value="NL">Países Bajos</SelectItem>
                        <SelectItem value="BE">Bélgica</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-zinc-300">Rol AI Act</Label>
                    <Select 
                      value={formData.ai_act_role} 
                      onValueChange={(v) => setFormData({ ...formData, ai_act_role: v })}
                    >
                      <SelectTrigger className="form-input">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800">
                        {AI_ACT_ROLES.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="border-zinc-700"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-500 hover:bg-blue-600"
                  data-testid="submit-org-btn"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Crear Organización
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Organizations Grid */}
      {organizations.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {organizations.map((org) => (
            <Card 
              key={org.id} 
              className="bg-zinc-900/50 border-zinc-800 card-hover"
              data-testid={`org-card-${org.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <CardTitle className="text-base text-white font-[Manrope]">
                        {org.name}
                      </CardTitle>
                      {org.sector && (
                        <p className="text-xs text-zinc-500">{org.sector}</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={getRoleColor(org.ai_act_role)}>
                    {AI_ACT_ROLES.find(r => r.id === org.ai_act_role)?.label || org.ai_act_role}
                  </Badge>
                  {!org.is_active && (
                    <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                      Inactiva
                    </Badge>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Globe className="w-4 h-4" />
                    <span>{org.country}</span>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Calendar className="w-4 h-4" />
                    <span>Creada {formatDate(org.created_at)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardContent className="py-16">
            <div className="empty-state">
              <Building2 className="empty-state-icon" />
              <h3 className="text-lg font-medium text-white mb-2">Sin organizaciones</h3>
              <p className="text-zinc-500 mb-4">
                Crea la primera organización para empezar
              </p>
              <Button 
                onClick={() => setDialogOpen(true)}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nueva Organización
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Organizations;
