# AIGovOS - Sistema de Gobernanza de IA

## Problema Original
Crear una aplicación para la gobernanza de la IA con arquitectura de datos unificada y modular para gestionar sistemas de IA conforme al Reglamento (UE) 2024/1689 (AI Act).

## Requisitos del Usuario
El usuario especificó 9 módulos funcionales, con énfasis en:
- **Arquitectura modular y guiada**: Las entidades deben ser relacionales
- **Ejemplo clave**: Un Modelo usa N Datasets, una Prueba mide N Métricas sobre N Datasets

### Módulos Planificados
1. **Inventario y Mapa de Casos de Uso** ✅ Implementado
2. **Clasificación Normativa y Aplicabilidad Regulatoria** ✅ Implementado
3. **Documentación Técnica** ✅ Implementado (Modular)
4. **Evaluación de Riesgos de IA** ⏳ Pendiente
5. **Controles, Medidas y Planes de Mitigación** ⏳ Pendiente
6. **Gobernanza de Decisiones y Roles** ⏳ Pendiente
7. **Operación, Monitoreo y Mejora Continua** ⏳ Pendiente
8. **Gestión Contractual y Terceros** ⏳ Pendiente
9. **Informes, Auditoría y Licitaciones** ⏳ Pendiente

## Arquitectura de Datos Modular

### Entidades y Relaciones
```
SISTEMA DE IA
├── MODELOS DE IA
│   ├── nombre, proveedor, versión, arquitectura
│   └── dataset_ids[] → Datasets vinculados
├── DATASETS
│   ├── nombre, propósito (training/validation/test)
│   ├── modalidades, tamaño, idiomas
│   └── Fuentes de datos, procesamiento
├── MÉTRICAS
│   ├── nombre, propósito
│   ├── umbral de aceptación, frecuencia
│   └── acciones si no se cumple
├── PRUEBAS/ENSAYOS
│   ├── nombre, fase, versión del sistema
│   ├── dataset_ids[] → Datasets utilizados
│   ├── metric_ids[] → Métricas medidas
│   └── descripción funcional, resultado
├── COMPONENTES
│   ├── Software/Firmware
│   ├── Hardware
│   └── Sistemas externos
├── VULNERABILIDADES
│   └── tipo, severidad, control aplicado
└── NORMAS ARMONIZADAS
    └── nombre, certificación, fechas
```

## Stack Tecnológico
- **Backend**: FastAPI + MongoDB + JWT Auth
- **Frontend**: React + Tailwind CSS + Shadcn/UI
- **Base de Datos**: MongoDB (async con Motor)

## Lo Implementado

### Backend (/app/backend)
- `server.py`: API principal con autenticación JWT multi-tenant
- `routes/ai_systems.py`: CRUD y endpoints modulares para entidades
- `models/unified_model.py`: Modelo Pydantic unificado con entidades relacionales

### Endpoints Modulares
| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/ai-systems/{id}/models` | POST | Añadir modelo |
| `/api/ai-systems/{id}/datasets` | POST | Añadir dataset |
| `/api/ai-systems/{id}/metrics` | POST | Añadir métrica |
| `/api/ai-systems/{id}/tests` | POST | Añadir ensayo |
| `/api/ai-systems/{id}/models/{mid}/datasets/{did}` | POST | Vincular modelo-dataset |
| `/api/ai-systems/{id}/tests/{tid}/datasets/{did}` | POST | Vincular test-dataset |
| `/api/ai-systems/{id}/tests/{tid}/metrics/{mid}` | POST | Vincular test-métrica |

### Frontend (/app/frontend/src)
- `pages/TechnicalDocumentation.jsx`: Gestión modular de entidades
  - Sidebar con 12 secciones
  - Dialogs para añadir/editar cada tipo de entidad
  - Visualización de relaciones entre entidades

## Credenciales de Prueba
- Email: demo2@test.com
- Password: demo123

## Testing
- Backend: 26/26 tests pasados (100%)
- Frontend: 100% funcional
- Test reports: `/app/test_reports/iteration_3.json`

## Backlog Priorizado

### P0 - Completado ✅
- [x] Arquitectura de datos unificada y modular
- [x] Módulo de Inventario
- [x] Módulo de Clasificación Regulatoria
- [x] Módulo de Documentación Técnica con entidades relacionales
- [x] CRUD para: Modelos, Datasets, Métricas, Tests
- [x] Vinculaciones: Model→Dataset, Test→Dataset, Test→Metric

### P1 - Próximo
- [ ] Completar secciones restantes de Doc. Técnica (Componentes, Ciberseguridad, etc.)
- [ ] Generación de documentos PDF/Word
- [ ] Módulo de Evaluación de Riesgos
- [ ] Visualización gráfica de relaciones entre entidades

### P2 - Futuro
- [ ] Dashboard de administrador mejorado
- [ ] Módulo de Controles y Mitigación
- [ ] Gestión de versiones con historial
- [ ] Exportación de informes

## Changelog

### 2025-12-08 (Session 2)
- Implementada arquitectura de datos modular basada en Minsait_Plantilla_Documentación técnica_1.0
- Creadas entidades: AIModel, Dataset, Metric, Test con relaciones
- Endpoints modulares para CRUD y vinculación de entidades
- Frontend con dialogs para gestionar cada tipo de entidad
- Testing: 26/26 backend, 100% frontend

### 2025-12-08 (Session 1)
- Implementada arquitectura de datos unificada
- Módulos: Inventario, Clasificación, Documentación Técnica básica

## Documentos de Referencia
- Minsait_Plantilla_Documentación técnica_1.0.docx (estructura de documentación)
- Minsait_Cuestionario_v.2.0.html (cuestionario de clasificación)
