# ============================================================
# AIGOVOS - UNIFIED DATA MODEL
# ============================================================
# Each field is UNIQUE across the entire application.
# Data is entered ONCE and shared across modules:
# - Inventory (INV): Basic system registration
# - Technical Documentation (DOC): Detailed technical info
# - Regulatory Classification (REG): AI Act classification
# - Risk Assessment (RISK): Risk analysis and management
# ============================================================

from enum import Enum
from typing import List, Optional, Dict, Any
from datetime import datetime

# ============================================================
# FIELD DEFINITIONS - Master list of all unique fields
# ============================================================

FIELD_DEFINITIONS = {
    # ============ SECTION 1: IDENTIFICATION (INV) ============
    "system_name": {
        "id": "F001",
        "label": "Nombre del Sistema de IA",
        "section": "identification",
        "type": "text",
        "required": True,
        "modules": ["inventory", "documentation", "classification", "risk"],
        "description": "Nombre único que identifica el sistema de IA",
        "ai_act_ref": "Anexo IV.1"
    },
    "system_id": {
        "id": "F002",
        "label": "Identificador único interno",
        "section": "identification",
        "type": "text",
        "required": True,
        "modules": ["inventory", "documentation"],
        "description": "Código único de identificación interna del sistema",
        "auto_generated": True
    },
    "system_description": {
        "id": "F003",
        "label": "Descripción del sistema",
        "section": "identification",
        "type": "textarea",
        "required": True,
        "modules": ["inventory", "documentation", "classification"],
        "description": "Descripción funcional del sistema de IA"
    },
    
    # ============ SECTION 2: OWNERSHIP (INV) ============
    "owner_name": {
        "id": "F010",
        "label": "Nombre del responsable (Owner)",
        "section": "ownership",
        "type": "text",
        "required": True,
        "modules": ["inventory", "documentation"],
        "description": "Persona responsable del sistema de IA"
    },
    "owner_email": {
        "id": "F011",
        "label": "Email del responsable",
        "section": "ownership",
        "type": "email",
        "required": True,
        "modules": ["inventory", "documentation"]
    },
    "responsible_unit": {
        "id": "F012",
        "label": "Unidad organizativa responsable",
        "section": "ownership",
        "type": "text",
        "required": True,
        "modules": ["inventory", "documentation"],
        "description": "Departamento o área responsable del sistema"
    },
    
    # ============ SECTION 3: ORGANIZATIONAL SCOPE (INV) ============
    "organization_scope": {
        "id": "F020",
        "label": "Alcance organizativo",
        "section": "organizational_scope",
        "type": "select",
        "required": True,
        "modules": ["inventory", "documentation"],
        "options": [
            {"value": "all_companies", "label": "Todas las empresas del grupo"},
            {"value": "specific_companies", "label": "Determinadas empresas"},
            {"value": "all_units", "label": "Todas las Unidades de negocio"},
            {"value": "specific_units", "label": "Determinadas Unidades de negocio"}
        ]
    },
    "geographic_scope": {
        "id": "F021",
        "label": "Alcance geográfico",
        "section": "organizational_scope",
        "type": "multiselect",
        "required": True,
        "modules": ["inventory", "documentation", "classification"],
        "options": [
            {"value": "global", "label": "Global"},
            {"value": "emea", "label": "EMEA"},
            {"value": "na", "label": "Norteamérica"},
            {"value": "latam", "label": "LATAM"},
            {"value": "apac", "label": "APAC"}
        ]
    },
    "legal_entity": {
        "id": "F022",
        "label": "Entidad Legal",
        "section": "organizational_scope",
        "type": "text",
        "modules": ["inventory", "documentation"]
    },
    "business_process": {
        "id": "F023",
        "label": "Proceso de Negocio / Área Corporativa",
        "section": "organizational_scope",
        "type": "text",
        "modules": ["inventory", "documentation"]
    },
    
    # ============ SECTION 4: PROVIDER ROLE (INV + REG) ============
    "minsait_role": {
        "id": "F030",
        "label": "Rol de la organización respecto al sistema",
        "section": "provider_role",
        "type": "select",
        "required": True,
        "modules": ["inventory", "classification", "documentation"],
        "options": [
            {"value": "provider", "label": "Proveedor - Desarrolla o pone en el mercado el sistema"},
            {"value": "deployer", "label": "Desplegador - Utiliza el sistema bajo su autoridad"},
            {"value": "provider_deployer", "label": "Proveedor y Desplegador"},
            {"value": "importer", "label": "Importador - Introduce sistemas de terceros países"},
            {"value": "distributor", "label": "Distribuidor"}
        ],
        "ai_act_ref": "Art. 3.3 RIA",
        "classification_impact": True
    },
    "is_third_party_product": {
        "id": "F031",
        "label": "¿Es un producto de terceros?",
        "section": "provider_role",
        "type": "boolean",
        "modules": ["inventory", "documentation"],
        "description": "Indica si el sistema es un producto comercial de un tercero"
    },
    "development_type": {
        "id": "F032",
        "label": "Tipo de desarrollo",
        "section": "provider_role",
        "type": "select",
        "modules": ["inventory", "documentation"],
        "options": [
            {"value": "internal", "label": "Desarrollo interno con medios propios"},
            {"value": "external_support", "label": "Desarrollo propio con apoyo de proveedores externos"},
            {"value": "turnkey", "label": "Desarrollo llave en mano por proveedor externo"},
            {"value": "undecided", "label": "Aún no está decidido"}
        ]
    },
    
    # ============ SECTION 5: PURPOSE & APPLICATION (INV + REG) ============
    "intended_purpose": {
        "id": "F040",
        "label": "Finalidad prevista del sistema",
        "section": "purpose",
        "type": "textarea",
        "required": True,
        "modules": ["inventory", "documentation", "classification"],
        "description": "Descripción detallada del propósito para el que está diseñado el sistema",
        "ai_act_ref": "Anexo IV.1.b"
    },
    "primary_objectives": {
        "id": "F041",
        "label": "Objetivos principales del sistema",
        "section": "purpose",
        "type": "multiselect",
        "required": True,
        "modules": ["inventory", "classification"],
        "options": [
            {"value": "process_optimization", "label": "Optimización de procesos internos"},
            {"value": "product_improvement", "label": "Mejora de productos y servicios"},
            {"value": "data_understanding", "label": "Mayor comprensión de datos"},
            {"value": "cost_reduction", "label": "Reducción de costes"},
            {"value": "employee_augmentation", "label": "Multiplicación de capacidades de empleados"}
        ],
        "max_selections": 2
    },
    "application_domain": {
        "id": "F042",
        "label": "Ámbito de aplicación del sistema",
        "section": "purpose",
        "type": "select",
        "required": True,
        "modules": ["inventory", "classification"],
        "options": [
            {"value": "biometry", "label": "Biometría"},
            {"value": "critical_infrastructure", "label": "Infraestructuras críticas"},
            {"value": "education", "label": "Educación y formación profesional"},
            {"value": "employment", "label": "Empleo, gestión de trabajadores"},
            {"value": "public_services", "label": "Servicios públicos esenciales"},
            {"value": "other", "label": "Ninguna de las anteriores"}
        ],
        "ai_act_ref": "Anexo III RIA",
        "classification_impact": True
    },
    
    # ============ SECTION 6: TECHNICAL CLASSIFICATION (INV + DOC) ============
    "ai_system_type": {
        "id": "F050",
        "label": "Tipo de sistema de IA",
        "section": "technical",
        "type": "select",
        "required": True,
        "modules": ["inventory", "documentation"],
        "options": [
            {"value": "generative", "label": "IA Generativa"},
            {"value": "predictive", "label": "IA Predictiva / Machine Learning"},
            {"value": "rules_based", "label": "Basado en Reglas"},
            {"value": "hybrid", "label": "Híbrido"}
        ]
    },
    "is_generative_ai": {
        "id": "F051",
        "label": "¿Genera contenido sintético?",
        "section": "technical",
        "type": "multiselect",
        "modules": ["inventory", "classification", "documentation"],
        "options": [
            {"value": "text", "label": "Texto"},
            {"value": "image", "label": "Imagen"},
            {"value": "audio", "label": "Audio"},
            {"value": "video", "label": "Video"},
            {"value": "none", "label": "No genera contenido sintético"}
        ],
        "classification_impact": True
    },
    "lifecycle_status": {
        "id": "F052",
        "label": "Estado del ciclo de vida",
        "section": "technical",
        "type": "select",
        "required": True,
        "modules": ["inventory", "documentation"],
        "options": [
            {"value": "ideation", "label": "En Ideación"},
            {"value": "development", "label": "En Desarrollo"},
            {"value": "pilot", "label": "Piloto"},
            {"value": "production", "label": "Producción"},
            {"value": "retired", "label": "Retirado"}
        ]
    },
    
    # ============ SECTION 7: DATA CHARACTERISTICS (DOC + RISK) ============
    "data_input_types": {
        "id": "F060",
        "label": "Tipos de datos de entrada",
        "section": "data",
        "type": "multiselect",
        "required": True,
        "modules": ["documentation", "classification", "risk"],
        "options": [
            {"value": "personal_id", "label": "Datos personales identificativos"},
            {"value": "sensitive", "label": "Datos sensibles (salud, religión, orientación sexual)"},
            {"value": "biometric", "label": "Datos biométricos"},
            {"value": "financial", "label": "Datos financieros"},
            {"value": "behavioral", "label": "Datos de comportamiento"},
            {"value": "location", "label": "Datos de ubicación"},
            {"value": "non_personal", "label": "Solo datos no personales o agregados"}
        ],
        "classification_impact": True,
        "ai_act_ref": "Art. 10 RIA"
    },
    "data_sources": {
        "id": "F061",
        "label": "Origen de los datos",
        "section": "data",
        "type": "multiselect",
        "modules": ["documentation", "risk"],
        "options": [
            {"value": "user_provided", "label": "Proporcionados por usuarios"},
            {"value": "third_party", "label": "Obtenidos de terceros"},
            {"value": "public", "label": "Conjuntos de datos públicos"},
            {"value": "crawled", "label": "Extraídos de fuentes online"},
            {"value": "synthetic", "label": "Datos sintéticos generados"},
            {"value": "internal", "label": "Datos internos de la organización"}
        ]
    },
    
    # ============ SECTION 8: AFFECTED SUBJECTS (REG + RISK) ============
    "affected_groups": {
        "id": "F070",
        "label": "Grupos de personas afectadas",
        "section": "impact",
        "type": "multiselect",
        "required": True,
        "modules": ["inventory", "classification", "risk"],
        "options": [
            {"value": "candidates", "label": "Candidatos (sin contrato laboral)"},
            {"value": "employees", "label": "Trabajadores (contrato vigente)"},
            {"value": "ex_employees", "label": "Extrabajadores"},
            {"value": "contractors", "label": "Prestadores de servicios externos"},
            {"value": "customers", "label": "Clientes"},
            {"value": "minors", "label": "Menores de edad"},
            {"value": "vulnerable", "label": "Personas vulnerables"},
            {"value": "general_public", "label": "Público general"}
        ],
        "classification_impact": True
    },
    "potential_user_count": {
        "id": "F071",
        "label": "Número potencial de usuarios/afectados",
        "section": "impact",
        "type": "select",
        "modules": ["documentation", "risk"],
        "options": [
            {"value": "under_100", "label": "Menos de 100"},
            {"value": "100_1000", "label": "Entre 100 y 1.000"},
            {"value": "1000_10000", "label": "Entre 1.000 y 10.000"},
            {"value": "over_10000", "label": "Más de 10.000"}
        ]
    },
    
    # ============ SECTION 9: USER INTERACTION (REG + DOC) ============
    "user_interaction_type": {
        "id": "F080",
        "label": "Tipo de interacción con usuarios",
        "section": "interaction",
        "type": "select",
        "required": True,
        "modules": ["classification", "documentation"],
        "options": [
            {"value": "direct", "label": "Interacción directa con usuarios finales (chatbot, asistente)"},
            {"value": "internal", "label": "Solo uso interno por empleados"},
            {"value": "automated", "label": "Funcionamiento automatizado sin interacción humana"},
            {"value": "background", "label": "Procesos en segundo plano"}
        ],
        "classification_impact": True
    },
    "transparency_to_users": {
        "id": "F081",
        "label": "¿Se informa a los usuarios de que interactúan con IA?",
        "section": "interaction",
        "type": "select",
        "modules": ["classification", "documentation"],
        "options": [
            {"value": "always", "label": "Sí, siempre se informa claramente"},
            {"value": "never", "label": "No se informa expresamente"},
            {"value": "depends", "label": "Depende del contexto"}
        ],
        "ai_act_ref": "Art. 50 RIA",
        "classification_impact": True
    },
    "end_user_type": {
        "id": "F082",
        "label": "Tipo de usuarios finales",
        "section": "interaction",
        "type": "select",
        "modules": ["classification", "documentation", "risk"],
        "options": [
            {"value": "non_technical", "label": "Usuarios sin conocimientos técnicos"},
            {"value": "technical", "label": "Usuarios técnicos o especializados"},
            {"value": "automated", "label": "Sistemas automatizados (no humanos)"}
        ]
    },
    
    # ============ SECTION 10: HUMAN OVERSIGHT (DOC + RISK) ============
    "human_oversight_level": {
        "id": "F090",
        "label": "Nivel de supervisión humana",
        "section": "oversight",
        "type": "select",
        "required": True,
        "modules": ["documentation", "risk"],
        "options": [
            {"value": "human_in_loop", "label": "Human-in-the-loop: Humano aprueba cada decisión"},
            {"value": "human_on_loop", "label": "Human-on-the-loop: Humano supervisa pero no aprueba cada decisión"},
            {"value": "human_out_loop", "label": "Human-out-of-the-loop: Sin supervisión humana directa"}
        ],
        "ai_act_ref": "Art. 14 RIA"
    },
    "output_destination": {
        "id": "F091",
        "label": "Destino de los resultados de salida",
        "section": "oversight",
        "type": "select",
        "modules": ["documentation", "classification"],
        "options": [
            {"value": "human_review", "label": "Revisión humana antes de acción"},
            {"value": "direct_action", "label": "Acción directa sin revisión humana"},
            {"value": "recommendation", "label": "Solo recomendación/sugerencia"},
            {"value": "information", "label": "Solo información/análisis"}
        ],
        "classification_impact": True
    },
    
    # ============ SECTION 11: PROVIDER INFORMATION (DOC) ============
    "provider_legal_name": {
        "id": "F100",
        "label": "Razón social del proveedor",
        "section": "provider_info",
        "type": "text",
        "modules": ["documentation"],
        "ai_act_ref": "Anexo IV.2"
    },
    "provider_commercial_name": {
        "id": "F101",
        "label": "Nombre comercial del proveedor",
        "section": "provider_info",
        "type": "text",
        "modules": ["documentation"]
    },
    "provider_address": {
        "id": "F102",
        "label": "Domicilio social del proveedor",
        "section": "provider_info",
        "type": "text",
        "modules": ["documentation"]
    },
    "provider_contact": {
        "id": "F103",
        "label": "Datos de contacto del proveedor",
        "section": "provider_info",
        "type": "text",
        "modules": ["documentation"]
    },
    
    # ============ SECTION 12: MODEL INFORMATION (DOC) ============
    "model_name": {
        "id": "F110",
        "label": "Nombre del modelo de IA",
        "section": "model_info",
        "type": "text",
        "modules": ["inventory", "documentation"]
    },
    "model_provider": {
        "id": "F111",
        "label": "Proveedor del modelo",
        "section": "model_info",
        "type": "text",
        "modules": ["inventory", "documentation"]
    },
    "model_version": {
        "id": "F112",
        "label": "Versión del modelo",
        "section": "model_info",
        "type": "text",
        "modules": ["documentation"]
    },
    "model_architecture": {
        "id": "F113",
        "label": "Arquitectura del modelo",
        "section": "model_info",
        "type": "textarea",
        "modules": ["documentation"],
        "description": "Descripción de la arquitectura técnica del modelo (ej: Transformer, CNN, etc.)"
    },
    "model_input_modalities": {
        "id": "F114",
        "label": "Modalidades de entrada del modelo",
        "section": "model_info",
        "type": "multiselect",
        "modules": ["documentation"],
        "options": [
            {"value": "text", "label": "Texto"},
            {"value": "image", "label": "Imagen"},
            {"value": "audio", "label": "Audio"},
            {"value": "video", "label": "Video"},
            {"value": "structured_data", "label": "Datos estructurados"},
            {"value": "time_series", "label": "Series temporales"}
        ]
    },
    "model_output_modalities": {
        "id": "F115",
        "label": "Modalidades de salida del modelo",
        "section": "model_info",
        "type": "multiselect",
        "modules": ["documentation"],
        "options": [
            {"value": "text", "label": "Texto"},
            {"value": "image", "label": "Imagen"},
            {"value": "audio", "label": "Audio"},
            {"value": "video", "label": "Video"},
            {"value": "classification", "label": "Clasificación"},
            {"value": "prediction", "label": "Predicción numérica"},
            {"value": "recommendation", "label": "Recomendación"}
        ]
    },
    
    # ============ SECTION 13: SYSTEM COMPONENTS (DOC) ============
    "software_components": {
        "id": "F120",
        "label": "Componentes software del sistema",
        "section": "components",
        "type": "component_list",
        "modules": ["documentation"],
        "fields": ["name", "type", "version", "protection_level"]
    },
    "hardware_requirements": {
        "id": "F121",
        "label": "Requisitos de hardware",
        "section": "components",
        "type": "textarea",
        "modules": ["documentation"]
    },
    "external_systems": {
        "id": "F122",
        "label": "Sistemas externos que interoperan",
        "section": "components",
        "type": "component_list",
        "modules": ["documentation"],
        "fields": ["name", "type", "integration_format", "data_exchanged"]
    },
    
    # ============ SECTION 14: RISK LEVEL (REG) ============
    "risk_level": {
        "id": "F130",
        "label": "Nivel de riesgo del sistema",
        "section": "risk_classification",
        "type": "select",
        "modules": ["classification", "documentation", "risk"],
        "options": [
            {"value": "prohibited", "label": "Inaceptable (Prohibido)"},
            {"value": "high", "label": "Alto Riesgo"},
            {"value": "limited", "label": "Riesgo Limitado"},
            {"value": "minimal", "label": "Riesgo Mínimo"}
        ],
        "computed": True,
        "ai_act_ref": "Arts. 5, 6 y Anexo III RIA"
    },
    "risk_justification": {
        "id": "F131",
        "label": "Justificación del nivel de riesgo",
        "section": "risk_classification",
        "type": "textarea",
        "modules": ["classification", "documentation"],
        "computed": True
    },
    "applicable_regulations": {
        "id": "F132",
        "label": "Regulaciones aplicables",
        "section": "risk_classification",
        "type": "multiselect",
        "modules": ["classification", "documentation"],
        "options": [
            {"value": "ai_act", "label": "Reglamento (UE) 2024/1689 (AI Act)"},
            {"value": "gdpr", "label": "Reglamento (UE) 2016/679 (RGPD)"},
            {"value": "iso_42001", "label": "ISO/IEC 42001"},
            {"value": "nist_ai_rmf", "label": "NIST AI RMF"}
        ],
        "computed": True
    },
    "obligations": {
        "id": "F133",
        "label": "Obligaciones aplicables",
        "section": "risk_classification",
        "type": "list",
        "modules": ["classification", "documentation"],
        "computed": True
    },
    
    # ============ SECTION 15: VERSION CONTROL (DOC) ============
    "system_version": {
        "id": "F140",
        "label": "Versión actual del sistema",
        "section": "versioning",
        "type": "text",
        "modules": ["documentation"]
    },
    "version_history": {
        "id": "F141",
        "label": "Historial de versiones",
        "section": "versioning",
        "type": "version_list",
        "modules": ["documentation"],
        "fields": ["version", "date", "changes", "approver"]
    },
    "documentation_version": {
        "id": "F142",
        "label": "Versión de la documentación técnica",
        "section": "versioning",
        "type": "text",
        "modules": ["documentation"]
    },
    
    # ============ SECTION 16: TESTING & VALIDATION (DOC) ============
    "testing_methodology": {
        "id": "F150",
        "label": "Metodología de pruebas",
        "section": "testing",
        "type": "textarea",
        "modules": ["documentation"],
        "ai_act_ref": "Anexo IV.2.f"
    },
    "validation_metrics": {
        "id": "F151",
        "label": "Métricas de validación",
        "section": "testing",
        "type": "metrics_list",
        "modules": ["documentation"],
        "fields": ["name", "description", "threshold", "frequency"]
    },
    "test_datasets": {
        "id": "F152",
        "label": "Conjuntos de datos de prueba",
        "section": "testing",
        "type": "dataset_list",
        "modules": ["documentation"],
        "fields": ["identifier", "description", "size", "purpose"]
    },
    
    # ============ SECTION 17: CYBERSECURITY (DOC + RISK) ============
    "cybersecurity_measures": {
        "id": "F160",
        "label": "Medidas de ciberseguridad",
        "section": "cybersecurity",
        "type": "textarea",
        "modules": ["documentation", "risk"],
        "ai_act_ref": "Art. 15 RIA"
    },
    "vulnerabilities_identified": {
        "id": "F161",
        "label": "Vulnerabilidades identificadas",
        "section": "cybersecurity",
        "type": "vulnerability_list",
        "modules": ["documentation", "risk"],
        "fields": ["description", "severity", "control_applied"]
    },
    
    # ============ SECTION 18: PERFORMANCE (DOC) ============
    "accuracy_level": {
        "id": "F170",
        "label": "Nivel de precisión del sistema",
        "section": "performance",
        "type": "textarea",
        "modules": ["documentation"]
    },
    "robustness_level": {
        "id": "F171",
        "label": "Nivel de solidez del sistema",
        "section": "performance",
        "type": "textarea",
        "modules": ["documentation"]
    },
    "performance_limitations": {
        "id": "F172",
        "label": "Limitaciones de rendimiento conocidas",
        "section": "performance",
        "type": "textarea",
        "modules": ["documentation", "risk"]
    },
    
    # ============ SECTION 19: BIAS & DISCRIMINATION (DOC + RISK) ============
    "bias_detection_measures": {
        "id": "F180",
        "label": "Medidas de detección de sesgos",
        "section": "bias",
        "type": "textarea",
        "modules": ["documentation", "risk"],
        "ai_act_ref": "Art. 10.2.f RIA"
    },
    "bias_mitigation_measures": {
        "id": "F181",
        "label": "Medidas de mitigación de sesgos",
        "section": "bias",
        "type": "textarea",
        "modules": ["documentation", "risk"]
    },
    "discriminatory_effects": {
        "id": "F182",
        "label": "Efectos discriminatorios potenciales",
        "section": "bias",
        "type": "textarea",
        "modules": ["documentation", "risk"]
    },
    
    # ============ SECTION 20: COMPLIANCE (DOC) ============
    "harmonized_standards": {
        "id": "F190",
        "label": "Normas armonizadas aplicadas",
        "section": "compliance",
        "type": "standards_list",
        "modules": ["documentation"],
        "fields": ["identifier", "name", "application_scope"]
    },
    "conformity_declaration": {
        "id": "F191",
        "label": "Declaración de conformidad UE",
        "section": "compliance",
        "type": "document_ref",
        "modules": ["documentation"],
        "ai_act_ref": "Art. 47 RIA"
    },
    "fundamental_rights_assessment": {
        "id": "F192",
        "label": "Evaluación de impacto en derechos fundamentales",
        "section": "compliance",
        "type": "document_ref",
        "modules": ["documentation", "risk"],
        "ai_act_ref": "Art. 27 RIA"
    },
    "eu_registry_entry": {
        "id": "F193",
        "label": "Entrada en el Registro UE",
        "section": "compliance",
        "type": "url",
        "modules": ["documentation"],
        "ai_act_ref": "Art. 49 RIA"
    },
    
    # ============ SECTION 21: POST-MARKET (DOC) ============
    "post_market_surveillance": {
        "id": "F200",
        "label": "Sistema de vigilancia poscomercialización",
        "section": "post_market",
        "type": "textarea",
        "modules": ["documentation"],
        "ai_act_ref": "Art. 72 RIA"
    },
    "maintenance_procedures": {
        "id": "F201",
        "label": "Procedimientos de mantenimiento",
        "section": "post_market",
        "type": "textarea",
        "modules": ["documentation"]
    },
    "system_lifespan": {
        "id": "F202",
        "label": "Vida útil prevista del sistema",
        "section": "post_market",
        "type": "text",
        "modules": ["documentation"]
    }
}

