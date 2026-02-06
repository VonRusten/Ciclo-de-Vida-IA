from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import sys
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
from enum import Enum
from questionnaire_data import QUESTIONNAIRE_DATA, RISK_LEVELS, APPLICABLE_REGULATIONS

# Add backend to path for imports
sys.path.insert(0, str(Path(__file__).parent))

# Import unified model and routes
from models.unified_model import (
    AISystem, AISystemCreate, AISystemUpdate, 
    serialize_ai_system, AIModel, SoftwareComponent
)
from routes import ai_systems as ai_systems_router

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'default-secret-key')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

security = HTTPBearer()

# Create the main app
app = FastAPI(title="AIGovOS API", version="1.0.0")
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============ ENUMS ============
class UserRole(str, Enum):
    ADMIN = "admin"
    COMPLIANCE = "compliance"
    LEGAL = "legal"
    BUSINESS = "business"

class UseCaseStatus(str, Enum):
    IDEATION = "ideation"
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

class RiskCategory(str, Enum):
    FUNDAMENTAL_RIGHTS = "fundamental_rights"
    OPERATIONAL = "operational"
    REPUTATIONAL = "reputational"
    LEGAL = "legal"
    TECHNICAL = "technical"

# ============ MODELS ============
class OrganizationBase(BaseModel):
    name: str
    sector: Optional[str] = None
    country: str = "ES"
    ai_act_role: str = "deployer"

class OrganizationCreate(OrganizationBase):
    pass

