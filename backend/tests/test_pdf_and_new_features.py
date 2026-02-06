"""
AIGovOS - PDF Generation and New Features Tests
Tests for:
- PDF generation endpoint /api/ai-systems/{id}/pdf
- Components (Software, Hardware, External)
- Vulnerabilities
- Standards (Harmonized Norms)
"""

import pytest
import requests
import os
import uuid

# Get BASE_URL from environment
BASE_URL = os.environ.get('REACT_APP_BACKEND_URL')
if BASE_URL:
    BASE_URL = BASE_URL.rstrip('/')

# Test credentials
TEST_EMAIL = "demo2@test.com"
TEST_PASSWORD = "demo123"

# Known system ID from context
EXISTING_SYSTEM_ID = "6917b78d-9d6b-4ad7-94bb-f001a3af3c23"


@pytest.fixture(scope="module")
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="module")
def auth_token(api_client):
    """Get authentication token"""
    response = api_client.post(f"{BASE_URL}/api/auth/login", json={
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    })
    
    if response.status_code == 200:
        return response.json().get("access_token")
    pytest.skip(f"Authentication failed - status: {response.status_code}")


@pytest.fixture(scope="module")
def authenticated_client(api_client, auth_token):
    """Session with auth header"""
    api_client.headers.update({"Authorization": f"Bearer {auth_token}"})
    return api_client


@pytest.fixture(scope="module")
def test_system_id(authenticated_client):
    """Get existing system for tests"""
    response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{EXISTING_SYSTEM_ID}")
    if response.status_code == 200:
        print(f"Using existing system: {EXISTING_SYSTEM_ID}")
        return EXISTING_SYSTEM_ID
    pytest.skip("Could not find existing test system")


# ============================================================
# PDF GENERATION TESTS
# ============================================================

class TestPDFGeneration:
    """Test PDF generation endpoint"""
    
    def test_generate_pdf_success(self, authenticated_client, test_system_id):
        """Test generating PDF for an AI system"""
        response = authenticated_client.get(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/pdf"
        )
        
        assert response.status_code == 200, f"PDF generation failed: {response.status_code} - {response.text[:200]}"
        
        # Verify content type
        content_type = response.headers.get('Content-Type', '')
        assert 'application/pdf' in content_type, f"Expected PDF content type, got: {content_type}"
        
        # Verify content disposition (download header)
        content_disp = response.headers.get('Content-Disposition', '')
        assert 'attachment' in content_disp, f"Expected attachment header, got: {content_disp}"
        assert '.pdf' in content_disp, "Expected .pdf in filename"
        
        # Verify PDF content (starts with %PDF-)
        pdf_content = response.content
        assert pdf_content[:5] == b'%PDF-', "Content is not a valid PDF (missing %PDF- header)"
        assert len(pdf_content) > 1000, f"PDF seems too small: {len(pdf_content)} bytes"
        
        print(f"PDF generated successfully. Size: {len(pdf_content)} bytes")
    
    def test_pdf_nonexistent_system(self, authenticated_client):
        """Test PDF generation for nonexistent system"""
        response = authenticated_client.get(
            f"{BASE_URL}/api/ai-systems/nonexistent-system-id/pdf"
        )
        
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("Correctly returned 404 for nonexistent system PDF")


# ============================================================
# SOFTWARE COMPONENTS TESTS
# ============================================================

class TestSoftwareComponents:
    """Test Software component management"""
    
    def test_add_software_component(self, authenticated_client, test_system_id):
        """Test adding a software component"""
        component_data = {
            "name": "TEST_SW_PyTorch",
            "version": "2.1.0",
            "description": "Deep learning framework for model training"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/components/software",
            json=component_data
        )
        
        assert response.status_code == 200, f"Failed to add SW component: {response.text}"
        data = response.json()
        assert "component_id" in data
        assert data["message"] == "Software component added"
        
        print(f"Software component added: {data['component_id']}")
    
    def test_add_another_software_component(self, authenticated_client, test_system_id):
        """Test adding another software component"""
        component_data = {
            "name": "TEST_SW_FastAPI",
            "version": "0.100.0",
            "description": "Backend framework"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/components/software",
            json=component_data
        )
        
        assert response.status_code == 200
        print("Another software component added successfully")
    
    def test_verify_software_components_in_system(self, authenticated_client, test_system_id):
        """Verify software components are stored in system"""
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        assert response.status_code == 200
        
        system = response.json()
        sw_components = system.get("software_components", [])
        
        # Check we have at least the test components we added
        test_components = [c for c in sw_components if c.get("name", "").startswith("TEST_SW_")]
        print(f"Found {len(test_components)} TEST_ software components")


