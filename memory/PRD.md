# AIGovOS - Sistema de Gobernanza de IA

## Problema Original
Crear una aplicación para la gobernanza de la IA con arquitectura de datos unificada para gestionar sistemas de IA conforme al Reglamento (UE) 2024/1689 (AI Act).

## Requisitos del Usuario
El usuario especificó 9 módulos funcionales:
1. **Inventario y Mapa de Casos de Uso** ✅ Implementado
2. **Clasificación Normativa y Aplicabilidad Regulatoria** ✅ Implementado
3. **Evaluación de Riesgos de IA** ⏳ Pendiente
4. **Controles, Medidas y Planes de Mitigación** ⏳ Pendiente
5. **Gobernanza de Decisiones y Roles** ⏳ Pendiente
6. **Documentación Automática y Evidencias** ✅ Implementado (Doc. Técnica)
7. **Operación, Monitoreo y Mejora Continua** ⏳ Pendiente
8. **Gestión Contractual y Terceros** ⏳ Pendiente
9. **Informes, Auditoría y Licitaciones** ⏳ Pendiente

### Preferencias del Usuario
- Tema oscuro profesional
- Autenticación multi-tenant
- Idioma: Español
- Arquitectura de datos unificada (campos únicos compartidos entre módulos)

## Arquitectura de Datos
Los módulos de **Inventario**, **Clasificación Regulatoria** y **Documentación Técnica** comparten un modelo de datos único:
- Los datos se capturan una sola vez
- Inventario captura información básica
- Clasificación añade nivel de riesgo y obligaciones
- Documentación Técnica completa campos específicos del Anexo IV del AI Act

## Stack Tecnológico
- **Backend**: FastAPI + MongoDB + JWT Auth
- **Frontend**: React + Tailwind CSS + Shadcn/UI
- **Base de Datos**: MongoDB (async con Motor)

## Lo Implementado

### Backend (/app/backend)
- `server.py`: API principal con autenticación JWT multi-tenant
- `routes/ai_systems.py`: CRUD para sistemas de IA unificado
- `models/unified_model.py`: Modelo Pydantic unificado con 22 secciones
- `questionnaire_data.py`: Cuestionario de clasificación regulatoria

### Frontend (/app/frontend/src)
- `pages/Inventory.jsx`: Lista de sistemas de IA con filtros
- `pages/UseCaseForm.jsx`: Formulario multi-paso para registrar sistemas
- `pages/UseCaseDetail.jsx`: Detalle del sistema con workflow visual
- `pages/NormativeClassification.jsx`: Wizard de clasificación regulatoria
- `pages/TechnicalDocumentation.jsx`: Formulario de documentación técnica
- `pages/Dashboard.jsx`: Panel de control con estadísticas

### APIs Principales
| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/api/auth/login` | POST | Login |
| `/api/auth/register` | POST | Registro |
| `/api/ai-systems` | GET | Listar sistemas |
| `/api/ai-systems` | POST | Crear sistema |
| `/api/ai-systems/{id}` | GET | Obtener sistema |
| `/api/ai-systems/{id}` | PUT | Actualizar sistema |
| `/api/ai-systems/{id}/classify` | POST | Clasificar sistema |
| `/api/ai-systems/{id}/documentation` | POST | Actualizar documentación |

## Credenciales de Prueba
- Email: demo2@test.com
- Password: demo123

## Backlog Priorizado

### P0 - Completado ✅
- [x] Arquitectura de datos unificada
- [x] Módulo de Inventario
- [x] Módulo de Clasificación Regulatoria
- [x] Módulo de Documentación Técnica
- [x] Autenticación JWT

### P1 - Próximo
- [ ] Completar todas las secciones de Documentación Técnica (Componentes, Testing, etc.)
- [ ] Generar documentos PDF/Word desde la documentación
- [ ] Módulo de Evaluación de Riesgos

### P2 - Futuro
- [ ] Dashboard de administrador mejorado
- [ ] Módulo de Controles y Mitigación
- [ ] Gestión de versiones y auditoría
- [ ] Exportación de informes

### P3 - Largo Plazo
- [ ] Módulo de Gestión Contractual
- [ ] Integración con sistemas externos
- [ ] Vigilancia poscomercialización automatizada

## Changelog

### 2025-12-08
- Implementada arquitectura de datos unificada
- Creado modelo Pydantic `AISystem` con 22 secciones
- Actualizado frontend para usar nueva API `/api/ai-systems`
- Creada página de Documentación Técnica
- Corregido bug en formulario de creación (campos opcionales vacíos)
- Testing: 100% backend, 100% frontend

## Documentos de Referencia
- Minsait_Plantilla_Documentación técnica_1.0.docx (plantilla de doc técnica)
- Minsait_Cuestionario_v.2.0.html (cuestionario de clasificación)