class Organization(OrganizationBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: UserRole = UserRole.BUSINESS

class UserCreate(UserBase):
    password: str
    organization_id: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    organization_id: Optional[str] = None
    is_admin: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    organization_id: Optional[str]
    is_admin: bool

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Use Case Models - Enhanced with Minsait Questionnaire fields
class UseCaseBase(BaseModel):
    # Basic info (from inventory questions)
    name: str
    description: str
    owner_name: Optional[str] = None
    owner_email: Optional[str] = None
    
    # Organizational scope
    organization_scope: Optional[str] = None  # all_companies / specific_companies
    business_units: List[str] = []
    geographic_regions: List[str] = []  # Global, EMEA, NA, LATAM, APAC
    legal_entity: Optional[str] = None
    business_process: Optional[str] = None
    
    # Technical info
    ai_system_type: AISystemType
    is_third_party: Optional[bool] = None
    is_own_development: Optional[bool] = None
    development_type: Optional[str] = None  # internal, external_support, turnkey, undecided
    provider: Optional[str] = None
    model_name: Optional[str] = None
    
    # Status
    status: UseCaseStatus = UseCaseStatus.IDEATION
    purpose: str
    data_types: List[str] = []
    affected_groups: List[str] = []

class UseCaseCreate(UseCaseBase):
    pass

class UseCase(UseCaseBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    organization_id: str
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    risk_level: Optional[RiskLevel] = None
    normative_classification: Optional[Dict[str, Any]] = None
    classification_flags: List[str] = []  # Stores risk flags from questionnaire

class UseCaseUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    owner_name: Optional[str] = None
    owner_email: Optional[str] = None
    organization_scope: Optional[str] = None
    business_units: Optional[List[str]] = None
    geographic_regions: Optional[List[str]] = None
    legal_entity: Optional[str] = None
    business_process: Optional[str] = None
    ai_system_type: Optional[AISystemType] = None
    is_third_party: Optional[bool] = None
    is_own_development: Optional[bool] = None
    development_type: Optional[str] = None
    provider: Optional[str] = None
    model_name: Optional[str] = None
    status: Optional[UseCaseStatus] = None
    purpose: Optional[str] = None
    data_types: Optional[List[str]] = None
    affected_groups: Optional[List[str]] = None

# Normative Classification Models - Enhanced
class NormativeAnswer(BaseModel):
    question_id: str
    answer: Any  # Can be string or list for multi-select
    justification: Optional[str] = None

class NormativeClassificationCreate(BaseModel):
    use_case_id: str
    answers: List[NormativeAnswer]

class NormativeClassification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    use_case_id: str
    organization_id: str
    answers: List[Dict[str, Any]]
    risk_level: str
    risk_level_details: Dict[str, Any] = {}
    applicable_regulations: List[str]
    obligations: List[str] = []
    risk_flags: List[str] = []
    justification: str
    legal_review_required: bool = False
    exception_applicable: bool = False
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Risk Assessment Models
class RiskItem(BaseModel):
    category: RiskCategory
    description: str
    likelihood: int = Field(ge=1, le=5)
    impact: int = Field(ge=1, le=5)
    inherent_score: Optional[int] = None
    controls: List[str] = []
    residual_score: Optional[int] = None

class RiskAssessmentCreate(BaseModel):
    use_case_id: str
    risks: List[RiskItem]
    overall_assessment: Optional[str] = None

class RiskAssessment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    use_case_id: str
    organization_id: str
    risks: List[Dict[str, Any]]
    overall_risk_score: float
    overall_assessment: Optional[str] = None
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Document Models
class DocumentCreate(BaseModel):
    use_case_id: str
    document_type: str
    title: str
    content: Optional[str] = None

class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    use_case_id: str
    organization_id: str
    document_type: str
    title: str
    content: str
    version: int = 1
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Audit Log
class AuditLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    organization_id: str
    user_id: str
    action: str
    entity_type: str
    entity_id: str
    details: Dict[str, Any] = {}
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Dashboard Stats
class DashboardStats(BaseModel):
    total_use_cases: int
    by_status: Dict[str, int]
    by_risk_level: Dict[str, int]
    pending_assessments: int
    recent_activity: List[Dict[str, Any]]

# ============ AUTH HELPERS ============
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_token(user_id: str, email: str, role: str, org_id: Optional[str], is_admin: bool) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "org_id": org_id,
        "is_admin": is_admin,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, Any]:
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def log_audit(org_id: str, user_id: str, action: str, entity_type: str, entity_id: str, details: Dict = {}):
    audit = AuditLog(
        organization_id=org_id,
        user_id=user_id,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details
    )
    doc = audit.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.audit_logs.insert_one(doc)

# ============ AUTH ENDPOINTS ============
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        role=user_data.role,
        organization_id=user_data.organization_id,
        is_admin=user_data.organization_id is None
    )
    
    doc = user.model_dump()
    doc['password_hash'] = hash_password(user_data.password)
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    
    token = create_token(user.id, user.email, user.role.value, user.organization_id, user.is_admin)
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=user.role.value,
            organization_id=user.organization_id,
            is_admin=user.is_admin
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user['id'], user['email'], user['role'], user.get('organization_id'), user.get('is_admin', False))
    
    return TokenResponse(
        access_token=token,
        user=UserResponse(
            id=user['id'],
            email=user['email'],
            full_name=user['full_name'],
            role=user['role'],
            organization_id=user.get('organization_id'),
            is_admin=user.get('is_admin', False)
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: Dict = Depends(get_current_user)):
    user = await db.users.find_one({"id": current_user['sub']}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)

# ============ ORGANIZATION ENDPOINTS ============
@api_router.post("/organizations")
async def create_organization(org_data: OrganizationCreate, current_user: Dict = Depends(get_current_user)):
    if not current_user.get('is_admin'):
        raise HTTPException(status_code=403, detail="Only admins can create organizations")
    
    org = Organization(**org_data.model_dump())
    doc = org.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.organizations.insert_one(doc)
    
    await log_audit(org.id, current_user['sub'], "CREATE", "organization", org.id)
    return doc

@api_router.get("/organizations")
async def list_organizations(current_user: Dict = Depends(get_current_user)):
    if current_user.get('is_admin'):
        orgs = await db.organizations.find({}, {"_id": 0}).to_list(100)
    else:
        orgs = await db.organizations.find({"id": current_user.get('org_id')}, {"_id": 0}).to_list(1)
    return orgs

@api_router.get("/organizations/{org_id}")
async def get_organization(org_id: str, current_user: Dict = Depends(get_current_user)):
    if not current_user.get('is_admin') and current_user.get('org_id') != org_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    org = await db.organizations.find_one({"id": org_id}, {"_id": 0})
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return org

# ============ USE CASE ENDPOINTS ============
@api_router.post("/use-cases")
async def create_use_case(use_case_data: UseCaseCreate, current_user: Dict = Depends(get_current_user)):
    org_id = current_user.get('org_id')
    if not org_id and not current_user.get('is_admin'):
        raise HTTPException(status_code=400, detail="User must belong to an organization")
    
    use_case = UseCase(
        **use_case_data.model_dump(),
        organization_id=org_id or "admin",
        created_by=current_user['sub']
    )
    
    doc = use_case.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.use_cases.insert_one(doc)
    
    await log_audit(org_id or "admin", current_user['sub'], "CREATE", "use_case", use_case.id, {"name": use_case.name})
    return doc

@api_router.get("/use-cases")
async def list_use_cases(
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    current_user: Dict = Depends(get_current_user)
):
    query = {}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    if status:
        query['status'] = status
    if risk_level:
        query['risk_level'] = risk_level
    
    use_cases = await db.use_cases.find(query, {"_id": 0}).to_list(1000)
    return use_cases

@api_router.get("/use-cases/{use_case_id}")
async def get_use_case(use_case_id: str, current_user: Dict = Depends(get_current_user)):
    query = {"id": use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    use_case = await db.use_cases.find_one(query, {"_id": 0})
    if not use_case:
        raise HTTPException(status_code=404, detail="Use case not found")
    return use_case

@api_router.put("/use-cases/{use_case_id}")
async def update_use_case(use_case_id: str, update_data: UseCaseUpdate, current_user: Dict = Depends(get_current_user)):
    query = {"id": use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    existing = await db.use_cases.find_one(query, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Use case not found")
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.use_cases.update_one({"id": use_case_id}, {"$set": update_dict})
    
    updated = await db.use_cases.find_one({"id": use_case_id}, {"_id": 0})
    await log_audit(existing['organization_id'], current_user['sub'], "UPDATE", "use_case", use_case_id)
    return updated

@api_router.delete("/use-cases/{use_case_id}")
async def delete_use_case(use_case_id: str, current_user: Dict = Depends(get_current_user)):
    query = {"id": use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    existing = await db.use_cases.find_one(query)
    if not existing:
        raise HTTPException(status_code=404, detail="Use case not found")
    
    await db.use_cases.delete_one({"id": use_case_id})
    await log_audit(existing['organization_id'], current_user['sub'], "DELETE", "use_case", use_case_id)
    return {"message": "Use case deleted"}

# ============ NORMATIVE CLASSIFICATION ENDPOINTS ============
# Uses the complete questionnaire from questionnaire_data.py

@api_router.get("/normative/questionnaire")
async def get_questionnaire(current_user: Dict = Depends(get_current_user)):
    """Get the complete classification questionnaire structure"""
    return {
        "questions": QUESTIONNAIRE_DATA["questions"],
        "startId": QUESTIONNAIRE_DATA["startId"],
        "risk_levels": RISK_LEVELS,
        "regulations": APPLICABLE_REGULATIONS
    }

@api_router.get("/normative/question/{question_id}")
async def get_question(question_id: str, current_user: Dict = Depends(get_current_user)):
    """Get a specific question by ID"""
    for q in QUESTIONNAIRE_DATA["questions"]:
        if q["id"] == question_id:
            return q
    raise HTTPException(status_code=404, detail="Question not found")

@api_router.post("/normative/next-question")
async def get_next_question(
    current_question_id: str,
    answer: Any,
    current_user: Dict = Depends(get_current_user)
):
    """Determine the next question based on the current answer"""
    for q in QUESTIONNAIRE_DATA["questions"]:
        if q["id"] == current_question_id:
            routes = q.get("routes", {})
            
            # Handle multi-select answers
            if isinstance(answer, list):
                # For multi-select, check each answer
                for ans in answer:
                    if str(ans) in routes:
                        return {"next_question_id": routes[str(ans)]}
                return {"next_question_id": routes.get("default", "END")}
            else:
                # Single select or text
                next_id = routes.get(str(answer), routes.get("default", "END"))
                return {"next_question_id": next_id}
    
    raise HTTPException(status_code=404, detail="Question not found")

def determine_risk_level(answers: List[Dict]) -> Dict[str, Any]:
    """
    Analyze all answers and determine the final risk level.
    Returns risk level, flags, and justifications.
    """
    risk_level = "minimal"  # Default
    all_flags = []
    justifications = []
    legal_review_required = False
    exception_applicable = False
    applicable_regs = [APPLICABLE_REGULATIONS["ai_act"]]
    
    # Build a map of question_id -> question for quick lookup
    questions_map = {q["id"]: q for q in QUESTIONNAIRE_DATA["questions"]}
    
    # Process each answer
    for ans_data in answers:
        q_id = ans_data.get("question_id")
        answer = ans_data.get("answer")
        
        q = questions_map.get(q_id)
        if not q:
            continue
        
        # Check for risk determination
        if "risk_determination" in q:
            rd = q["risk_determination"]
            
            # Handle multi-select answers
            if isinstance(answer, list):
                answer_key = ",".join(sorted([str(a) for a in answer]))
                if answer_key in rd:
                    determined_risk = rd[answer_key]
                    if RISK_LEVELS.get(determined_risk, {}).get("level", 99) < RISK_LEVELS.get(risk_level, {}).get("level", 99):
                        risk_level = determined_risk
                        if q.get("risk"):
                            justifications.append(q["risk"])
                else:
                    # Check individual answers
                    for ans in answer:
                        if str(ans) in rd:
                            determined_risk = rd[str(ans)]
                            if RISK_LEVELS.get(determined_risk, {}).get("level", 99) < RISK_LEVELS.get(risk_level, {}).get("level", 99):
                                risk_level = determined_risk
                                if q.get("risk"):
                                    justifications.append(q["risk"])
            else:
                if str(answer) in rd:
                    determined_risk = rd[str(answer)]
                    if RISK_LEVELS.get(determined_risk, {}).get("level", 99) < RISK_LEVELS.get(risk_level, {}).get("level", 99):
                        risk_level = determined_risk
                        if q.get("risk"):
                            justifications.append(q["risk"])
        
        # Check for flags
        if "flags" in q:
            all_flags.extend(q["flags"])
            if "legal_review_required" in q["flags"]:
                legal_review_required = True
        
        if "risk_flags" in q:
            rf = q["risk_flags"]
            if isinstance(answer, list):
                for ans in answer:
                    if str(ans) in rf:
                        all_flags.extend(rf[str(ans)])
            elif str(answer) in rf:
                all_flags.extend(rf[str(answer)])
        
        # Check for exceptions
        if "exception_applicable" in q:
            ea = q["exception_applicable"]
            if isinstance(answer, list):
                for ans in answer:
                    if ea.get(str(ans)):
                        exception_applicable = True
            elif ea.get(str(answer)):
                exception_applicable = True
        
        # Add GDPR if personal data is involved
        if q_id == "P018_1" and answer:
            if isinstance(answer, list) and any(a in ["1", "2", "3", "4", "5"] for a in answer):
                if APPLICABLE_REGULATIONS["gdpr"] not in applicable_regs:
                    applicable_regs.append(APPLICABLE_REGULATIONS["gdpr"])
    
    # Remove duplicates from flags
    all_flags = list(set(all_flags))
    
    # Get risk level details
    risk_details = RISK_LEVELS.get(risk_level, RISK_LEVELS["minimal"])
    
    # Build final justification
    final_justification = risk_details["description"]
    if justifications:
        final_justification += " " + " ".join(set(justifications))
    
    return {
        "risk_level": risk_level,
        "risk_level_details": risk_details,
        "risk_flags": all_flags,
        "justifications": list(set(justifications)),
        "final_justification": final_justification,
        "legal_review_required": legal_review_required,
        "exception_applicable": exception_applicable,
        "applicable_regulations": applicable_regs,
        "obligations": risk_details.get("obligations", [])
    }

@api_router.post("/normative/classify")
async def classify_use_case(data: NormativeClassificationCreate, current_user: Dict = Depends(get_current_user)):
    """
    Complete classification based on all questionnaire answers.
    Uses the Minsait questionnaire logic.
    """
    # Get use case
    query = {"id": data.use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    use_case = await db.use_cases.find_one(query, {"_id": 0})
    if not use_case:
        raise HTTPException(status_code=404, detail="Use case not found")
    
    # Convert answers to dict format
    answers_data = [{"question_id": a.question_id, "answer": a.answer, "justification": a.justification} for a in data.answers]
    
    # Determine risk level using the complete logic
    risk_result = determine_risk_level(answers_data)
    
    # Create classification record
    classification = NormativeClassification(
        use_case_id=data.use_case_id,
        organization_id=use_case['organization_id'],
        answers=answers_data,
        risk_level=risk_result["risk_level"],
        risk_level_details=risk_result["risk_level_details"],
        applicable_regulations=risk_result["applicable_regulations"],
        obligations=risk_result["obligations"],
        risk_flags=risk_result["risk_flags"],
        justification=risk_result["final_justification"],
        legal_review_required=risk_result["legal_review_required"],
        exception_applicable=risk_result["exception_applicable"],
        created_by=current_user['sub']
    )
    
    doc = classification.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.normative_classifications.insert_one(doc)
    
    # Update use case with classification results
    nc_for_update = {k: v for k, v in doc.items() if k != '_id'}
    await db.use_cases.update_one(
        {"id": data.use_case_id},
        {"$set": {
            "risk_level": risk_result["risk_level"],
            "normative_classification": nc_for_update,
            "classification_flags": risk_result["risk_flags"]
        }}
    )
    
    await log_audit(use_case['organization_id'], current_user['sub'], "CREATE", "normative_classification", classification.id)
    return {k: v for k, v in doc.items() if k != '_id'}

@api_router.get("/normative/classification/{use_case_id}")
async def get_classification(use_case_id: str, current_user: Dict = Depends(get_current_user)):
    """Get the classification for a specific use case"""
    query = {"use_case_id": use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    classification = await db.normative_classifications.find_one(query, {"_id": 0})
    if not classification:
        raise HTTPException(status_code=404, detail="Classification not found")
    return classification

@api_router.get("/normative/risk-levels")
async def get_risk_levels(current_user: Dict = Depends(get_current_user)):
    """Get all risk level definitions"""
    return RISK_LEVELS
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    classification = await db.normative_classifications.find_one(query, {"_id": 0})
    if not classification:
        raise HTTPException(status_code=404, detail="Classification not found")
    return classification

# ============ RISK ASSESSMENT ENDPOINTS ============
@api_router.post("/risk-assessments")
async def create_risk_assessment(data: RiskAssessmentCreate, current_user: Dict = Depends(get_current_user)):
    query = {"id": data.use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    use_case = await db.use_cases.find_one(query, {"_id": 0})
    if not use_case:
        raise HTTPException(status_code=404, detail="Use case not found")
    
    # Calculate risk scores
    risks_with_scores = []
    total_score = 0
    for risk in data.risks:
        inherent = risk.likelihood * risk.impact
        residual = max(1, inherent - len(risk.controls) * 2)
        risk_dict = risk.model_dump()
        risk_dict['inherent_score'] = inherent
        risk_dict['residual_score'] = residual
        risk_dict['category'] = risk_dict['category'].value if hasattr(risk_dict['category'], 'value') else risk_dict['category']
        risks_with_scores.append(risk_dict)
        total_score += residual
    
    overall_score = total_score / len(data.risks) if data.risks else 0
    
    assessment = RiskAssessment(
        use_case_id=data.use_case_id,
        organization_id=use_case['organization_id'],
        risks=risks_with_scores,
        overall_risk_score=round(overall_score, 2),
        overall_assessment=data.overall_assessment,
        created_by=current_user['sub']
    )
    
    doc = assessment.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.risk_assessments.insert_one(doc)
    
    await log_audit(use_case['organization_id'], current_user['sub'], "CREATE", "risk_assessment", assessment.id)
    return doc

@api_router.get("/risk-assessments")
async def list_risk_assessments(current_user: Dict = Depends(get_current_user)):
    query = {}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    assessments = await db.risk_assessments.find(query, {"_id": 0}).to_list(1000)
    return assessments

@api_router.get("/risk-assessments/{assessment_id}")
async def get_risk_assessment(assessment_id: str, current_user: Dict = Depends(get_current_user)):
    query = {"id": assessment_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    assessment = await db.risk_assessments.find_one(query, {"_id": 0})
    if not assessment:
        raise HTTPException(status_code=404, detail="Risk assessment not found")
    return assessment

@api_router.get("/risk-assessments/use-case/{use_case_id}")
async def get_risk_by_use_case(use_case_id: str, current_user: Dict = Depends(get_current_user)):
    query = {"use_case_id": use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    assessment = await db.risk_assessments.find_one(query, {"_id": 0})
    return assessment

# ============ DOCUMENT ENDPOINTS ============
@api_router.post("/documents")
async def create_document(data: DocumentCreate, current_user: Dict = Depends(get_current_user)):
    query = {"id": data.use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    use_case = await db.use_cases.find_one(query, {"_id": 0})
    if not use_case:
        raise HTTPException(status_code=404, detail="Use case not found")
    
    content = data.content or ""
    
    doc_obj = Document(
        use_case_id=data.use_case_id,
        organization_id=use_case['organization_id'],
        document_type=data.document_type,
        title=data.title,
        content=content,
        created_by=current_user['sub']
    )
    
    doc = doc_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    await db.documents.insert_one(doc)
    
    await log_audit(use_case['organization_id'], current_user['sub'], "CREATE", "document", doc_obj.id)
    return doc

@api_router.get("/documents")
async def list_documents(use_case_id: Optional[str] = None, current_user: Dict = Depends(get_current_user)):
    query = {}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    if use_case_id:
        query['use_case_id'] = use_case_id
    
    documents = await db.documents.find(query, {"_id": 0}).to_list(1000)
    return documents

@api_router.get("/documents/{doc_id}")
async def get_document(doc_id: str, current_user: Dict = Depends(get_current_user)):
    query = {"id": doc_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    document = await db.documents.find_one(query, {"_id": 0})
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    return document

# ============ AI DOCUMENT GENERATION ============
@api_router.post("/documents/generate")
async def generate_document(data: DocumentCreate, current_user: Dict = Depends(get_current_user)):
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    
    query = {"id": data.use_case_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    use_case = await db.use_cases.find_one(query, {"_id": 0})
    if not use_case:
        raise HTTPException(status_code=404, detail="Use case not found")
    
    # Get related data
    classification = await db.normative_classifications.find_one({"use_case_id": data.use_case_id}, {"_id": 0})
    risk_assessment = await db.risk_assessments.find_one({"use_case_id": data.use_case_id}, {"_id": 0})
    
    # Build prompt based on document type
    prompts = {
        "ficha_caso_uso": f"""Genera una ficha técnica completa para el siguiente caso de uso de IA:
Nombre: {use_case.get('name')}
Descripción: {use_case.get('description')}
Propósito: {use_case.get('purpose')}
Tipo de sistema: {use_case.get('ai_system_type')}
Unidad de negocio: {use_case.get('business_unit')}
Proveedor: {use_case.get('provider', 'No especificado')}
Modelo: {use_case.get('model_name', 'No especificado')}
Estado: {use_case.get('status')}
Tipos de datos: {', '.join(use_case.get('data_types', []))}
Grupos afectados: {', '.join(use_case.get('affected_groups', []))}

Genera un documento formal con las siguientes secciones:
1. Resumen ejecutivo
2. Descripción técnica
3. Ámbito de aplicación
4. Partes interesadas
5. Consideraciones de gobernanza
""",
        "evaluacion_riesgos": f"""Genera un informe de evaluación de riesgos para el caso de uso:
Nombre: {use_case.get('name')}
Descripción: {use_case.get('description')}
Clasificación normativa: {classification.get('risk_level') if classification else 'No evaluado'}
Riesgos identificados: {risk_assessment.get('risks') if risk_assessment else 'No evaluados'}
Puntuación de riesgo: {risk_assessment.get('overall_risk_score') if risk_assessment else 'N/A'}

Genera un informe formal de evaluación de riesgos con:
1. Contexto y alcance
2. Metodología de evaluación
3. Riesgos identificados y análisis
4. Medidas de mitigación recomendadas
5. Conclusiones y recomendaciones
""",
        "informe_conformidad": f"""Genera un informe de conformidad normativa para el caso de uso:
Nombre: {use_case.get('name')}
Clasificación AI Act: {classification.get('risk_level') if classification else 'No evaluado'}
Regulaciones aplicables: {', '.join(classification.get('applicable_regulations', [])) if classification else 'No determinadas'}
Justificación: {classification.get('justification') if classification else 'No disponible'}

Genera un informe de conformidad con:
1. Marco normativo aplicable
2. Análisis de cumplimiento
3. Obligaciones identificadas
4. Estado de cumplimiento
5. Plan de acción recomendado
"""
    }
    
    prompt = prompts.get(data.document_type, prompts['ficha_caso_uso'])
    
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="AI service not configured")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=f"doc-gen-{use_case.get('id')}",
            system_message="Eres un experto en gobernanza de IA y cumplimiento normativo. Genera documentos profesionales, precisos y bien estructurados en español."
        )
        chat.with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=prompt)
        content = await chat.send_message(message)
        
        # Save document
        doc_obj = Document(
            use_case_id=data.use_case_id,
            organization_id=use_case['organization_id'],
            document_type=data.document_type,
            title=data.title,
            content=content,
            created_by=current_user['sub']
        )
        
        doc = doc_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        doc['updated_at'] = doc['updated_at'].isoformat()
        await db.documents.insert_one(doc)
        
        await log_audit(use_case['organization_id'], current_user['sub'], "GENERATE", "document", doc_obj.id)
        return doc
    except Exception as e:
        logger.error(f"Error generating document: {e}")
        raise HTTPException(status_code=500, detail=f"Error generating document: {str(e)}")

# ============ DASHBOARD ENDPOINTS ============
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: Dict = Depends(get_current_user)):
    query = {}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    # Get use cases
    use_cases = await db.use_cases.find(query, {"_id": 0}).to_list(1000)
    
    # Calculate stats
    by_status = {}
    by_risk = {}
    for uc in use_cases:
        status = uc.get('status', 'unknown')
        by_status[status] = by_status.get(status, 0) + 1
        
        risk = uc.get('risk_level', 'not_assessed')
        by_risk[risk] = by_risk.get(risk, 0) + 1
    
    # Count pending assessments
    pending = sum(1 for uc in use_cases if not uc.get('risk_level'))
    
    # Get recent activity
    audit_query = query.copy()
    recent_logs = await db.audit_logs.find(audit_query, {"_id": 0}).sort("timestamp", -1).to_list(10)
    
    return {
        "total_use_cases": len(use_cases),
        "by_status": by_status,
        "by_risk_level": by_risk,
        "pending_assessments": pending,
        "recent_activity": recent_logs
    }

# ============ AUDIT LOG ENDPOINTS ============
@api_router.get("/audit-logs")
async def get_audit_logs(
    entity_type: Optional[str] = None,
    entity_id: Optional[str] = None,
    limit: int = 50,
    current_user: Dict = Depends(get_current_user)
):
    query = {}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    if entity_type:
        query['entity_type'] = entity_type
    if entity_id:
        query['entity_id'] = entity_id
    
    logs = await db.audit_logs.find(query, {"_id": 0}).sort("timestamp", -1).to_list(limit)
    return logs

# ============ USERS MANAGEMENT ============
@api_router.get("/users")
async def list_users(current_user: Dict = Depends(get_current_user)):
    if not current_user.get('is_admin'):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return users

@api_router.put("/users/{user_id}/organization")
async def assign_user_to_org(user_id: str, org_id: str, current_user: Dict = Depends(get_current_user)):
    if not current_user.get('is_admin'):
        raise HTTPException(status_code=403, detail="Admin access required")
    
    await db.users.update_one({"id": user_id}, {"$set": {"organization_id": org_id}})
    return {"message": "User assigned to organization"}

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "AIGovOS API v1.0", "status": "running"}

# Initialize AI Systems router with dependencies
ai_systems_router.init_router(db, get_current_user, log_audit)

# Include routers
api_router.include_router(ai_systems_router.router)
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