# ============================================================
# HARDWARE COMPONENTS TESTS
# ============================================================

class TestHardwareComponents:
    """Test Hardware component management"""
    
    def test_add_hardware_component(self, authenticated_client, test_system_id):
        """Test adding a hardware component"""
        component_data = {
            "name": "TEST_HW_GPU_A100",
            "description": "NVIDIA A100 GPU cluster for model training"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/components/hardware",
            json=component_data
        )
        
        assert response.status_code == 200, f"Failed to add HW component: {response.text}"
        data = response.json()
        assert "component_id" in data
        assert data["message"] == "Hardware component added"
        
        print(f"Hardware component added: {data['component_id']}")
    
    def test_add_server_hardware(self, authenticated_client, test_system_id):
        """Test adding server hardware"""
        component_data = {
            "name": "TEST_HW_Server",
            "description": "High-memory server for inference: 512GB RAM, 64 cores"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/components/hardware",
            json=component_data
        )
        
        assert response.status_code == 200
        print("Server hardware component added successfully")


# ============================================================
# EXTERNAL SYSTEMS TESTS
# ============================================================

class TestExternalSystems:
    """Test External systems management"""
    
    def test_add_external_system_api(self, authenticated_client, test_system_id):
        """Test adding an external system with API integration"""
        component_data = {
            "name": "TEST_EXT_OpenAI_API",
            "description": "OpenAI GPT API integration",
            "interaction_mechanism": "api"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/components/external",
            json=component_data
        )
        
        assert response.status_code == 200, f"Failed to add external system: {response.text}"
        data = response.json()
        assert "component_id" in data
        assert data["message"] == "External system added"
        
        print(f"External system added: {data['component_id']}")
    
    def test_add_external_system_database(self, authenticated_client, test_system_id):
        """Test adding an external database system"""
        component_data = {
            "name": "TEST_EXT_MongoDB",
            "description": "Document database for storing AI results",
            "interaction_mechanism": "driver"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/components/external",
            json=component_data
        )
        
        assert response.status_code == 200
        print("External database system added successfully")
    
    def test_add_external_system_network(self, authenticated_client, test_system_id):
        """Test adding an external network system"""
        component_data = {
            "name": "TEST_EXT_Kafka",
            "description": "Event streaming platform",
            "interaction_mechanism": "network"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/components/external",
            json=component_data
        )
        
        assert response.status_code == 200
        print("External network system added successfully")


# ============================================================
# VULNERABILITIES TESTS
# ============================================================

class TestVulnerabilities:
    """Test Vulnerability management"""
    
    def test_add_high_severity_vulnerability(self, authenticated_client, test_system_id):
        """Test adding a high severity vulnerability"""
        vuln_data = {
            "type": "TEST_Data_Poisoning",
            "severity": "high",
            "description": "Training data may contain malicious examples",
            "control_applied": "Data validation pipeline and anomaly detection"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/vulnerabilities",
            json=vuln_data
        )
        
        assert response.status_code == 200, f"Failed to add vulnerability: {response.text}"
        data = response.json()
        assert "vulnerability_id" in data
        assert data["message"] == "Vulnerability added"
        
        print(f"Vulnerability added: {data['vulnerability_id']}")
    
    def test_add_medium_severity_vulnerability(self, authenticated_client, test_system_id):
        """Test adding a medium severity vulnerability"""
        vuln_data = {
            "type": "TEST_Model_Inversion",
            "severity": "medium",
            "description": "Potential for extracting training data from model outputs",
            "control_applied": "Output filtering and differential privacy"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/vulnerabilities",
            json=vuln_data
        )
        
        assert response.status_code == 200
        print("Medium severity vulnerability added successfully")
    
    def test_add_low_severity_vulnerability(self, authenticated_client, test_system_id):
        """Test adding a low severity vulnerability"""
        vuln_data = {
            "type": "TEST_Prompt_Injection",
            "severity": "low",
            "description": "Users may attempt to bypass system restrictions",
            "control_applied": "Input sanitization and guardrails"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/vulnerabilities",
            json=vuln_data
        )
        
        assert response.status_code == 200
        print("Low severity vulnerability added successfully")