# ============================================================
# SECTION DEFINITIONS - Grouping of fields by module
# ============================================================

SECTIONS = {
    "identification": {
        "name": "Identificación del Sistema",
        "order": 1,
        "icon": "cpu"
    },
    "ownership": {
        "name": "Responsable y Propiedad",
        "order": 2,
        "icon": "user"
    },
    "organizational_scope": {
        "name": "Alcance Organizativo",
        "order": 3,
        "icon": "building"
    },
    "provider_role": {
        "name": "Rol y Desarrollo",
        "order": 4,
        "icon": "briefcase"
    },
    "purpose": {
        "name": "Finalidad y Aplicación",
        "order": 5,
        "icon": "target"
    },
    "technical": {
        "name": "Clasificación Técnica",
        "order": 6,
        "icon": "settings"
    },
    "data": {
        "name": "Características de Datos",
        "order": 7,
        "icon": "database"
    },
    "impact": {
        "name": "Impacto y Afectados",
        "order": 8,
        "icon": "users"
    },
    "interaction": {
        "name": "Interacción con Usuarios",
        "order": 9,
        "icon": "message-circle"
    },
    "oversight": {
        "name": "Supervisión Humana",
        "order": 10,
        "icon": "eye"
    },
    "provider_info": {
        "name": "Información del Proveedor",
        "order": 11,
        "icon": "info"
    },
    "model_info": {
        "name": "Información del Modelo",
        "order": 12,
        "icon": "box"
    },
    "components": {
        "name": "Componentes del Sistema",
        "order": 13,
        "icon": "layers"
    },
    "risk_classification": {
        "name": "Clasificación de Riesgo",
        "order": 14,
        "icon": "alert-triangle"
    },
    "versioning": {
        "name": "Control de Versiones",
        "order": 15,
        "icon": "git-branch"
    },
    "testing": {
        "name": "Pruebas y Validación",
        "order": 16,
        "icon": "check-circle"
    },
    "cybersecurity": {
        "name": "Ciberseguridad",
        "order": 17,
        "icon": "shield"
    },
    "performance": {
        "name": "Rendimiento",
        "order": 18,
        "icon": "activity"
    },
    "bias": {
        "name": "Sesgos y Discriminación",
        "order": 19,
        "icon": "scale"
    },
    "compliance": {
        "name": "Conformidad",
        "order": 20,
        "icon": "file-check"
    },
    "post_market": {
        "name": "Vigilancia Poscomercialización",
        "order": 21,
        "icon": "radar"
    }
}

