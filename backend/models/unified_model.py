# ============================================================
# AIGOVOS - UNIFIED AI SYSTEM MODEL
# ============================================================
# Single source of truth for all AI system data across modules:
# - Inventory: Basic registration
# - Classification: Regulatory risk determination
# - Technical Documentation: Complete AI Act Annex IV documentation
# - Risk Assessment: Risk analysis
# ============================================================

from pydantic import BaseModel, Field, ConfigDict, EmailStr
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

# ============================================================
# NESTED MODELS
# ============================================================

class VersionRecord(BaseModel):
    """Version history record"""
    version: str
    date: Optional[str] = None
    changes: Optional[str] = None
    approver: Optional[str] = None

class SoftwareComponent(BaseModel):
    """Software/firmware component"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str
    type: Optional[str] = None
    version: Optional[str] = None
    protection_level: Optional[str] = None
    incorporation_date: Optional[str] = None

class HardwareComponent(BaseModel):
    """Hardware component"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str
    description: Optional[str] = None
    function: Optional[str] = None
    protection_level: Optional[str] = None
    compute_requirements: Optional[str] = None
    storage_requirements: Optional[str] = None
    network_requirements: Optional[str] = None

class ExternalSystem(BaseModel):
    """External system that interoperates with the AI system"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str
    type: Optional[str] = None
    integration_format: Optional[str] = None
    interaction_mechanism: Optional[str] = None
    data_exchanged: Optional[str] = None

class AIModel(BaseModel):
    """AI Model information"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str
    provider: Optional[str] = None
    provider_legal_name: Optional[str] = None
    version: Optional[str] = None
    release_date: Optional[str] = None
    eu_release_date: Optional[str] = None
    architecture: Optional[str] = None
    design_specs: Optional[str] = None
    input_modalities: List[str] = []
    output_modalities: List[str] = []
    model_size: Optional[str] = None
    distribution_channels: Optional[str] = None
    license: Optional[str] = None
    acceptable_use_policy: Optional[str] = None
    intended_purposes: Optional[str] = None
    hardware_required: Optional[str] = None
    software_required: Optional[str] = None
    training_specs: Optional[str] = None
    training_time: Optional[str] = None
    training_compute: Optional[str] = None
    energy_consumption: Optional[str] = None

class Dataset(BaseModel):
    """Dataset information"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: Optional[str] = None
    purpose: Optional[str] = None  # training, validation, test
    modality: List[str] = []
    size: Optional[str] = None
    description: Optional[str] = None
    source_type: Optional[str] = None
    acquisition_date: Optional[str] = None

class ValidationMetric(BaseModel):
    """Validation metric"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str
    description: Optional[str] = None
    threshold: Optional[str] = None
    frequency: Optional[str] = None
    actions: Optional[str] = None