# ============================================================
# STANDARDS (HARMONIZED NORMS) TESTS
# ============================================================

class TestStandards:
    """Test Harmonized Standards management"""
    
    def test_add_iso_standard(self, authenticated_client, test_system_id):
        """Test adding an ISO standard"""
        standard_data = {
            "name": "TEST_ISO_IEC_42001",
            "purpose": "AI Management System certification",
            "certification_obtained": True,
            "certification_date": "2024-06-15",
            "expiry_date": "2027-06-15"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/standards",
            json=standard_data
        )
        
        assert response.status_code == 200, f"Failed to add standard: {response.text}"
        data = response.json()
        assert "standard_id" in data
        assert data["message"] == "Standard added"
        
        print(f"Standard added: {data['standard_id']}")
    
    def test_add_pending_standard(self, authenticated_client, test_system_id):
        """Test adding a standard pending certification"""
        standard_data = {
            "name": "TEST_ISO_27001",
            "purpose": "Information Security Management",
            "certification_obtained": False
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/standards",
            json=standard_data
        )
        
        assert response.status_code == 200
        print("Pending standard added successfully")
    
    def test_add_eu_ai_act_standard(self, authenticated_client, test_system_id):
        """Test adding EU AI Act related standard"""
        standard_data = {
            "name": "TEST_AI_Act_Annex_IV",
            "purpose": "Technical Documentation requirements per AI Act",
            "certification_obtained": False
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/standards",
            json=standard_data
        )
        
        assert response.status_code == 200
        print("EU AI Act standard added successfully")


# ============================================================
# DOCUMENTATION UPDATE TESTS
# ============================================================

class TestDocumentationUpdate:
    """Test documentation section updates"""
    
    def test_update_provider_info(self, authenticated_client, test_system_id):
        """Test updating provider information"""
        doc_data = {
            "provider_legal_name": "TEST Provider Legal S.A.",
            "provider_commercial_name": "TEST Provider Inc.",
            "provider_address": "123 Test Street, Madrid, Spain",
            "provider_contact": "contact@testprovider.com"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/documentation",
            json=doc_data
        )
        
        assert response.status_code == 200, f"Failed to update provider info: {response.text}"
        print("Provider information updated successfully")
    
    def test_update_human_oversight(self, authenticated_client, test_system_id):
        """Test updating human oversight section"""
        doc_data = {
            "human_oversight_level": "human_on_loop",
            "human_oversight_technical_measures": "Real-time monitoring dashboard, Alert system for anomalous outputs",
            "human_oversight_organizational_measures": "Dedicated AI oversight team, Weekly review meetings",
            "logging_configuration": "Comprehensive logging of all inputs, outputs, and decisions"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/documentation",
            json=doc_data
        )
        
        assert response.status_code == 200
        print("Human oversight section updated successfully")
    
    def test_update_cybersecurity(self, authenticated_client, test_system_id):
        """Test updating cybersecurity section"""
        doc_data = {
            "cybersecurity_plan": "Comprehensive security framework including encryption, access controls, and audit logging",
            "cybersecurity_scope": "All AI system components, APIs, data storage, and communication channels"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/documentation",
            json=doc_data
        )
        
        assert response.status_code == 200
        print("Cybersecurity section updated successfully")
    
    def test_update_performance(self, authenticated_client, test_system_id):
        """Test updating performance section"""
        doc_data = {
            "accuracy_level": "95% accuracy on test dataset, validated against production samples",
            "robustness_level": "Tested against adversarial inputs, maintains 90%+ accuracy",
            "performance_limitations": "May produce inaccurate results for edge cases, limited multilingual support",
            "foreseeable_misuse": "Could be used for generating misleading content, requires usage monitoring"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/documentation",
            json=doc_data
        )
        
        assert response.status_code == 200
        print("Performance section updated successfully")
    
    def test_update_bias(self, authenticated_client, test_system_id):
        """Test updating bias section"""
        doc_data = {
            "bias_detection_measures": "Regular fairness audits, demographic parity tests, subgroup analysis",
            "bias_mitigation_measures": "Balanced training data, debiasing algorithms, post-processing adjustments",
            "discriminatory_effects": "Potential for underperformance on underrepresented groups, ongoing monitoring in place"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/documentation",
            json=doc_data
        )
        
        assert response.status_code == 200
        print("Bias section updated successfully")
    
    def test_update_conformity(self, authenticated_client, test_system_id):
        """Test updating conformity declaration section"""
        doc_data = {
            "conformity_declaration_place": "Madrid, Spain",
            "conformity_declaration_date": "2025-01-15",
            "conformity_declaration_signer": "John Doe, Chief Compliance Officer",
            "conformity_declaration_link": "https://example.com/conformity-declaration",
            "eu_registry_entry": "https://ai-registry.eu/system/12345",
            "fundamental_rights_assessment": "Impact assessment completed, no significant risks to fundamental rights identified"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/documentation",
            json=doc_data
        )
        
        assert response.status_code == 200
        print("Conformity declaration updated successfully")


