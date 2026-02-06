"""
AIGovOS - Comprehensive Backend API Tests
Tests for AI Systems unified model API (Inventory, Classification, Documentation)
"""

import pytest
import requests
import os
import time
import uuid

# Get BASE_URL from environment - Do NOT add default
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL')
if BASE_URL:
    BASE_URL = BASE_URL.rstrip('/')

# Test credentials
TEST_EMAIL = "demo2@test.com"
TEST_PASSWORD = "demo123"

# Global test data
created_systems = []


@pytest.fixture(scope="module")
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="module")
def auth_token(api_client):
    """Get authentication token for demo2 user"""
    response = api_client.post(f"{BASE_URL}/api/auth/login", json={
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    })
    
    if response.status_code == 200:
        token = response.json().get("access_token")
        print(f"Login successful for {TEST_EMAIL}")
        return token
    else:
        # Try to register the user first
        reg_response = api_client.post(f"{BASE_URL}/api/auth/register", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD,
            "full_name": "Demo User 2",
            "role": "business"
        })
        if reg_response.status_code in [200, 201]:
            return reg_response.json().get("access_token")
        pytest.skip(f"Authentication failed - status: {response.status_code}")


@pytest.fixture(scope="module")
def authenticated_client(api_client, auth_token):
    """Session with auth header"""
    api_client.headers.update({"Authorization": f"Bearer {auth_token}"})
    return api_client


# ============================================================
# HEALTH CHECK
# ============================================================

class TestHealthCheck:
    """Health check and basic API status"""
    
    def test_api_health(self, api_client):
        """Test API is running"""
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "status" in data or "message" in data
        print("API Health Check: PASSED")


# ============================================================
# AUTHENTICATION
# ============================================================

class TestAuthentication:
    """Authentication endpoint tests"""
    
    def test_login_success(self, api_client):
        """Test login with valid credentials"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD
        })
        
        # Handle case where user might not exist yet
        if response.status_code == 401:
            # Register user first
            reg_response = api_client.post(f"{BASE_URL}/api/auth/register", json={
                "email": TEST_EMAIL,
                "password": TEST_PASSWORD,
                "full_name": "Demo User 2",
                "role": "business"
            })
            # If user already exists, try login again
            response = api_client.post(f"{BASE_URL}/api/auth/login", json={
                "email": TEST_EMAIL,
                "password": TEST_PASSWORD
            })
        
        assert response.status_code == 200
        data = response.json()
        assert "access_token" in data
        assert "user" in data
        print("Login Test: PASSED")
    
    def test_login_invalid_credentials(self, api_client):
        """Test login with invalid credentials"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "invalid@test.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("Invalid Login Test: PASSED")
    
    def test_get_current_user(self, authenticated_client):
        """Test getting current user info"""
        response = authenticated_client.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == TEST_EMAIL
        print("Get Current User Test: PASSED")


# ============================================================
# AI SYSTEMS CRUD (Inventory Module)
# ============================================================

