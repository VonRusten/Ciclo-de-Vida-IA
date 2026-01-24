import React, { useState, useEffect } from 'react';
import { userAPI, orgAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Users,
  Loader2,
  Shield,
  Building2,
  Mail,
} from 'lucide-react';
import { formatDate } from '../lib/utils';
import { toast } from 'sonner';

export const UsersAdmin = () => {
  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, orgsRes] = await Promise.all([
        userAPI.list(),
        orgAPI.list(),
      ]);
      setUsers(usersRes.data);
      setOrganizations(orgsRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignOrg = async (userId, orgId) => {
    try {
      await userAPI.assignOrg(userId, orgId);
      toast.success('Usuario asignado a la organización');
      fetchData();
    } catch (error) {
      toast.error('Error al asignar usuario');
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      case 'compliance': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'legal': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'business': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      default: return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20';
    }
  };

  const getRoleLabel = (role) => {
    const labels = {
      admin: 'Administrador',
      compliance: 'Compliance',
      legal: 'Legal',
      business: 'Negocio',
    };
    return labels[role] || role;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="users-page">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white font-[Manrope]">Usuarios</h1>
        <p className="text-zinc-400 mt-1">Gestiona los usuarios y sus asignaciones</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="stat-card">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-value">{users.length}</p>
                <p className="stat-label">Total Usuarios</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-value">{users.filter(u => u.is_admin).length}</p>
                <p className="stat-label">Administradores</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-value">{organizations.length}</p>
                <p className="stat-label">Organizaciones</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-white font-[Manrope]">Lista de Usuarios</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-zinc-800 hover:bg-transparent">
                    <TableHead className="text-zinc-500">Usuario</TableHead>
                    <TableHead className="text-zinc-500">Rol</TableHead>
                    <TableHead className="text-zinc-500">Organización</TableHead>
                    <TableHead className="text-zinc-500">Estado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow 
                      key={user.id} 
                      className="border-zinc-800 hover:bg-zinc-800/30"
                      data-testid={`user-row-${user.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
                            <span className="text-sm font-medium text-white">
                              {user.full_name?.charAt(0).toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div>
                            <p className="text-white font-medium">{user.full_name}</p>
                            <div className="flex items-center gap-1 text-xs text-zinc-500">
                              <Mail className="w-3 h-3" />
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={getRoleColor(user.role)}>
                          {getRoleLabel(user.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.is_admin ? (
                          <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20">
                            <Shield className="w-3 h-3 mr-1" />
                            Acceso Global
                          </Badge>
                        ) : (
                          <Select
                            value={user.organization_id || 'none'}
                            onValueChange={(v) => handleAssignOrg(user.id, v)}
                          >
                            <SelectTrigger className="w-48 form-input">
                              <SelectValue placeholder="Sin asignar" />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-900 border-zinc-800">
                              <SelectItem value="none">Sin asignar</SelectItem>
                              {organizations.map((org) => (
                                <SelectItem key={org.id} value={org.id}>
                                  {org.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${user.is_admin ? 'bg-purple-500' : 'bg-emerald-500'}`} />
                          <span className="text-sm text-zinc-400">
                            {user.is_admin ? 'Admin' : 'Activo'}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="empty-state py-8">
              <Users className="empty-state-icon" />
              <p className="text-zinc-500">No hay usuarios registrados</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default UsersAdmin;