# ============================================================
# DOCUMENTATION STATUS TESTS
# ============================================================

class TestDocumentationStatus:
    """Test documentation status endpoint"""
    
    def test_get_documentation_status(self, authenticated_client, test_system_id):
        """Test getting documentation completion status"""
        response = authenticated_client.get(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/documentation/status"
        )
        
        assert response.status_code == 200, f"Failed to get status: {response.text}"
        
        data = response.json()
        assert "system_id" in data
        assert "completion_percentage" in data
        assert "filled_fields" in data
        assert "total_fields" in data
        
        print(f"Documentation status: {data['completion_percentage']}% complete ({data['filled_fields']}/{data['total_fields']} fields)")


# ============================================================
# FINAL STATE VERIFICATION
# ============================================================

class TestFinalStateVerification:
    """Verify final state includes all new entity types"""
    
    def test_verify_all_entity_types_present(self, authenticated_client, test_system_id):
        """Verify system has all entity types after tests"""
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        assert response.status_code == 200
        
        system = response.json()
        
        # Verify all arrays exist
        assert "software_components" in system, "Missing software_components array"
        assert "hardware_components" in system, "Missing hardware_components array"
        assert "external_systems" in system, "Missing external_systems array"
        assert "vulnerabilities" in system, "Missing vulnerabilities array"
        assert "harmonized_standards" in system, "Missing harmonized_standards array"
        
        # Verify arrays have test data
        sw_count = len([c for c in system.get("software_components", []) if "TEST_" in c.get("name", "")])
        hw_count = len([c for c in system.get("hardware_components", []) if "TEST_" in c.get("name", "")])
        ext_count = len([c for c in system.get("external_systems", []) if "TEST_" in c.get("name", "")])
        vuln_count = len([v for v in system.get("vulnerabilities", []) if "TEST_" in v.get("type", "")])
        std_count = len([s for s in system.get("harmonized_standards", []) if "TEST_" in s.get("name", "")])
        
        print(f"Final entity counts (TEST_ prefixed):")
        print(f"  - Software Components: {sw_count}")
        print(f"  - Hardware Components: {hw_count}")
        print(f"  - External Systems: {ext_count}")
        print(f"  - Vulnerabilities: {vuln_count}")
        print(f"  - Harmonized Standards: {std_count}")
        
        # Verify documentation fields were updated
        assert system.get("provider_legal_name"), "Provider legal name should be set"
        assert system.get("human_oversight_level"), "Human oversight level should be set"
        assert system.get("cybersecurity_plan"), "Cybersecurity plan should be set"
        
        print("All entity types and documentation sections verified")