class TestAISystemsCRUD:
    """AI Systems CRUD operations tests"""
    
    def test_create_ai_system(self, authenticated_client):
        """Test creating a new AI system"""
        unique_id = str(uuid.uuid4())[:8]
        payload = {
            "system_name": f"TEST_Sistema de Prueba {unique_id}",
            "system_description": "Sistema de prueba creado por pytest para validación de API",
            "intended_purpose": "Pruebas automatizadas de la plataforma AIGovOS",
            "ai_system_type": "generative",
            "lifecycle_status": "ideation",
            "owner_name": "Pytest Tester",
            "owner_email": "test@pytest.com",
            "geographic_scope": ["eu", "spain"],
            "affected_groups": ["employees"]
        }
        
        response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=payload)
        assert response.status_code == 200, f"Create failed: {response.text}"
        
        data = response.json()
        assert "id" in data
        assert data["system_name"] == payload["system_name"]
        assert data["system_description"] == payload["system_description"]
        assert data["ai_system_type"] == "generative"
        
        # Store for cleanup
        created_systems.append(data["id"])
        print(f"Create AI System Test: PASSED (ID: {data['id']})")
        return data
    
    def test_list_ai_systems(self, authenticated_client):
        """Test listing AI systems"""
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        print(f"List AI Systems Test: PASSED ({len(data)} systems found)")
    
    def test_get_ai_system(self, authenticated_client):
        """Test getting a specific AI system by ID"""
        # First create a system to get
        unique_id = str(uuid.uuid4())[:8]
        create_payload = {
            "system_name": f"TEST_Sistema GET {unique_id}",
            "system_description": "Sistema para prueba de GET",
            "intended_purpose": "Validar endpoint GET",
            "ai_system_type": "predictive",
            "lifecycle_status": "development"
        }
        
        create_response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=create_payload)
        assert create_response.status_code == 200
        created_id = create_response.json()["id"]
        created_systems.append(created_id)
        
        # Now GET the system
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{created_id}")
        assert response.status_code == 200
        
        data = response.json()
        assert data["id"] == created_id
        assert data["system_name"] == create_payload["system_name"]
        print(f"Get AI System Test: PASSED (ID: {created_id})")
    
    def test_update_ai_system(self, authenticated_client):
        """Test updating an AI system"""
        # Create system first
        unique_id = str(uuid.uuid4())[:8]
        create_payload = {
            "system_name": f"TEST_Sistema UPDATE {unique_id}",
            "system_description": "Descripción original",
            "intended_purpose": "Propósito original",
            "ai_system_type": "rules_based",
            "lifecycle_status": "ideation"
        }
        
        create_response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=create_payload)
        assert create_response.status_code == 200
        created_id = create_response.json()["id"]
        created_systems.append(created_id)
        
        # Update the system
        update_payload = {
            "system_description": "Descripción actualizada por pytest",
            "lifecycle_status": "pilot",
            "owner_name": "Updated Owner"
        }
        
        update_response = authenticated_client.put(f"{BASE_URL}/api/ai-systems/{created_id}", json=update_payload)
        assert update_response.status_code == 200
        
        updated_data = update_response.json()
        assert updated_data["system_description"] == update_payload["system_description"]
        assert updated_data["lifecycle_status"] == "pilot"
        
        # Verify with GET
        get_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{created_id}")
        assert get_response.status_code == 200
        assert get_response.json()["system_description"] == "Descripción actualizada por pytest"
        print(f"Update AI System Test: PASSED (ID: {created_id})")
    
    def test_delete_ai_system(self, authenticated_client):
        """Test deleting an AI system"""
        # Create system first
        unique_id = str(uuid.uuid4())[:8]
        create_payload = {
            "system_name": f"TEST_Sistema DELETE {unique_id}",
            "system_description": "Sistema para eliminar",
            "intended_purpose": "Validar DELETE",
            "ai_system_type": "hybrid",
            "lifecycle_status": "retired"
        }
        
        create_response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=create_payload)
        assert create_response.status_code == 200
        created_id = create_response.json()["id"]
        
        # Delete the system
        delete_response = authenticated_client.delete(f"{BASE_URL}/api/ai-systems/{created_id}")
        assert delete_response.status_code == 200
        
        # Verify deletion with GET (should be 404)
        get_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{created_id}")
        assert get_response.status_code == 404
        print(f"Delete AI System Test: PASSED (ID: {created_id})")
    
    def test_filter_by_status(self, authenticated_client):
        """Test filtering AI systems by lifecycle status"""
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems", params={"status": "ideation"})
        assert response.status_code == 200
        
        data = response.json()
        # All returned systems should have ideation status (or empty list is valid)
        for system in data:
            assert system.get("lifecycle_status") == "ideation"
        print(f"Filter by Status Test: PASSED ({len(data)} systems)")


# ============================================================
# CLASSIFICATION (Normative Module)
# ============================================================

class TestClassification:
    """AI System Classification tests"""
    
    def test_get_questionnaire(self, authenticated_client):
        """Test getting classification questionnaire"""
        response = authenticated_client.get(f"{BASE_URL}/api/normative/questionnaire")
        assert response.status_code == 200
        
        data = response.json()
        assert "questions" in data
        assert "startId" in data
        assert len(data["questions"]) > 0
        print(f"Get Questionnaire Test: PASSED ({len(data['questions'])} questions)")
    
    def test_classify_ai_system(self, authenticated_client):
        """Test classifying an AI system with questionnaire answers"""
        # Create a system to classify
        unique_id = str(uuid.uuid4())[:8]
        create_payload = {
            "system_name": f"TEST_Sistema Clasificar {unique_id}",
            "system_description": "Sistema para prueba de clasificación",
            "intended_purpose": "Validar flujo de clasificación",
            "ai_system_type": "generative",
            "lifecycle_status": "pilot"
        }
        
        create_response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=create_payload)
        assert create_response.status_code == 200
        created_id = create_response.json()["id"]
        created_systems.append(created_id)
        
        # Submit classification answers (minimal risk scenario)
        answers = [
            {"question_id": "P007", "answer": "2"},  # Use for all companies
            {"question_id": "P016", "answer": "2"},  # No high-risk use
            {"question_id": "P017", "answer": "2"},  # No critical infrastructure
        ]
        
        classify_response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{created_id}/classify",
            json=answers
        )
        assert classify_response.status_code == 200
        
        result = classify_response.json()
        assert "classification_result" in result
        assert "risk_level" in result["classification_result"]
        
        # Verify classification persisted in system data
        get_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{created_id}")
        assert get_response.status_code == 200
        system_data = get_response.json()
        assert system_data.get("classification_completed") == True
        assert system_data.get("risk_level") is not None
        
        print(f"Classify AI System Test: PASSED (Risk: {result['classification_result']['risk_level']})")
    
    def test_get_classification(self, authenticated_client):
        """Test getting classification details for a classified system"""
        # First classify a system
        unique_id = str(uuid.uuid4())[:8]
        create_payload = {
            "system_name": f"TEST_Sistema GetClass {unique_id}",
            "system_description": "Sistema para obtener clasificación",
            "intended_purpose": "Validar GET classification",
            "ai_system_type": "predictive",
            "lifecycle_status": "production"
        }
        
        create_response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=create_payload)
        assert create_response.status_code == 200
        created_id = create_response.json()["id"]
        created_systems.append(created_id)
        
        # Classify it
        answers = [{"question_id": "P007", "answer": "1"}]
        authenticated_client.post(f"{BASE_URL}/api/ai-systems/{created_id}/classify", json=answers)
        
        # Get classification
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{created_id}/classification")
        assert response.status_code == 200
        
        data = response.json()
        assert "risk_level" in data
        assert "system_id" in data
        print(f"Get Classification Test: PASSED (Risk: {data['risk_level']})")