# ============================================================
# MODULE DEFINITIONS - Which sections belong to each module
# ============================================================

MODULES = {
    "inventory": {
        "name": "Inventario",
        "description": "Registro básico del sistema de IA",
        "icon": "database",
        "required_sections": ["identification", "ownership", "organizational_scope", "provider_role", "purpose", "technical", "impact"],
        "optional_sections": []
    },
    "documentation": {
        "name": "Documentación Técnica",
        "description": "Documentación técnica completa según Anexo IV del RIA",
        "icon": "file-text",
        "required_sections": ["identification", "ownership", "organizational_scope", "provider_role", "purpose", "technical", "data", "impact", "interaction", "oversight", "provider_info", "model_info", "components", "risk_classification", "versioning", "testing", "cybersecurity", "performance", "bias", "compliance", "post_market"],
        "optional_sections": []
    },
    "classification": {
        "name": "Clasificación Regulatoria",
        "description": "Determinación del nivel de riesgo según AI Act",
        "icon": "scale",
        "required_sections": ["identification", "provider_role", "purpose", "data", "impact", "interaction", "risk_classification"],
        "optional_sections": []
    },
    "risk": {
        "name": "Gestión de Riesgos",
        "description": "Evaluación y mitigación de riesgos",
        "icon": "alert-triangle",
        "required_sections": ["identification", "data", "impact", "oversight", "cybersecurity", "performance", "bias"],
        "optional_sections": ["compliance"]
    }
}

def get_fields_for_module(module_name: str) -> Dict[str, Any]:
    """Get all fields that belong to a specific module"""
    return {
        field_id: field_def 
        for field_id, field_def in FIELD_DEFINITIONS.items() 
        if module_name in field_def.get("modules", [])
    }

def get_fields_for_section(section_name: str) -> Dict[str, Any]:
    """Get all fields that belong to a specific section"""
    return {
        field_id: field_def 
        for field_id, field_def in FIELD_DEFINITIONS.items() 
        if field_def.get("section") == section_name
    }

def get_classification_fields() -> Dict[str, Any]:
    """Get fields that impact classification"""
    return {
        field_id: field_def 
        for field_id, field_def in FIELD_DEFINITIONS.items() 
        if field_def.get("classification_impact")
    }
