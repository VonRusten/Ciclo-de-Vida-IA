# ============================================================
# AIGOVOS - UNIFIED AI SYSTEM MODEL v2.0
# ============================================================
# Modelo modular y relacional basado en Minsait_Plantilla_Documentación técnica_1.0
# Estructura: Sistema > Modelos > Datasets > Ensayos > Métricas
# ============================================================

from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from enum import Enum
import uuid

# ============================================================
# ENUMS
# ============================================================

class LifecycleStatus(str, Enum):
    IDEATION = "ideation"
    DEVELOPMENT = "development"
    PILOT = "pilot"
    PRODUCTION = "production"
    RETIRED = "retired"

class AISystemType(str, Enum):
    GENERATIVE = "generative"
    PREDICTIVE = "predictive"
    RULES_BASED = "rules_based"
    HYBRID = "hybrid"

class RiskLevel(str, Enum):
    PROHIBITED = "prohibited"
    HIGH = "high"
    LIMITED = "limited"
    MINIMAL = "minimal"

class MinsaitRole(str, Enum):
    PROVIDER = "provider"
    DEPLOYER = "deployer"
    PROVIDER_DEPLOYER = "provider_deployer"
    IMPORTER = "importer"
    DISTRIBUTOR = "distributor"

class DevelopmentType(str, Enum):
    INTERNAL = "internal"
    EXTERNAL_SUPPORT = "external_support"
    TURNKEY = "turnkey"
    UNDECIDED = "undecided"

class OversightLevel(str, Enum):
    HUMAN_IN_LOOP = "human_in_loop"
    HUMAN_ON_LOOP = "human_on_loop"
    HUMAN_OUT_LOOP = "human_out_loop"

class DatasetPurpose(str, Enum):
    TRAINING = "training"
    VALIDATION = "validation"
    TEST = "test"

class TestPhase(str, Enum):
    CONCEPTION = "conception"
    DESIGN = "design"
    DEVELOPMENT = "development"
    VERIFICATION = "verification"
    DEPLOYMENT = "deployment"
    PRODUCTION = "production"

class DataSourceType(str, Enum):
    PUBLIC = "public"
    PRIVATE = "private"
    CRAWLED = "crawled"
    SYNTHETIC = "synthetic"
    USER_DATA = "user_data"
    OTHER = "other"

class ComponentType(str, Enum):
    AI_MODEL = "ai_model"
    SOFTWARE = "software"
    FIRMWARE = "firmware"
    HARDWARE = "hardware"

class InteractionMechanism(str, Enum):
    API = "api"
    DRIVER = "driver"
    DIRECT = "direct"
    FILE = "file"
    NETWORK = "network"