# ============================================================
# TECHNICAL DOCUMENTATION
# ============================================================

class TestTechnicalDocumentation:
    """Technical Documentation module tests"""
    
    def test_update_documentation(self, authenticated_client):
        """Test updating technical documentation for a system"""
        # Create system
        unique_id = str(uuid.uuid4())[:8]
        create_payload = {
            "system_name": f"TEST_Sistema DocTecnica {unique_id}",
            "system_description": "Sistema para documentación técnica",
            "intended_purpose": "Validar documentación técnica",
            "ai_system_type": "generative",
            "lifecycle_status": "development"
        }
        
        create_response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=create_payload)
        assert create_response.status_code == 200
        created_id = create_response.json()["id"]
        created_systems.append(created_id)
        
        # Update documentation
        doc_data = {
            "provider_legal_name": "Test Provider S.A.",
            "provider_commercial_name": "TestProvider",
            "provider_address": "Calle Test 123, Madrid",
            "system_version": "1.0.0",
            "testing_methodology": "Pruebas automatizadas con pytest",
            "cybersecurity_measures": "Encriptación AES-256, TLS 1.3",
            "accuracy_level": "95% en conjunto de validación"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{created_id}/documentation",
            json=doc_data
        )
        assert response.status_code == 200
        
        result = response.json()
        assert result.get("provider_legal_name") == "Test Provider S.A."
        assert result.get("documentation_completed") == True
        print(f"Update Documentation Test: PASSED (ID: {created_id})")
    
    def test_get_documentation_status(self, authenticated_client):
        """Test getting documentation completion status"""
        # Create and document a system
        unique_id = str(uuid.uuid4())[:8]
        create_payload = {
            "system_name": f"TEST_Sistema DocStatus {unique_id}",
            "system_description": "Sistema para status de documentación",
            "intended_purpose": "Validar status de documentación",
            "ai_system_type": "hybrid",
            "lifecycle_status": "pilot"
        }
        
        create_response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json=create_payload)
        assert create_response.status_code == 200
        created_id = create_response.json()["id"]
        created_systems.append(created_id)
        
        # Add some documentation
        doc_data = {
            "provider_legal_name": "Status Test Provider",
            "system_version": "2.0.0"
        }
        authenticated_client.post(f"{BASE_URL}/api/ai-systems/{created_id}/documentation", json=doc_data)
        
        # Get status
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{created_id}/documentation/status")
        assert response.status_code == 200
        
        data = response.json()
        assert "completion_percentage" in data
        assert "filled_fields" in data
        assert "total_fields" in data
        assert data["completion_percentage"] >= 0
        print(f"Get Documentation Status Test: PASSED ({data['completion_percentage']}% complete)")


# ============================================================
# DASHBOARD
# ============================================================

class TestDashboard:
    """Dashboard stats tests"""
    
    def test_get_dashboard_stats(self, authenticated_client):
        """Test getting dashboard statistics"""
        response = authenticated_client.get(f"{BASE_URL}/api/dashboard/stats")
        assert response.status_code == 200
        
        data = response.json()
        assert "total_use_cases" in data
        assert "by_status" in data
        assert "by_risk_level" in data
        print(f"Dashboard Stats Test: PASSED (Total: {data['total_use_cases']} use cases)")


# ============================================================
# CLEANUP
# ============================================================

@pytest.fixture(scope="module", autouse=True)
def cleanup_test_data(authenticated_client):
    """Cleanup TEST_ prefixed systems after all tests"""
    yield
    # Cleanup
    for system_id in created_systems:
        try:
            authenticated_client.delete(f"{BASE_URL}/api/ai-systems/{system_id}")
            print(f"Cleaned up: {system_id}")
        except:
            pass


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
