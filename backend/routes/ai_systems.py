# ============================================================
# AIGOVOS - AI SYSTEMS ROUTES (Unified Model)
# ============================================================
# CRUD operations for the unified AI System model
# ============================================================

from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Dict, Any, Optional, List
from datetime import datetime, timezone
import jwt
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from models.unified_model import (
    AISystem, AISystemCreate, AISystemUpdate, 
    serialize_ai_system, RiskLevel
)
from questionnaire_data import QUESTIONNAIRE_DATA, RISK_LEVELS, APPLICABLE_REGULATIONS

router = APIRouter(prefix="/ai-systems", tags=["AI Systems"])
security = HTTPBearer()

# These will be set by server.py
_db: AsyncIOMotorDatabase = None
_log_audit = None

# JWT Configuration - Load from environment
JWT_SECRET = os.environ.get('JWT_SECRET')
JWT_ALGORITHM = "HS256"

def init_router(database, auth_func, audit_func):
    """Initialize router with database and auth dependencies"""
    global _db, _log_audit
    _db = database
    _log_audit = audit_func

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, Any]:
    """Get current user from JWT token"""
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid token")


# ============================================================
# CREATE - Inventory Stage
# ============================================================
@router.post("")
async def create_ai_system(data: AISystemCreate, current_user: Dict = Depends(get_current_user)):
    """Create a new AI System (Inventory stage)"""
    org_id = current_user.get('org_id')
    if not org_id and not current_user.get('is_admin'):
        raise HTTPException(status_code=400, detail="User must belong to an organization")
    
    ai_system = AISystem(
        **data.model_dump(),
        organization_id=org_id or "admin",
        created_by=current_user['sub']
    )
    
    doc = ai_system.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    # Convert enum values to strings
    if doc.get('lifecycle_status'):
        doc['lifecycle_status'] = doc['lifecycle_status'].value if hasattr(doc['lifecycle_status'], 'value') else doc['lifecycle_status']
    if doc.get('ai_system_type'):
        doc['ai_system_type'] = doc['ai_system_type'].value if hasattr(doc['ai_system_type'], 'value') else doc['ai_system_type']
    if doc.get('minsait_role'):
        doc['minsait_role'] = doc['minsait_role'].value if hasattr(doc['minsait_role'], 'value') else doc['minsait_role']
    if doc.get('development_type'):
        doc['development_type'] = doc['development_type'].value if hasattr(doc['development_type'], 'value') else doc['development_type']
    if doc.get('human_oversight_level'):
        doc['human_oversight_level'] = doc['human_oversight_level'].value if hasattr(doc['human_oversight_level'], 'value') else doc['human_oversight_level']
    if doc.get('risk_level'):
        doc['risk_level'] = doc['risk_level'].value if hasattr(doc['risk_level'], 'value') else doc['risk_level']
    
    await _db.ai_systems.insert_one(doc)
    
    if _log_audit:
        await _log_audit(org_id or "admin", current_user['sub'], "CREATE", "ai_system", ai_system.id, {"name": ai_system.system_name})
    
    return serialize_ai_system(doc)


# ============================================================
# READ
# ============================================================
@router.get("")
async def list_ai_systems(
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    current_user: Dict = Depends(get_current_user)
):
    """List all AI Systems"""
    query = {}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    if status:
        query['lifecycle_status'] = status
    if risk_level:
        query['risk_level'] = risk_level
    
    systems = await _db.ai_systems.find(query, {"_id": 0}).to_list(1000)
    return [serialize_ai_system(s) for s in systems]


@router.get("/{system_id}")
async def get_ai_system(system_id: str, current_user: Dict = Depends(get_current_user)):
    """Get a specific AI System by ID"""
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    system = await _db.ai_systems.find_one(query, {"_id": 0})
    if not system:
        raise HTTPException(status_code=404, detail="AI System not found")
    return serialize_ai_system(system)