# ============================================================
# MÉTRICA - Unidad fundamental de medición
# ============================================================
class Metric(BaseModel):
    """Métrica de medición usada en pruebas y validación"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre de la métrica")
    purpose: Optional[str] = Field(None, description="Qué mide y por qué es importante")
    calculation_description: Optional[str] = Field(None, description="Cómo se calcula")
    frequency: Optional[str] = Field(None, description="Frecuencia de control")
    acceptance_threshold: Optional[str] = Field(None, description="Umbral de aceptación")
    actions_on_failure: Optional[str] = Field(None, description="Acciones si no se cumple")
    current_value: Optional[str] = Field(None, description="Valor actual medido")
    last_measured: Optional[str] = Field(None, description="Última fecha de medición")


# ============================================================
# DATASET - Conjunto de datos con procesamiento
# ============================================================
class DataSource(BaseModel):
    """Fuente de datos del dataset"""
    type: DataSourceType = Field(DataSourceType.OTHER, description="Tipo de fuente")
    name: Optional[str] = Field(None, description="Nombre de la fuente")
    url: Optional[str] = Field(None, description="URL de acceso")
    description: Optional[str] = Field(None, description="Descripción de la fuente")
    acquisition_date: Optional[str] = Field(None, description="Fecha de adquisición")
    license: Optional[str] = Field(None, description="Licencia de uso")


class DataProcessing(BaseModel):
    """Procesamiento aplicado al dataset"""
    cleaning_description: Optional[str] = Field(None, description="Limpieza y normalización")
    labeling_techniques: Optional[str] = Field(None, description="Técnicas de etiquetado")
    preprocessing_hypothesis: Optional[str] = Field(None, description="Hipótesis de pretratamiento")
    outlier_treatment: Optional[str] = Field(None, description="Tratamiento de datos atípicos")
    bias_detection_measures: Optional[str] = Field(None, description="Medidas de detección de sesgos")


class Dataset(BaseModel):
    """Conjunto de datos usado para entrenamiento, validación o prueba"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre del dataset")
    purpose: DatasetPurpose = Field(..., description="Entrenamiento, Validación o Prueba")
    
    # Características
    modalities: List[str] = Field(default_factory=list, description="Modalidades: texto, imagen, audio, video")
    size: Optional[str] = Field(None, description="Tamaño del dataset")
    content_types: List[str] = Field(default_factory=list, description="Tipos de contenido")
    language_characteristics: Optional[str] = Field(None, description="Idiomas incluidos")
    other_characteristics: Optional[str] = Field(None, description="Otras características relevantes")
    
    # Fuentes
    sources: List[DataSource] = Field(default_factory=list, description="Fuentes de datos")
    
    # Procesamiento
    processing: Optional[DataProcessing] = Field(None, description="Procesamiento aplicado")
    
    # Metadata
    last_acquisition_date: Optional[str] = Field(None, description="Última fecha de adquisición")
    continuous_training: bool = Field(False, description="¿Se usa para entrenamiento continuo?")
    version: Optional[str] = Field(None, description="Versión del dataset")
    comments: Optional[str] = Field(None, description="Comentarios adicionales")


