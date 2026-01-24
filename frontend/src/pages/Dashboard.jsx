import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import {
  Database,
  AlertTriangle,
  FileCheck,
  TrendingUp,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { getRiskLevelColor, getRiskLevelLabel, formatDateTime } from '../lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const RISK_COLORS = {
  prohibited: '#EF4444',
  high: '#F97316',
  limited: '#F59E0B',
  minimal: '#10B981',
  not_assessed: '#71717A',
};

const STATUS_COLORS = {
  ideation: '#8B5CF6',
  pilot: '#3B82F6',
  production: '#10B981',
  retired: '#71717A',
};

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await dashboardAPI.getStats();
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const riskPieData = stats ? Object.entries(stats.by_risk_level).map(([name, value]) => ({
    name: getRiskLevelLabel(name),
    value,
    color: RISK_COLORS[name] || RISK_COLORS.not_assessed,
  })) : [];

  const statusBarData = stats ? Object.entries(stats.by_status).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
    fill: STATUS_COLORS[name] || STATUS_COLORS.ideation,
  })) : [];

  const getActionIcon = (action) => {
    switch (action) {
      case 'CREATE': return <Plus className="w-4 h-4 text-emerald-500" />;
      case 'UPDATE': return <CheckCircle2 className="w-4 h-4 text-blue-500" />;
      case 'DELETE': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <AlertCircle className="w-4 h-4 text-zinc-500" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-32 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in" data-testid="dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white font-[Manrope]">Dashboard</h1>
          <p className="text-zinc-400 mt-1">Resumen del estado de gobernanza de IA</p>
        </div>
        <Button asChild className="bg-blue-500 hover:bg-blue-600" data-testid="new-usecase-btn">
          <Link to="/inventory/new">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Caso de Uso
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="stat-card" data-testid="stat-total">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-value">{stats?.total_use_cases || 0}</p>
                <p className="stat-label">Casos de Uso</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Database className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card" data-testid="stat-pending">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-value">{stats?.pending_assessments || 0}</p>
                <p className="stat-label">Pendientes de Evaluar</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card" data-testid="stat-high-risk">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-value">{stats?.by_risk_level?.high || 0}</p>
                <p className="stat-label">Alto Riesgo</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card" data-testid="stat-production">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="stat-value">{stats?.by_status?.production || 0}</p>
                <p className="stat-label">En Producción</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <FileCheck className="w-6 h-6 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution */}
        <Card className="chart-container" data-testid="risk-chart">
          <CardHeader>
            <CardTitle className="text-lg text-white font-[Manrope]">Distribución por Nivel de Riesgo</CardTitle>
          </CardHeader>
          <CardContent>
            {riskPieData.length > 0 ? (
              <div className="flex items-center gap-8">
                <ResponsiveContainer width="50%" height={200}>
                  <PieChart>
                    <Pie
                      data={riskPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {riskPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {riskPieData.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm text-zinc-400">{item.name}</span>
                      <span className="text-sm font-medium text-white ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="empty-state py-8">
                <TrendingUp className="empty-state-icon" />
                <p className="text-zinc-500">Sin datos disponibles</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card className="chart-container" data-testid="status-chart">
          <CardHeader>
            <CardTitle className="text-lg text-white font-[Manrope]">Casos por Estado</CardTitle>
          </CardHeader>
          <CardContent>
            {statusBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={statusBarData} layout="vertical">
                  <XAxis type="number" stroke="#71717A" fontSize={12} />
                  <YAxis type="category" dataKey="name" stroke="#71717A" fontSize={12} width={80} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181B',
                      border: '1px solid #27272A',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#FAFAFA' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-state py-8">
                <TrendingUp className="empty-state-icon" />
                <p className="text-zinc-500">Sin datos disponibles</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="bg-zinc-900/50 border-zinc-800" data-testid="recent-activity">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg text-white font-[Manrope]">Actividad Reciente</CardTitle>
          <Link to="/audit" className="text-sm text-blue-500 hover:text-blue-400 flex items-center gap-1">
            Ver todo <ArrowRight className="w-4 h-4" />
          </Link>
        </CardHeader>
        <CardContent>
          {stats?.recent_activity?.length > 0 ? (
            <div className="space-y-4">
              {stats.recent_activity.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded-lg bg-zinc-800/30">
                  {getActionIcon(activity.action)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white">
                      <span className="font-medium">{activity.action}</span>
                      {' - '}
                      <span className="text-zinc-400">{activity.entity_type}</span>
                    </p>
                    <p className="text-xs text-zinc-500 truncate">ID: {activity.entity_id}</p>
                  </div>
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs">{formatDateTime(activity.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state py-8">
              <Clock className="empty-state-icon" />
              <p className="text-zinc-500">Sin actividad reciente</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-zinc-900/50 border-zinc-800 card-hover" data-testid="quick-action-inventory">
          <CardContent className="pt-6">
            <Link to="/inventory" className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Database className="w-6 h-6 text-blue-500" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-medium">Inventario de IA</h3>
                <p className="text-sm text-zinc-500">Gestiona tus casos de uso</p>
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-500" />
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/50 border-zinc-800 card-hover" data-testid="quick-action-normative">
          <CardContent className="pt-6">
            <Link to="/normative" className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <FileCheck className="w-6 h-6 text-purple-500" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-medium">Clasificación Normativa</h3>
                <p className="text-sm text-zinc-500">Evalúa el nivel de riesgo</p>
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-500" />
            </Link>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/50 border-zinc-800 card-hover" data-testid="quick-action-risk">
          <CardContent className="pt-6">
            <Link to="/risk" className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-500" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-medium">Evaluación de Riesgos</h3>
                <p className="text-sm text-zinc-500">Analiza y mitiga riesgos</p>
              </div>
              <ArrowRight className="w-5 h-5 text-zinc-500" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