class TestRecord(BaseModel):
    """Test/validation record"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    system_version: Optional[str] = None
    phase: Optional[str] = None
    dataset_id: Optional[str] = None
    description: Optional[str] = None
    roles_involved: List[str] = []
    metrics: List[str] = []
    result: Optional[str] = None

class Vulnerability(BaseModel):
    """Identified vulnerability"""
    identifier: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    description: str
    severity: Optional[str] = None
    control_applied: Optional[str] = None

class HarmonizedStandard(BaseModel):
    """Applied harmonized standard"""
    identifier: str
    name: str
    application_scope: Optional[str] = None
    certification: Optional[str] = None
    link: Optional[str] = None

# ============================================================
# MAIN UNIFIED MODEL
# ============================================================

class AISystemBase(BaseModel):
    """
    Unified AI System model - Single source of truth
    All modules (Inventory, Classification, Documentation, Risk) share this model.
    """
    
    # ========== SECTION 1: IDENTIFICATION (Required for Inventory) ==========
    system_name: str = Field(..., description="Nombre del Sistema de IA")
    system_description: str = Field(..., description="Descripción del sistema")
    
    # ========== SECTION 2: OWNERSHIP (Required for Inventory) ==========
    owner_name: Optional[str] = Field(None, description="Responsable del sistema")
    owner_email: Optional[EmailStr] = Field(None, description="Email del responsable")
    responsible_unit: Optional[str] = Field(None, description="Unidad organizativa responsable")
    
    # ========== SECTION 3: ORGANIZATIONAL SCOPE (Required for Inventory) ==========
    organization_scope: Optional[str] = Field(None, description="Alcance organizativo")
    geographic_scope: List[str] = Field(default_factory=list, description="Alcance geográfico")
    legal_entity: Optional[str] = Field(None, description="Entidad Legal")
    business_process: Optional[str] = Field(None, description="Proceso de Negocio")
    
    # ========== SECTION 4: ROLE & DEVELOPMENT (Inventory + Classification) ==========
    minsait_role: Optional[MinsaitRole] = Field(None, description="Rol respecto al sistema")
    is_third_party: bool = Field(False, description="¿Producto de terceros?")
    development_type: Optional[DevelopmentType] = Field(None, description="Tipo de desarrollo")
    
    # ========== SECTION 5: PURPOSE & APPLICATION (Inventory + Classification) ==========
    intended_purpose: str = Field(..., description="Finalidad prevista del sistema")
    primary_objectives: List[str] = Field(default_factory=list, description="Objetivos principales")
    application_domain: Optional[str] = Field(None, description="Ámbito de aplicación")
    
    # ========== SECTION 6: TECHNICAL CLASSIFICATION (Inventory) ==========
    ai_system_type: AISystemType = Field(AISystemType.GENERATIVE, description="Tipo de sistema de IA")
    is_generative_content: List[str] = Field(default_factory=list, description="Tipos de contenido generativo")
    lifecycle_status: LifecycleStatus = Field(LifecycleStatus.IDEATION, description="Estado del ciclo de vida")
    
    # ========== SECTION 7: DATA CHARACTERISTICS (Classification + Documentation) ==========
    data_input_types: List[str] = Field(default_factory=list, description="Tipos de datos de entrada")
    data_sources: List[str] = Field(default_factory=list, description="Origen de los datos")
    
    # ========== SECTION 8: AFFECTED SUBJECTS (Inventory + Classification) ==========
    affected_groups: List[str] = Field(default_factory=list, description="Grupos afectados")
    potential_user_count: Optional[str] = Field(None, description="Número potencial de usuarios")
    
    # ========== SECTION 9: USER INTERACTION (Classification + Documentation) ==========
    user_interaction_type: Optional[str] = Field(None, description="Tipo de interacción")
    transparency_to_users: Optional[str] = Field(None, description="Transparencia a usuarios")
    end_user_type: Optional[str] = Field(None, description="Tipo de usuarios finales")
    
    # ========== SECTION 10: HUMAN OVERSIGHT (Documentation + Risk) ==========
    human_oversight_level: Optional[OversightLevel] = Field(None, description="Nivel de supervisión humana")
    output_destination: Optional[str] = Field(None, description="Destino de resultados")
    
    # ========== SECTION 11: PROVIDER INFORMATION (Documentation) ==========
    provider_legal_name: Optional[str] = Field(None, description="Razón social del proveedor")
    provider_commercial_name: Optional[str] = Field(None, description="Nombre comercial")
    provider_address: Optional[str] = Field(None, description="Domicilio social")
    provider_contact: Optional[str] = Field(None, description="Contacto del proveedor")
    authorized_representative_name: Optional[str] = Field(None, description="Representante autorizado (si fuera UE)")
    authorized_representative_contact: Optional[str] = Field(None, description="Contacto representante")
    
    # ========== SECTION 12: MODEL INFORMATION (Documentation) ==========
    ai_models: List[AIModel] = Field(default_factory=list, description="Modelos de IA")
    
    # ========== SECTION 13: SYSTEM COMPONENTS (Documentation) ==========
    software_components: List[SoftwareComponent] = Field(default_factory=list)
    hardware_components: List[HardwareComponent] = Field(default_factory=list)
    external_systems: List[ExternalSystem] = Field(default_factory=list)
    
    # ========== SECTION 14: RISK CLASSIFICATION (Classification - Computed) ==========
    risk_level: Optional[RiskLevel] = Field(None, description="Nivel de riesgo")
    risk_justification: Optional[str] = Field(None, description="Justificación del nivel")
    applicable_regulations: List[str] = Field(default_factory=list)
    obligations: List[str] = Field(default_factory=list)
    risk_flags: List[str] = Field(default_factory=list)
    legal_review_required: bool = Field(False)
    exception_applicable: bool = Field(False)
    
    # ========== SECTION 15: VERSION CONTROL (Documentation) ==========
    system_version: Optional[str] = Field(None, description="Versión del sistema")
    version_history: List[VersionRecord] = Field(default_factory=list)
    documentation_version: Optional[str] = Field(None, description="Versión de la documentación")
    
    # ========== SECTION 16: TESTING & VALIDATION (Documentation) ==========
    testing_methodology: Optional[str] = Field(None)
    validation_metrics: List[ValidationMetric] = Field(default_factory=list)
    test_datasets: List[Dataset] = Field(default_factory=list)
    test_records: List[TestRecord] = Field(default_factory=list)
    
    # ========== SECTION 17: CYBERSECURITY (Documentation + Risk) ==========
    cybersecurity_plan: Optional[str] = Field(None)
    cybersecurity_measures: Optional[str] = Field(None)
    vulnerabilities: List[Vulnerability] = Field(default_factory=list)
    
    # ========== SECTION 18: PERFORMANCE (Documentation) ==========
    accuracy_level: Optional[str] = Field(None)
    robustness_level: Optional[str] = Field(None)
    performance_limitations: Optional[str] = Field(None)
    foreseeable_misuse: Optional[str] = Field(None)
    
    # ========== SECTION 19: BIAS & DISCRIMINATION (Documentation + Risk) ==========
    bias_detection_measures: Optional[str] = Field(None)
    bias_mitigation_measures: Optional[str] = Field(None)
    discriminatory_effects: Optional[str] = Field(None)
    
    # ========== SECTION 20: COMPLIANCE (Documentation) ==========
    harmonized_standards: List[HarmonizedStandard] = Field(default_factory=list)
    conformity_declaration_place: Optional[str] = Field(None)
    conformity_declaration_date: Optional[str] = Field(None)
    conformity_declaration_signer: Optional[str] = Field(None)
    conformity_declaration_link: Optional[str] = Field(None)
    fundamental_rights_assessment: Optional[str] = Field(None)
    eu_registry_entry: Optional[str] = Field(None)
    
    # ========== SECTION 21: POST-MARKET SURVEILLANCE (Documentation) ==========
    post_market_surveillance: Optional[str] = Field(None)
    maintenance_procedures: Optional[str] = Field(None)
    system_lifespan: Optional[str] = Field(None)
    
    # ========== SECTION 22: USER INSTRUCTIONS (Documentation) ==========
    user_instructions_reference: Optional[str] = Field(None)
    usage_conditions: Optional[str] = Field(None)
    legal_ethical_restrictions: Optional[str] = Field(None)
    main_limitations: Optional[str] = Field(None)


class AISystemCreate(AISystemBase):
    """Model for creating a new AI system (Inventory stage)"""
    pass


class AISystem(AISystemBase):
    """Full AI System model with system fields"""
    model_config = ConfigDict(extra="ignore")
    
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
    """Model for partial updates to AI System"""
    # All fields optional for partial updates
    system_name: Optional[str] = None
    system_description: Optional[str] = None
    owner_name: Optional[str] = None
    owner_email: Optional[EmailStr] = None
    responsible_unit: Optional[str] = None
    organization_scope: Optional[str] = None
    geographic_scope: Optional[List[str]] = None
    legal_entity: Optional[str] = None
    business_process: Optional[str] = None
    minsait_role: Optional[MinsaitRole] = None
    is_third_party: Optional[bool] = None
    development_type: Optional[DevelopmentType] = None
    intended_purpose: Optional[str] = None
    primary_objectives: Optional[List[str]] = None
    application_domain: Optional[str] = None
    ai_system_type: Optional[AISystemType] = None
    is_generative_content: Optional[List[str]] = None
    lifecycle_status: Optional[LifecycleStatus] = None
    data_input_types: Optional[List[str]] = None
    data_sources: Optional[List[str]] = None
    affected_groups: Optional[List[str]] = None
    potential_user_count: Optional[str] = None
    user_interaction_type: Optional[str] = None
    transparency_to_users: Optional[str] = None
    end_user_type: Optional[str] = None
    human_oversight_level: Optional[OversightLevel] = None
    output_destination: Optional[str] = None
    provider_legal_name: Optional[str] = None
    provider_commercial_name: Optional[str] = None
    provider_address: Optional[str] = None
    provider_contact: Optional[str] = None
    authorized_representative_name: Optional[str] = None
    authorized_representative_contact: Optional[str] = None
    ai_models: Optional[List[AIModel]] = None
    software_components: Optional[List[SoftwareComponent]] = None
    hardware_components: Optional[List[HardwareComponent]] = None
    external_systems: Optional[List[ExternalSystem]] = None
    risk_level: Optional[RiskLevel] = None
    risk_justification: Optional[str] = None
    applicable_regulations: Optional[List[str]] = None
    obligations: Optional[List[str]] = None
    risk_flags: Optional[List[str]] = None
    legal_review_required: Optional[bool] = None
    exception_applicable: Optional[bool] = None
    system_version: Optional[str] = None
    version_history: Optional[List[VersionRecord]] = None
    documentation_version: Optional[str] = None
    testing_methodology: Optional[str] = None
    validation_metrics: Optional[List[ValidationMetric]] = None
    test_datasets: Optional[List[Dataset]] = None
    test_records: Optional[List[TestRecord]] = None
    cybersecurity_plan: Optional[str] = None
    cybersecurity_measures: Optional[str] = None
    vulnerabilities: Optional[List[Vulnerability]] = None
    accuracy_level: Optional[str] = None
    robustness_level: Optional[str] = None
    performance_limitations: Optional[str] = None
    foreseeable_misuse: Optional[str] = None
    bias_detection_measures: Optional[str] = None
    bias_mitigation_measures: Optional[str] = None
    discriminatory_effects: Optional[str] = None
    harmonized_standards: Optional[List[HarmonizedStandard]] = None
    conformity_declaration_place: Optional[str] = None
    conformity_declaration_date: Optional[str] = None
    conformity_declaration_signer: Optional[str] = None
    conformity_declaration_link: Optional[str] = None
    fundamental_rights_assessment: Optional[str] = None
    eu_registry_entry: Optional[str] = None
    post_market_surveillance: Optional[str] = None
    maintenance_procedures: Optional[str] = None
    system_lifespan: Optional[str] = None
    user_instructions_reference: Optional[str] = None
    usage_conditions: Optional[str] = None
    legal_ethical_restrictions: Optional[str] = None
    main_limitations: Optional[str] = None
    questionnaire_answers: Optional[List[Dict[str, Any]]] = None


# ============================================================
# RESPONSE MODELS - For API responses (exclude nested _id)
# ============================================================

class AISystemResponse(BaseModel):
    """Response model that ensures no ObjectId issues"""
    id: str
    organization_id: str
    system_name: str
    system_description: str
    owner_name: Optional[str] = None
    owner_email: Optional[str] = None
    responsible_unit: Optional[str] = None
    organization_scope: Optional[str] = None
    geographic_scope: List[str] = []
    legal_entity: Optional[str] = None
    business_process: Optional[str] = None
    minsait_role: Optional[str] = None
    is_third_party: bool = False
    development_type: Optional[str] = None
    intended_purpose: str
    primary_objectives: List[str] = []
    application_domain: Optional[str] = None
    ai_system_type: str
    is_generative_content: List[str] = []
    lifecycle_status: str
    data_input_types: List[str] = []
    data_sources: List[str] = []
    affected_groups: List[str] = []
    potential_user_count: Optional[str] = None
    user_interaction_type: Optional[str] = None
    transparency_to_users: Optional[str] = None
    end_user_type: Optional[str] = None
    human_oversight_level: Optional[str] = None
    output_destination: Optional[str] = None
    risk_level: Optional[str] = None
    risk_justification: Optional[str] = None
    applicable_regulations: List[str] = []
    obligations: List[str] = []
    risk_flags: List[str] = []
    legal_review_required: bool = False
    exception_applicable: bool = False
    classification_completed: bool = False
    documentation_completed: bool = False
    created_by: str
    created_at: str
    updated_at: str
    
    # Simplified nested objects for response
    ai_models: List[Dict[str, Any]] = []
    software_components: List[Dict[str, Any]] = []
    hardware_components: List[Dict[str, Any]] = []
    external_systems: List[Dict[str, Any]] = []
    version_history: List[Dict[str, Any]] = []
    validation_metrics: List[Dict[str, Any]] = []
    test_datasets: List[Dict[str, Any]] = []
    test_records: List[Dict[str, Any]] = []
    vulnerabilities: List[Dict[str, Any]] = []
    harmonized_standards: List[Dict[str, Any]] = []
    questionnaire_answers: List[Dict[str, Any]] = []
    
    # Documentation fields
    provider_legal_name: Optional[str] = None
    provider_commercial_name: Optional[str] = None
    provider_address: Optional[str] = None
    provider_contact: Optional[str] = None
    system_version: Optional[str] = None
    documentation_version: Optional[str] = None
    testing_methodology: Optional[str] = None
    cybersecurity_plan: Optional[str] = None
    cybersecurity_measures: Optional[str] = None
    accuracy_level: Optional[str] = None
    robustness_level: Optional[str] = None
    performance_limitations: Optional[str] = None
    foreseeable_misuse: Optional[str] = None
    bias_detection_measures: Optional[str] = None
    bias_mitigation_measures: Optional[str] = None
    discriminatory_effects: Optional[str] = None
    post_market_surveillance: Optional[str] = None
    maintenance_procedures: Optional[str] = None
    system_lifespan: Optional[str] = None
    user_instructions_reference: Optional[str] = None
    usage_conditions: Optional[str] = None
    legal_ethical_restrictions: Optional[str] = None
    main_limitations: Optional[str] = None


def serialize_ai_system(doc: dict) -> dict:
    """
    Serialize a MongoDB document to a clean dict for API response.
    Handles _id exclusion and datetime conversion.
    """
    if doc is None:
        return None
    
    # Remove _id
    if '_id' in doc:
        del doc['_id']
    
    # Convert datetime fields to ISO strings
    for field in ['created_at', 'updated_at', 'classification_date', 'documentation_date']:
        if field in doc and doc[field] is not None:
            if hasattr(doc[field], 'isoformat'):
                doc[field] = doc[field].isoformat()
    
    # Handle nested lists - remove any _id from nested documents
    for list_field in ['ai_models', 'software_components', 'hardware_components', 
                       'external_systems', 'version_history', 'validation_metrics',
                       'test_datasets', 'test_records', 'vulnerabilities', 
                       'harmonized_standards', 'questionnaire_answers']:
        if list_field in doc and isinstance(doc[list_field], list):
            for item in doc[list_field]:
                if isinstance(item, dict) and '_id' in item:
                    del item['_id']
    
    return doc