# ============================================================
# ENSAYO/PRUEBA - Vinculado a datasets y métricas
# ============================================================
class Test(BaseModel):
    """Ensayo o prueba realizada sobre el sistema o modelo"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre del ensayo")
    
    # Temporalidad
    start_date: Optional[str] = Field(None, description="Fecha de inicio")
    end_date: Optional[str] = Field(None, description="Fecha de fin")
    
    # Contexto
    system_version: Optional[str] = Field(None, description="Versión del sistema probado")
    phase: Optional[TestPhase] = Field(None, description="Fase del ciclo de vida")
    
    # Datasets utilizados (referencias por ID)
    dataset_ids: List[str] = Field(default_factory=list, description="IDs de datasets utilizados")
    
    # Descripción
    functional_description: Optional[str] = Field(None, description="Objetivo, alcance, componentes probados")
    coverage_percentage: Optional[str] = Field(None, description="Porcentaje de cobertura")
    domains_tested: List[str] = Field(default_factory=list, description="Dominios: precisión, solidez, ciberseguridad, sesgos")
    
    # Participantes
    roles_involved: List[str] = Field(default_factory=list, description="Roles que participaron")
    
    # Métricas utilizadas (referencias por ID)
    metric_ids: List[str] = Field(default_factory=list, description="IDs de métricas medidas")
    
    # Resultados
    result: Optional[str] = Field(None, description="Resultado del ensayo")
    decision: Optional[str] = Field(None, description="Decisión tomada tras el ensayo")
    report_reference: Optional[str] = Field(None, description="Referencia al informe")
    approver: Optional[str] = Field(None, description="Responsable que aprobó")


# ============================================================
# MODELO DE IA - Con datasets y métricas relacionados
# ============================================================
class TrainingResources(BaseModel):
    """Recursos utilizados en el entrenamiento"""
    training_time: Optional[str] = Field(None, description="Tiempo de entrenamiento")
    compute_amount: Optional[str] = Field(None, description="Cantidad de cómputo")
    compute_methodology: Optional[str] = Field(None, description="Metodología de medición")
    energy_consumption: Optional[str] = Field(None, description="Consumo energético")
    energy_methodology: Optional[str] = Field(None, description="Metodología de medición energía")
    inference_compute: Optional[str] = Field(None, description="Cómputo de referencia inferencia")


class AIModel(BaseModel):
    """Modelo de IA integrado en el sistema"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre del modelo")
    
    # Identificación del proveedor
    provider: Optional[str] = Field(None, description="Proveedor del modelo")
    provider_legal_name: Optional[str] = Field(None, description="Razón social del proveedor")
    authenticity_evidence: Optional[str] = Field(None, description="Evidencia de autenticidad (hash, URL)")
    
    # Versiones y fechas
    version: Optional[str] = Field(None, description="Versión del modelo")
    release_date: Optional[str] = Field(None, description="Fecha de lanzamiento")
    eu_release_date: Optional[str] = Field(None, description="Fecha de lanzamiento en UE")
    incorporation_date: Optional[str] = Field(None, description="Fecha de incorporación al sistema")
    
    # Arquitectura
    architecture: Optional[str] = Field(None, description="Arquitectura (ej: Transformer)")
    design_specs: Optional[str] = Field(None, description="Especificaciones de diseño")
    dependencies: List[str] = Field(default_factory=list, description="Modelos base o dependencias")
    
    # Modalidades
    input_modalities: List[str] = Field(default_factory=list, description="Modalidades de entrada")
    max_input_size: Optional[str] = Field(None, description="Tamaño máximo de entrada")
    output_modalities: List[str] = Field(default_factory=list, description="Modalidades de salida")
    max_output_size: Optional[str] = Field(None, description="Tamaño máximo de salida")
    
    # Parámetros
    total_parameters: Optional[str] = Field(None, description="Número total de parámetros")
    parameter_range: Optional[str] = Field(None, description="Rango de parámetros")
    
    # Distribución y licencia
    distribution_channels: List[str] = Field(default_factory=list, description="Canales de distribución")
    access_url: Optional[str] = Field(None, description="URL de acceso")
    license: Optional[str] = Field(None, description="Licencia")
    acceptable_use_policy: Optional[str] = Field(None, description="Política de uso aceptable")
    
    # Uso
    intended_purposes: List[str] = Field(default_factory=list, description="Finalidades previstas")
    restricted_uses: List[str] = Field(default_factory=list, description="Usos restringidos/prohibidos")
    hardware_required: Optional[str] = Field(None, description="Hardware requerido")
    software_required: Optional[str] = Field(None, description="Software requerido")
    
    # Entrenamiento
    training_specs: Optional[str] = Field(None, description="Especificaciones de entrenamiento")
    training_justification: Optional[str] = Field(None, description="Justificación decisiones de diseño")
    training_resources: Optional[TrainingResources] = Field(None, description="Recursos de entrenamiento")
    
    # Datasets relacionados (IDs)
    dataset_ids: List[str] = Field(default_factory=list, description="IDs de datasets utilizados")
    
    # Hitos del desarrollo
    development_completion_date: Optional[str] = Field(None)
    development_approver: Optional[str] = Field(None)
    testing_completion_date: Optional[str] = Field(None)
    testing_approver: Optional[str] = Field(None)
    deployment_date: Optional[str] = Field(None)
    deployment_approver: Optional[str] = Field(None)


