# AIGovOS - Sistema de Gobernanza de IA

## Problema Original
Crear una aplicación integral de Gobernanza de la IA con 9 módulos, arquitectura enterprise multi-tenant, alineada con AI Act, ISO/IEC 42001-42005 y NIST AI RMF.

## Arquitectura
- **Backend**: FastAPI + MongoDB
- **Frontend**: React + Tailwind CSS + Shadcn/UI
- **IA**: OpenAI GPT-5.2 via Emergent LLM Key

## Módulos Implementados (MVP)
1. ✅ Inventario de Casos de Uso de IA
2. ✅ Clasificación Normativa (AI Act)
3. ✅ Evaluación de Riesgos
4. ✅ Documentación Automática con IA

## User Personas
- Administradores (acceso global multi-tenant)
- Compliance Officers
- Equipos Legales
- Responsables de Negocio

## Features Implementadas
- Autenticación JWT multi-tenant
- CRUD completo de casos de uso
- Wizard de clasificación normativa AI Act
- Matriz de riesgos con scoring
- Generación de documentos con GPT-5.2
- Dashboard con KPIs y gráficos
- Sistema de auditoría completo
- Diseño profesional oscuro

## Backlog P0/P1/P2

### P0 (Próximo Sprint)
- Módulo 4: Controles y Planes de Mitigación
- Módulo 5: Gobierno de Decisiones y Roles
- Flujos de aprobación

### P1
- Módulo 7: Operación y Monitorización Continua
- Módulo 8: Gestión Contractual y Terceros
- Alertas y notificaciones

### P2
- Módulo 9: Reporting avanzado y Auditoría
- Exportación PDF/Word
- Integración con sistemas externos

## Última Actualización
- Fecha: 2026-02-05
- Fix: Serialización MongoDB ObjectId en respuestas API
- Fix: Exclusión de _id en documentos anidados
