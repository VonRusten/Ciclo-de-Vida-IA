# AIGovOS - Sistema de Gobernanza de IA

## Problema Original
Crear una aplicación para la gobernanza de la IA con arquitectura de datos unificada y modular para gestionar sistemas de IA conforme al Reglamento (UE) 2024/1689 (AI Act).

## Requisitos del Usuario
El usuario especificó 9 módulos funcionales, con énfasis en:
- **Arquitectura modular y guiada**: Las entidades deben ser relacionales
- **Documentación técnica completa**: Basada en Minsait_Plantilla_Documentación técnica_1.0
- **Visualización gráfica de relaciones**: Entre entidades

### Módulos Planificados
1. **Inventario y Mapa de Casos de Uso** ✅ Implementado
2. **Clasificación Normativa y Aplicabilidad Regulatoria** ✅ Implementado
3. **Documentación Técnica** ✅ Implementado (Completa con todas las secciones)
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
│   └── modalidades, tamaño, idiomas
├── MÉTRICAS
│   ├── nombre, propósito, umbral
│   └── frecuencia, acciones
├── PRUEBAS/ENSAYOS
│   ├── dataset_ids[] → Datasets utilizados
│   └── metric_ids[] → Métricas medidas
├── COMPONENTES
│   ├── Software/Firmware
│   ├── Hardware
│   └── Sistemas externos (con mecanismo de integración)
├── VULNERABILIDADES
│   └── tipo, severidad (high/medium/low), control
└── NORMAS ARMONIZADAS
    └── nombre, certificación obtenida, fechas
```

## Stack Tecnológico
- **Backend**: FastAPI + MongoDB + JWT Auth + fpdf2
- **Frontend**: React + Tailwind CSS + Shadcn/UI + ReactFlow
- **Base de Datos**: MongoDB (async con Motor)

## Lo Implementado (P0 + P1 Completo)

### Backend
- `routes/ai_systems.py`: CRUD completo + endpoints modulares + generación PDF
- `models/unified_model.py`: Modelo Pydantic con todas las entidades
- `utils/pdf_generator.py`: Generador de PDF formato Anexo IV (14 secciones)

### Frontend - Documentación Técnica (13 secciones)
1. **Relaciones** - Grafo interactivo con ReactFlow
2. **Proveedor** - Datos del proveedor y representante autorizado
3. **Modelos de IA** - Con vinculación a datasets
4. **Datasets** - Entrenamiento/Validación/Prueba
5. **Métricas** - Con umbrales de aceptación
6. **Pruebas** - Vinculadas a datasets y métricas
7. **Componentes** - Software, Hardware, Sistemas Externos
8. **Supervisión** - Nivel de supervisión humana
9. **Ciberseguridad** - Plan y vulnerabilidades con severidad
10. **Rendimiento** - Precisión, solidez, limitaciones
11. **Sesgos** - Detección y mitigación
12. **Normas** - Normas armonizadas con certificación
13. **Conformidad** - Declaración UE y registro

### Funcionalidades Clave
- **Exportar PDF**: Genera documento completo de 14 secciones
- **Grafo de Relaciones**: Visualización interactiva Model→Dataset→Test→Metric
- **Dialogs guiados**: Para añadir/editar cada tipo de entidad
- **Badges de estado**: Severidad de vulnerabilidades, certificación de normas

## Credenciales de Prueba
- Email: demo2@test.com
- Password: demo123

## Testing
- Backend: 24/24 tests (100%)
- Frontend: 100% funcional
- Test reports: `/app/test_reports/iteration_4.json`

## Backlog Priorizado

### Completado ✅
- [x] Arquitectura de datos unificada y modular
- [x] Inventario de sistemas de IA
- [x] Clasificación regulatoria con cuestionario
- [x] Documentación técnica completa (13 secciones)
- [x] Grafo de relaciones (ReactFlow)
- [x] Generación de PDF (Anexo IV)
- [x] Componentes SW/HW/Externos
- [x] Vulnerabilidades con severidad
- [x] Normas armonizadas con certificación

### P2 - Próximo
- [ ] Módulo de Evaluación de Riesgos
- [ ] Dashboard mejorado con gráficos
- [ ] Exportación a Word (docx)
- [ ] Historial de versiones del sistema

### P3 - Futuro
- [ ] Módulo de Controles y Mitigación
- [ ] Gestión Contractual y Terceros
- [ ] Auditoría y trazabilidad

## Changelog

### 2025-12-08 (Session 2 - P1)
- Implementada visualización gráfica con ReactFlow
- Generación de PDF formato Anexo IV (14 secciones)
- Completadas todas las secciones de documentación técnica
- Añadidos: Componentes, Ciberseguridad, Rendimiento, Sesgos, Normas, Conformidad
- Testing: Backend 24/24, Frontend 100%

### 2025-12-08 (Session 2 - P0)
- Arquitectura de datos modular con entidades relacionales
- Entidades: Models, Datasets, Metrics, Tests con vinculaciones

### 2025-12-08 (Session 1)
- Arquitectura inicial, autenticación, inventario, clasificación