# ============================================================
# COMPONENTES SOFTWARE/FIRMWARE
# ============================================================
class SoftwareComponent(BaseModel):
    """Componente software o firmware del sistema"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre del componente")
    type: Optional[str] = Field(None, description="Software o Firmware")
    version: Optional[str] = Field(None, description="Versión")
    protection_level: Optional[str] = Field(None, description="Nivel de protección (ej: ENS)")
    description: Optional[str] = Field(None, description="Funcionalidad")
    incorporation_date: Optional[str] = Field(None, description="Fecha de incorporación")
    last_update_date: Optional[str] = Field(None, description="Última actualización")
    related_hardware_id: Optional[str] = Field(None, description="ID del hardware relacionado (para firmware)")


# ============================================================
# COMPONENTES HARDWARE
# ============================================================
class HardwareRequirements(BaseModel):
    """Requisitos de hardware"""
    compute_resources: Optional[str] = Field(None, description="Recursos de cómputo (SO, procesadores)")
    ram_cache: Optional[str] = Field(None, description="RAM y caché")
    storage: Optional[str] = Field(None, description="Almacenamiento secundario")
    network: Optional[str] = Field(None, description="Características de red")


class HardwareComponent(BaseModel):
    """Componente hardware del sistema"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre del componente")
    description: Optional[str] = Field(None, description="Características físicas")
    protection_level: Optional[str] = Field(None, description="Nivel de protección")
    role_in_architecture: Optional[str] = Field(None, description="Rol en la arquitectura de IA")
    requirements: Optional[HardwareRequirements] = Field(None, description="Requisitos")
    configuration_recommendations: Optional[str] = Field(None, description="Recomendaciones de configuración")
    lifespan: Optional[str] = Field(None, description="Vida útil prevista")
    maintenance_frequency: Optional[str] = Field(None, description="Frecuencia de mantenimiento")


# ============================================================
# SISTEMAS EXTERNOS (Interoperables)
# ============================================================
class ExternalSystem(BaseModel):
    """Sistema externo que interopera con el sistema de IA"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre del sistema")
    type: Optional[str] = Field(None, description="Tipo: software o hardware")
    protection_level: Optional[str] = Field(None, description="Nivel de protección")
    
    # Interoperabilidad
    integration_format: Optional[str] = Field(None, description="Formato de integración")
    interaction_mechanism: Optional[InteractionMechanism] = Field(None, description="Mecanismo de interacción")
    communication_channel: Optional[str] = Field(None, description="Canal de comunicación")
    data_format: Optional[str] = Field(None, description="Formato de información")
    data_types_exchanged: Optional[str] = Field(None, description="Tipos de datos intercambiados")
    
    # Ubicación y gestión
    location: Optional[str] = Field(None, description="Ubicación (contexto computacional, servicio externo)")
    service_management: Optional[str] = Field(None, description="Gestión (propio, tercero, SaaS)")
    generates_inputs: bool = Field(False, description="¿Genera entradas para el sistema IA?")
    data_source_identifier: Optional[str] = Field(None, description="Identificador si es fuente de datos")


# ============================================================
# VULNERABILIDAD Y CONTROL
# ============================================================
class Vulnerability(BaseModel):
    """Vulnerabilidad identificada y control aplicado"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    type: str = Field(..., description="Tipo de vulnerabilidad")
    description: Optional[str] = Field(None, description="Descripción de la vulnerabilidad")
    severity: Optional[str] = Field(None, description="Severidad: alta, media, baja")
    control_applied: Optional[str] = Field(None, description="Control aplicado")
    control_effectiveness: Optional[str] = Field(None, description="Efectividad del control")
    detection_date: Optional[str] = Field(None, description="Fecha de detección")
    resolution_date: Optional[str] = Field(None, description="Fecha de resolución")
    related_metric_ids: List[str] = Field(default_factory=list, description="IDs de métricas de seguimiento")


# ============================================================
# NORMA ARMONIZADA
# ============================================================
class HarmonizedStandard(BaseModel):
    """Norma armonizada o estándar aplicado"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = Field(..., description="Nombre de la norma (ej: ISO/IEC 42001)")
    application_phase: Optional[str] = Field(None, description="Fase de aplicación")
    purpose: Optional[str] = Field(None, description="Propósito de la aplicación")
    certification_obtained: bool = Field(False, description="¿Se obtuvo certificación?")
    official_journal_url: Optional[str] = Field(None, description="Enlace al Diario Oficial UE")
    certification_date: Optional[str] = Field(None, description="Fecha de certificación")
    expiry_date: Optional[str] = Field(None, description="Fecha de caducidad")


# ============================================================
# VERSIÓN DEL SISTEMA
# ============================================================
class SystemVersion(BaseModel):
    """Registro de versión del sistema"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    version: str = Field(..., description="Número de versión")
    
    # Hitos
    development_completion_date: Optional[str] = Field(None)
    development_approver: Optional[str] = Field(None)
    testing_completion_date: Optional[str] = Field(None)
    testing_approver: Optional[str] = Field(None)
    deployment_date: Optional[str] = Field(None)
    deployment_approver: Optional[str] = Field(None)
    documentation_version: Optional[str] = Field(None)
    documentation_approver: Optional[str] = Field(None)
    
    # Cambios (para versiones posteriores a la inicial)
    changes: List[Dict[str, str]] = Field(default_factory=list, description="Cambios aplicados")