# ============================================================
# UPDATE
# ============================================================
@router.put("/{system_id}")
async def update_ai_system(system_id: str, update_data: AISystemUpdate, current_user: Dict = Depends(get_current_user)):
    """Update an AI System"""
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    existing = await _db.ai_systems.find_one(query, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="AI System not found")
    
    # Build update dict with non-None values
    update_dict = {}
    for k, v in update_data.model_dump().items():
        if v is not None:
            # Convert enums to strings
            if hasattr(v, 'value'):
                update_dict[k] = v.value
            else:
                update_dict[k] = v
    
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await _db.ai_systems.update_one({"id": system_id}, {"$set": update_dict})
    
    updated = await _db.ai_systems.find_one({"id": system_id}, {"_id": 0})
    
    if _log_audit:
        await _log_audit(existing['organization_id'], current_user['sub'], "UPDATE", "ai_system", system_id)
    
    return serialize_ai_system(updated)


@router.patch("/{system_id}")
async def patch_ai_system(system_id: str, update_data: Dict[str, Any], current_user: Dict = Depends(get_current_user)):
    """Partial update an AI System (for specific module updates)"""
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    existing = await _db.ai_systems.find_one(query, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="AI System not found")
    
    # Filter out None values and add timestamp
    update_dict = {k: v for k, v in update_data.items() if v is not None}
    update_dict['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await _db.ai_systems.update_one({"id": system_id}, {"$set": update_dict})
    
    updated = await _db.ai_systems.find_one({"id": system_id}, {"_id": 0})
    
    if _log_audit:
        await _log_audit(existing['organization_id'], current_user['sub'], "PATCH", "ai_system", system_id)
    
    return serialize_ai_system(updated)


# ============================================================
# DELETE
# ============================================================
@router.delete("/{system_id}")
async def delete_ai_system(system_id: str, current_user: Dict = Depends(get_current_user)):
    """Delete an AI System"""
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    existing = await _db.ai_systems.find_one(query)
    if not existing:
        raise HTTPException(status_code=404, detail="AI System not found")
    
    await _db.ai_systems.delete_one({"id": system_id})
    
    if _log_audit:
        await _log_audit(existing['organization_id'], current_user['sub'], "DELETE", "ai_system", system_id)
    
    return {"message": "AI System deleted"}


# ============================================================
# CLASSIFICATION
# ============================================================
def determine_risk_level(answers: List[Dict]) -> Dict[str, Any]:
    """
    Analyze all answers and determine the final risk level.
    """
    risk_level = "minimal"
    all_flags = []
    justifications = []
    legal_review_required = False
    exception_applicable = False
    applicable_regs = [APPLICABLE_REGULATIONS["ai_act"]]
    
    questions_map = {q["id"]: q for q in QUESTIONNAIRE_DATA["questions"]}
    
    for ans_data in answers:
        q_id = ans_data.get("question_id")
        answer = ans_data.get("answer")
        
        q = questions_map.get(q_id)
        if not q:
            continue
        
        # Check for risk determination
        if "risk_determination" in q:
            rd = q["risk_determination"]
            
            if isinstance(answer, list):
                answer_key = ",".join(sorted([str(a) for a in answer]))
                if answer_key in rd:
                    determined_risk = rd[answer_key]
                    if RISK_LEVELS.get(determined_risk, {}).get("level", 99) < RISK_LEVELS.get(risk_level, {}).get("level", 99):
                        risk_level = determined_risk
                        if q.get("risk"):
                            justifications.append(q["risk"])
                else:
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
        
        # Add GDPR if personal data involved
        if q_id == "P018_1" and answer:
            if isinstance(answer, list) and any(a in ["1", "2", "3", "4", "5"] for a in answer):
                if APPLICABLE_REGULATIONS["gdpr"] not in applicable_regs:
                    applicable_regs.append(APPLICABLE_REGULATIONS["gdpr"])
    
    all_flags = list(set(all_flags))
    risk_details = RISK_LEVELS.get(risk_level, RISK_LEVELS["minimal"])
    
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


@router.post("/{system_id}/classify")
async def classify_ai_system(
    system_id: str, 
    answers: List[Dict[str, Any]], 
    current_user: Dict = Depends(get_current_user)
):
    """
    Classify an AI System based on questionnaire answers.
    Updates the system with risk level and related fields.
    """
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    system = await _db.ai_systems.find_one(query, {"_id": 0})
    if not system:
        raise HTTPException(status_code=404, detail="AI System not found")
    
    # Determine risk level
    risk_result = determine_risk_level(answers)
    
    # Update system with classification results
    update_data = {
        "risk_level": risk_result["risk_level"],
        "risk_justification": risk_result["final_justification"],
        "applicable_regulations": risk_result["applicable_regulations"],
        "obligations": risk_result["obligations"],
        "risk_flags": risk_result["risk_flags"],
        "legal_review_required": risk_result["legal_review_required"],
        "exception_applicable": risk_result["exception_applicable"],
        "classification_completed": True,
        "classification_date": datetime.now(timezone.utc).isoformat(),
        "classification_by": current_user['sub'],
        "questionnaire_answers": answers,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await _db.ai_systems.update_one({"id": system_id}, {"$set": update_data})
    
    updated = await _db.ai_systems.find_one({"id": system_id}, {"_id": 0})
    
    if _log_audit:
        await _log_audit(system['organization_id'], current_user['sub'], "CLASSIFY", "ai_system", system_id)
    
    return {
        "system": serialize_ai_system(updated),
        "classification_result": risk_result
    }


@router.get("/{system_id}/classification")
async def get_classification(system_id: str, current_user: Dict = Depends(get_current_user)):
    """Get classification details for an AI System"""
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    system = await _db.ai_systems.find_one(query, {"_id": 0})
    if not system:
        raise HTTPException(status_code=404, detail="AI System not found")
    
    if not system.get('classification_completed'):
        raise HTTPException(status_code=404, detail="System not yet classified")
    
    return {
        "system_id": system_id,
        "risk_level": system.get('risk_level'),
        "risk_justification": system.get('risk_justification'),
        "applicable_regulations": system.get('applicable_regulations', []),
        "obligations": system.get('obligations', []),
        "risk_flags": system.get('risk_flags', []),
        "legal_review_required": system.get('legal_review_required', False),
        "exception_applicable": system.get('exception_applicable', False),
        "classification_date": system.get('classification_date'),
        "classification_by": system.get('classification_by'),
        "questionnaire_answers": system.get('questionnaire_answers', [])
    }


# ============================================================
# DOCUMENTATION
# ============================================================
@router.post("/{system_id}/documentation")
async def update_documentation(
    system_id: str, 
    doc_data: Dict[str, Any], 
    current_user: Dict = Depends(get_current_user)
):
    """Update technical documentation fields for an AI System"""
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    system = await _db.ai_systems.find_one(query, {"_id": 0})
    if not system:
        raise HTTPException(status_code=404, detail="AI System not found")
    
    # Add documentation metadata
    doc_data['documentation_completed'] = True
    doc_data['documentation_date'] = datetime.now(timezone.utc).isoformat()
    doc_data['documentation_by'] = current_user['sub']
    doc_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await _db.ai_systems.update_one({"id": system_id}, {"$set": doc_data})
    
    updated = await _db.ai_systems.find_one({"id": system_id}, {"_id": 0})
    
    if _log_audit:
        await _log_audit(system['organization_id'], current_user['sub'], "UPDATE_DOCS", "ai_system", system_id)
    
    return serialize_ai_system(updated)


@router.get("/{system_id}/documentation/status")
async def get_documentation_status(system_id: str, current_user: Dict = Depends(get_current_user)):
    """Get documentation completion status for an AI System"""
    query = {"id": system_id}
    if not current_user.get('is_admin'):
        query['organization_id'] = current_user.get('org_id')
    
    system = await _db.ai_systems.find_one(query, {"_id": 0})
    if not system:
        raise HTTPException(status_code=404, detail="AI System not found")
    
    # Calculate completion percentage based on filled fields
    doc_fields = [
        'provider_legal_name', 'provider_commercial_name', 'provider_address',
        'system_version', 'documentation_version', 'testing_methodology',
        'cybersecurity_measures', 'accuracy_level', 'robustness_level',
        'bias_detection_measures', 'post_market_surveillance', 'user_instructions_reference'
    ]
    
    list_fields = [
        'ai_models', 'software_components', 'hardware_components',
        'validation_metrics', 'harmonized_standards'
    ]
    
    filled = sum(1 for f in doc_fields if system.get(f))
    filled += sum(1 for f in list_fields if system.get(f) and len(system[f]) > 0)
    
    total = len(doc_fields) + len(list_fields)
    completion = round((filled / total) * 100) if total > 0 else 0
    
    return {
        "system_id": system_id,
        "documentation_completed": system.get('documentation_completed', False),
        "completion_percentage": completion,
        "filled_fields": filled,
        "total_fields": total,
        "documentation_date": system.get('documentation_date'),
        "documentation_by": system.get('documentation_by')
    }
