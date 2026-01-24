import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const getRiskLevelColor = (level) => {
  switch (level) {
    case 'prohibited':
      return 'bg-red-500/10 text-red-500 border-red-500/20';
    case 'high':
      return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    case 'limited':
      return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    case 'minimal':
      return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    default:
      return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20';
  }
};

export const getRiskLevelLabel = (level) => {
  const labels = {
    prohibited: 'Prohibido',
    high: 'Alto Riesgo',
    limited: 'Riesgo Limitado',
    minimal: 'Riesgo Mínimo',
  };
  return labels[level] || 'No evaluado';
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'production':
      return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    case 'pilot':
      return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'ideation':
      return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
    case 'retired':
      return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20';
    default:
      return 'bg-zinc-500/10 text-zinc-500 border-zinc-500/20';
  }
};

export const getStatusLabel = (status) => {
  const labels = {
    ideation: 'En Ideación',
    pilot: 'Piloto',
    production: 'Producción',
    retired: 'Retirado',
  };
  return labels[status] || status;
};

export const getSystemTypeLabel = (type) => {
  const labels = {
    generative: 'IA Generativa',
    predictive: 'IA Predictiva',
    rules_based: 'Basado en Reglas',
    hybrid: 'Híbrido',
  };
  return labels[type] || type;
};

export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