# ============================================================
# MODELO PRINCIPAL: AI SYSTEM
# ============================================================
class AISystemBase(BaseModel):
    """
    Sistema de IA unificado - Modelo principal
    Contiene todas las entidades relacionadas de forma modular
    """
    
    # ========== IDENTIFICACIÓN (Inventario) ==========
    system_name: str = Field(..., description="Nombre del Sistema de IA")
    system_description: str = Field(..., description="Descripción del sistema")
    unique_identifier: Optional[str] = Field(None, description="Identificador único")
    
    # ========== RESPONSABLES (Inventario) ==========
    owner_name: Optional[str] = Field(None, description="Responsable del sistema")
    owner_email: Optional[EmailStr] = Field(None, description="Email del responsable")
    responsible_unit: Optional[str] = Field(None, description="Unidad organizativa responsable")
    
    # ========== ALCANCE ORGANIZATIVO (Inventario) ==========
    organization_scope: Optional[str] = Field(None, description="Alcance organizativo")
    geographic_scope: List[str] = Field(default_factory=list, description="Alcance geográfico")
    legal_entity: Optional[str] = Field(None, description="Entidad Legal")
    business_process: Optional[str] = Field(None, description="Proceso de Negocio")
    
    # ========== ROL Y DESARROLLO (Inventario + Clasificación) ==========
    minsait_role: Optional[MinsaitRole] = Field(None, description="Rol respecto al sistema")
    is_third_party: bool = Field(False, description="¿Producto de terceros?")
    development_type: Optional[DevelopmentType] = Field(None, description="Tipo de desarrollo")
    
    # ========== FINALIDAD PREVISTA (Inventario + Doc Técnica) ==========
    intended_purpose: str = Field(..., description="Finalidad prevista del sistema")
    primary_objectives: List[str] = Field(default_factory=list, description="Objetivos principales")
    application_domain: Optional[str] = Field(None, description="Ámbito de aplicación")
    
    # ========== CONTEXTO DE UTILIZACIÓN (Doc Técnica) ==========
    output_destination: Optional[str] = Field(None, description="Destino de resultados")
    main_users: List[str] = Field(default_factory=list, description="Usuarios principales")
    potential_user_count: Optional[str] = Field(None, description="Número potencial de usuarios")
    user_interaction_type: Optional[str] = Field(None, description="Tipo de interacción")
    
    # ========== CONDICIONES DE USO (Doc Técnica) ==========
    basic_requirements: Optional[str] = Field(None, description="Requisitos técnicos básicos")
    human_oversight_required: bool = Field(False, description="¿Requiere supervisión humana?")
    human_oversight_level: Optional[OversightLevel] = Field(None, description="Nivel de supervisión")
    legal_ethical_restrictions: Optional[str] = Field(None, description="Restricciones legales/éticas")
    main_limitations: Optional[str] = Field(None, description="Limitaciones principales")
    
    # ========== CLASIFICACIÓN TÉCNICA (Inventario) ==========
    ai_system_type: AISystemType = Field(AISystemType.GENERATIVE, description="Tipo de sistema de IA")
    is_generative_content: List[str] = Field(default_factory=list, description="Tipos de contenido generativo")
    lifecycle_status: LifecycleStatus = Field(LifecycleStatus.IDEATION, description="Estado del ciclo de vida")
    
    # ========== DATOS DE ENTRADA (Inventario + Doc Técnica) ==========
    data_input_types: List[str] = Field(default_factory=list, description="Tipos de datos de entrada")
    data_sources: List[str] = Field(default_factory=list, description="Origen de los datos")
    
    # ========== SUJETOS AFECTADOS (Inventario + Clasificación) ==========
    affected_groups: List[str] = Field(default_factory=list, description="Grupos afectados")
    
    # ========== PROVEEDOR (Doc Técnica) ==========
    provider_legal_name: Optional[str] = Field(None, description="Razón social del proveedor")
    provider_commercial_name: Optional[str] = Field(None, description="Nombre comercial")
    provider_address: Optional[str] = Field(None, description="Domicilio social")
    provider_contact: Optional[str] = Field(None, description="Contacto del proveedor")
    authorized_representative_name: Optional[str] = Field(None, description="Representante autorizado UE")
    authorized_representative_contact: Optional[str] = Field(None, description="Contacto representante")
    
    # ========== ENTIDADES MODULARES ==========
    # Modelos de IA
    ai_models: List[AIModel] = Field(default_factory=list, description="Modelos de IA")
    
    # Datasets
    datasets: List[Dataset] = Field(default_factory=list, description="Conjuntos de datos")
    
    # Métricas
    metrics: List[Metric] = Field(default_factory=list, description="Métricas de medición")
    
    # Ensayos/Pruebas
    tests: List[Test] = Field(default_factory=list, description="Ensayos y pruebas")
    
    # Componentes internos
    software_components: List[SoftwareComponent] = Field(default_factory=list, description="Componentes software/firmware")
    hardware_components: List[HardwareComponent] = Field(default_factory=list, description="Componentes hardware")
    
    # Sistemas externos
    external_systems: List[ExternalSystem] = Field(default_factory=list, description="Sistemas externos")
    
    # Vulnerabilidades
    vulnerabilities: List[Vulnerability] = Field(default_factory=list, description="Vulnerabilidades y controles")
    
    # Normas
    harmonized_standards: List[HarmonizedStandard] = Field(default_factory=list, description="Normas aplicadas")
    
    # Versiones
    system_versions: List[SystemVersion] = Field(default_factory=list, description="Historial de versiones")
    current_version: Optional[str] = Field(None, description="Versión actual")
    
    # ========== CLASIFICACIÓN REGULATORIA (Clasificación) ==========
    risk_level: Optional[RiskLevel] = Field(None, description="Nivel de riesgo")
    risk_justification: Optional[str] = Field(None, description="Justificación del nivel")
    applicable_regulations: List[str] = Field(default_factory=list)
    obligations: List[str] = Field(default_factory=list)
    risk_flags: List[str] = Field(default_factory=list)
    legal_review_required: bool = Field(False)
    exception_applicable: bool = Field(False)
    exception_conditions: List[str] = Field(default_factory=list)
    
    # ========== MÉTODOS DE DESARROLLO (Doc Técnica) ==========
    ai_selection_process: Optional[str] = Field(None, description="Proceso de selección de IA")
    learning_method: Optional[str] = Field(None, description="Método de aprendizaje")
    learning_justification: Optional[str] = Field(None, description="Justificación del método")
    development_methodology: Optional[str] = Field(None, description="Metodología de desarrollo")
    technology_model: Optional[str] = Field(None, description="Modelo tecnológico")
    
    # ========== ARQUITECTURA (Doc Técnica) ==========
    system_architecture: Optional[str] = Field(None, description="Descripción de la arquitectura")
    
    # ========== RENDIMIENTO (Doc Técnica) ==========
    accuracy_level: Optional[str] = Field(None, description="Nivel de precisión")
    robustness_level: Optional[str] = Field(None, description="Nivel de solidez")
    performance_limitations: Optional[str] = Field(None, description="Limitaciones conocidas")
    foreseeable_misuse: Optional[str] = Field(None, description="Usos indebidos previsibles")
    
    # ========== SESGOS (Doc Técnica) ==========
    bias_detection_measures: Optional[str] = Field(None, description="Medidas de detección de sesgos")
    bias_mitigation_measures: Optional[str] = Field(None, description="Medidas de mitigación")
    discriminatory_effects: Optional[str] = Field(None, description="Efectos discriminatorios potenciales")
    
    # ========== CIBERSEGURIDAD (Doc Técnica) ==========
    cybersecurity_plan: Optional[str] = Field(None, description="Plan de ciberseguridad")
    cybersecurity_scope: Optional[str] = Field(None, description="Alcance del plan")
    
    # ========== SUPERVISIÓN HUMANA (Doc Técnica) ==========
    human_oversight_technical_measures: Optional[str] = Field(None, description="Medidas técnicas de supervisión")
    human_oversight_organizational_measures: Optional[str] = Field(None, description="Medidas organizativas")
    logging_configuration: Optional[str] = Field(None, description="Configuración de archivos de registro")
    
    # ========== CONFORMIDAD (Doc Técnica) ==========
    conformity_declaration_place: Optional[str] = Field(None)
    conformity_declaration_date: Optional[str] = Field(None)
    conformity_declaration_signer: Optional[str] = Field(None)
    conformity_declaration_link: Optional[str] = Field(None)
    fundamental_rights_assessment: Optional[str] = Field(None)
    eu_registry_entry: Optional[str] = Field(None)
    
    # ========== VIGILANCIA POSCOMERCIALIZACIÓN (Doc Técnica) ==========
    post_market_surveillance: Optional[str] = Field(None)
    surveillance_plan: Optional[str] = Field(None)
    
    # ========== VIDA ÚTIL Y MANTENIMIENTO (Doc Técnica) ==========
    system_lifespan: Optional[str] = Field(None)
    hardware_maintenance: Optional[str] = Field(None)
    software_updates: Optional[str] = Field(None)
    
    # ========== INSTRUCCIONES DE USO (Doc Técnica) ==========
    user_instructions_reference: Optional[str] = Field(None)
    usage_conditions: Optional[str] = Field(None)


class AISystemCreate(AISystemBase):
    """Model for creating a new AI system (Inventory stage)"""
    pass


class AISystem(AISystemBase):
    """Full AI System model with system fields"""
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    organization_id: str
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    # Classification metadata
    classification_completed: bool = False
    classification_date: Optional[datetime] = None
    classification_by: Optional[str] = None
    
    # Documentation metadata
    documentation_completed: bool = False
    documentation_date: Optional[datetime] = None
    documentation_by: Optional[str] = None
    
    # Questionnaire answers (stored for audit)
    questionnaire_answers: List[Dict[str, Any]] = Field(default_factory=list)


class AISystemUpdate(BaseModel):
    """Model for partial updates - all fields optional"""
    system_name: Optional[str] = None
    system_description: Optional[str] = None
    # ... (all other fields as Optional)
    # For brevity, use **kwargs in the actual update


def serialize_ai_system(doc: dict) -> dict:
    """Serialize a MongoDB document to a clean dict for API response."""
    if doc is None:
        return None
    
    # Remove _id
    if '_id' in doc:
        del doc['_id']
    
    # Convert datetime fields to ISO strings
    datetime_fields = ['created_at', 'updated_at', 'classification_date', 'documentation_date']
    for field in datetime_fields:
        if field in doc and doc[field] is not None:
            if hasattr(doc[field], 'isoformat'):
                doc[field] = doc[field].isoformat()
    
    # Handle nested lists - remove any _id from nested documents
    list_fields = [
        'ai_models', 'datasets', 'metrics', 'tests',
        'software_components', 'hardware_components', 'external_systems',
        'vulnerabilities', 'harmonized_standards', 'system_versions',
        'questionnaire_answers'
    ]
    
    for list_field in list_fields:
        if list_field in doc and isinstance(doc[list_field], list):
            for item in doc[list_field]:
                if isinstance(item, dict):
                    if '_id' in item:
                        del item['_id']
                    # Handle nested objects
                    for key, value in item.items():
                        if isinstance(value, dict) and '_id' in value:
                            del value['_id']
                        elif isinstance(value, list):
                            for nested in value:
                                if isinstance(nested, dict) and '_id' in nested:
                                    del nested['_id']
    
    return doc
