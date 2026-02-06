"""
AIGovOS - Modular Entity Management API Tests
Tests for CRUD operations on Models, Datasets, Metrics, Tests
and their relational linking (Model-Dataset, Test-Dataset, Test-Metric)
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

# Store created IDs for cleanup
created_entities = {
    "models": [],
    "datasets": [],
    "metrics": [],
    "tests": []
}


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
    """Create a test system for entity management or use existing"""
    # First try to use existing system
    response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{EXISTING_SYSTEM_ID}")
    if response.status_code == 200:
        print(f"Using existing system: {EXISTING_SYSTEM_ID}")
        return EXISTING_SYSTEM_ID
    
    # Create new test system
    response = authenticated_client.post(f"{BASE_URL}/api/ai-systems", json={
        "system_name": f"TEST_ModularTest_{uuid.uuid4().hex[:8]}",
        "system_description": "Test system for modular entity testing",
        "intended_purpose": "Testing modular entity CRUD"
    })
    assert response.status_code in [200, 201]
    system_id = response.json().get("id")
    print(f"Created test system: {system_id}")
    return system_id


# ============================================================
# MODELS CRUD
# ============================================================

class TestModelsCRUD:
    """Test Model entity CRUD operations"""
    
    def test_add_model(self, authenticated_client, test_system_id):
        """Test adding an AI model to a system"""
        model_data = {
            "name": "TEST_Model_GPT5",
            "provider": "OpenAI",
            "version": "5.0",
            "architecture": "Transformer",
            "input_modalities": ["text", "image"],
            "output_modalities": ["text"],
            "intended_purposes": ["Text generation", "Code completion"]
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models",
            json=model_data
        )
        
        assert response.status_code == 200, f"Failed to add model: {response.text}"
        data = response.json()
        assert "model_id" in data
        assert data["message"] == "Model added"
        
        created_entities["models"].append(data["model_id"])
        print(f"Model added with ID: {data['model_id']}")
    
    def test_update_model(self, authenticated_client, test_system_id):
        """Test updating a model"""
        # First verify we have a model to update
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        assert sys_response.status_code == 200
        
        models = sys_response.json().get("ai_models", [])
        if not models:
            pytest.skip("No models to update")
        
        model_id = models[-1]["id"]  # Use the last model
        
        update_data = {
            "name": "TEST_Model_GPT5_Updated",
            "provider": "OpenAI",
            "version": "5.1",
            "architecture": "Transformer v2"
        }
        
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models/{model_id}",
            json=update_data
        )
        
        assert response.status_code == 200, f"Failed to update model: {response.text}"
        assert response.json()["message"] == "Model updated"
        
        # Verify update
        verify_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        updated_models = verify_response.json().get("ai_models", [])
        updated_model = next((m for m in updated_models if m["id"] == model_id), None)
        
        assert updated_model is not None
        assert updated_model["name"] == "TEST_Model_GPT5_Updated"
        print(f"Model {model_id} updated successfully")
    
    def test_delete_model(self, authenticated_client, test_system_id):
        """Test deleting a model"""
        # First add a model to delete
        model_data = {
            "name": "TEST_Model_ToDelete",
            "provider": "Test Provider"
        }
        
        add_response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models",
            json=model_data
        )
        assert add_response.status_code == 200
        model_id = add_response.json()["model_id"]
        
        # Now delete it
        delete_response = authenticated_client.delete(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models/{model_id}"
        )
        
        assert delete_response.status_code == 200, f"Failed to delete: {delete_response.text}"
        assert delete_response.json()["message"] == "Model deleted"
        
        # Verify deletion
        verify_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        models = verify_response.json().get("ai_models", [])
        assert not any(m["id"] == model_id for m in models)
        print(f"Model {model_id} deleted successfully")


# ============================================================
# DATASETS CRUD
# ============================================================

class TestDatasetsCRUD:
    """Test Dataset entity CRUD operations"""
    
    def test_add_dataset(self, authenticated_client, test_system_id):
        """Test adding a dataset to a system"""
        dataset_data = {
            "name": "TEST_Dataset_Training",
            "purpose": "training",
            "modalities": ["Texto", "Imagen"],
            "size": "100GB",
            "language_characteristics": "Spanish, English, French"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/datasets",
            json=dataset_data
        )
        
        assert response.status_code == 200, f"Failed to add dataset: {response.text}"
        data = response.json()
        assert "dataset_id" in data
        assert data["message"] == "Dataset added"
        
        created_entities["datasets"].append(data["dataset_id"])
        print(f"Dataset added with ID: {data['dataset_id']}")
    
    def test_add_validation_dataset(self, authenticated_client, test_system_id):
        """Test adding a validation dataset"""
        dataset_data = {
            "name": "TEST_Dataset_Validation",
            "purpose": "validation",
            "modalities": ["Datos estructurados"],
            "size": "10GB"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/datasets",
            json=dataset_data
        )
        
        assert response.status_code == 200
        created_entities["datasets"].append(response.json()["dataset_id"])
        print(f"Validation dataset added")
    
    def test_add_test_dataset(self, authenticated_client, test_system_id):
        """Test adding a test purpose dataset"""
        dataset_data = {
            "name": "TEST_Dataset_Test",
            "purpose": "test",
            "modalities": ["Audio", "Video"],
            "size": "5GB"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/datasets",
            json=dataset_data
        )
        
        assert response.status_code == 200
        created_entities["datasets"].append(response.json()["dataset_id"])
        print(f"Test dataset added")
    
    def test_update_dataset(self, authenticated_client, test_system_id):
        """Test updating a dataset"""
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        datasets = sys_response.json().get("datasets", [])
        
        if not datasets:
            pytest.skip("No datasets to update")
        
        dataset_id = datasets[-1]["id"]
        
        update_data = {
            "name": "TEST_Dataset_Updated",
            "purpose": "validation",
            "size": "200GB"
        }
        
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/datasets/{dataset_id}",
            json=update_data
        )
        
        assert response.status_code == 200
        print(f"Dataset {dataset_id} updated successfully")
    
    def test_delete_dataset(self, authenticated_client, test_system_id):
        """Test deleting a dataset"""
        dataset_data = {"name": "TEST_Dataset_ToDelete", "purpose": "training"}
        
        add_response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/datasets",
            json=dataset_data
        )
        assert add_response.status_code == 200
        dataset_id = add_response.json()["dataset_id"]
        
        delete_response = authenticated_client.delete(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/datasets/{dataset_id}"
        )
        
        assert delete_response.status_code == 200
        assert delete_response.json()["message"] == "Dataset deleted"
        print(f"Dataset {dataset_id} deleted successfully")


# ============================================================
# METRICS CRUD
# ============================================================

class TestMetricsCRUD:
    """Test Metric entity CRUD operations"""
    
    def test_add_metric(self, authenticated_client, test_system_id):
        """Test adding a metric to a system"""
        metric_data = {
            "name": "TEST_Metric_Precision",
            "purpose": "Measure prediction precision",
            "acceptance_threshold": ">= 0.90",
            "frequency": "Daily",
            "actions_on_failure": "Alert and retrain"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/metrics",
            json=metric_data
        )
        
        assert response.status_code == 200, f"Failed to add metric: {response.text}"
        data = response.json()
        assert "metric_id" in data
        
        created_entities["metrics"].append(data["metric_id"])
        print(f"Metric added with ID: {data['metric_id']}")
    
    def test_add_multiple_metrics(self, authenticated_client, test_system_id):
        """Test adding multiple metrics"""
        metrics = [
            {"name": "TEST_Metric_F1Score", "acceptance_threshold": ">= 0.85"},
            {"name": "TEST_Metric_Recall", "acceptance_threshold": ">= 0.80"},
            {"name": "TEST_Metric_Latency", "acceptance_threshold": "< 100ms"}
        ]
        
        for metric in metrics:
            response = authenticated_client.post(
                f"{BASE_URL}/api/ai-systems/{test_system_id}/metrics",
                json=metric
            )
            assert response.status_code == 200
            created_entities["metrics"].append(response.json()["metric_id"])
        
        print(f"Added {len(metrics)} metrics successfully")
    
    def test_update_metric(self, authenticated_client, test_system_id):
        """Test updating a metric"""
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        metrics = sys_response.json().get("metrics", [])
        
        if not metrics:
            pytest.skip("No metrics to update")
        
        metric_id = metrics[-1]["id"]
        
        update_data = {
            "name": "TEST_Metric_Updated",
            "acceptance_threshold": ">= 0.99",
            "frequency": "Hourly"
        }
        
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/metrics/{metric_id}",
            json=update_data
        )
        
        assert response.status_code == 200
        print(f"Metric {metric_id} updated successfully")
    
    def test_delete_metric(self, authenticated_client, test_system_id):
        """Test deleting a metric"""
        metric_data = {"name": "TEST_Metric_ToDelete"}
        
        add_response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/metrics",
            json=metric_data
        )
        assert add_response.status_code == 200
        metric_id = add_response.json()["metric_id"]
        
        delete_response = authenticated_client.delete(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/metrics/{metric_id}"
        )
        
        assert delete_response.status_code == 200
        print(f"Metric {metric_id} deleted successfully")


# ============================================================
# TESTS/ENSAYOS CRUD
# ============================================================

class TestTestsCRUD:
    """Test Tests/Ensayos entity CRUD operations"""
    
    def test_add_test(self, authenticated_client, test_system_id):
        """Test adding a test/ensayo to a system"""
        test_data = {
            "name": "TEST_Ensayo_Validation",
            "phase": "verification",
            "system_version": "1.0.0",
            "functional_description": "Comprehensive validation test",
            "result": "Pending"
        }
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/tests",
            json=test_data
        )
        
        assert response.status_code == 200, f"Failed to add test: {response.text}"
        data = response.json()
        assert "test_id" in data
        
        created_entities["tests"].append(data["test_id"])
        print(f"Test added with ID: {data['test_id']}")
    
    def test_update_test(self, authenticated_client, test_system_id):
        """Test updating a test"""
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        tests = sys_response.json().get("tests", [])
        
        if not tests:
            pytest.skip("No tests to update")
        
        test_id = tests[-1]["id"]
        
        update_data = {
            "name": "TEST_Ensayo_Updated",
            "phase": "production",
            "result": "Passed"
        }
        
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/tests/{test_id}",
            json=update_data
        )
        
        assert response.status_code == 200
        print(f"Test {test_id} updated successfully")
    
    def test_delete_test(self, authenticated_client, test_system_id):
        """Test deleting a test"""
        test_data = {"name": "TEST_Ensayo_ToDelete"}
        
        add_response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/tests",
            json=test_data
        )
        assert add_response.status_code == 200
        test_id = add_response.json()["test_id"]
        
        delete_response = authenticated_client.delete(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/tests/{test_id}"
        )
        
        assert delete_response.status_code == 200
        print(f"Test {test_id} deleted successfully")


# ============================================================
# RELATIONAL LINKING
# ============================================================

class TestRelationalLinking:
    """Test Model-Dataset, Test-Dataset, Test-Metric linking"""
    
    def test_link_model_to_dataset(self, authenticated_client, test_system_id):
        """Test linking a model to a dataset"""
        # Get current system state
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        system = sys_response.json()
        
        models = system.get("ai_models", [])
        datasets = system.get("datasets", [])
        
        if not models or not datasets:
            pytest.skip("Need at least 1 model and 1 dataset to test linking")
        
        model_id = models[0]["id"]
        dataset_id = datasets[0]["id"]
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models/{model_id}/datasets/{dataset_id}"
        )
        
        assert response.status_code == 200, f"Failed to link: {response.text}"
        assert response.json()["message"] == "Dataset linked to model"
        
        # Verify linkage
        verify_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        updated_models = verify_response.json().get("ai_models", [])
        linked_model = next((m for m in updated_models if m["id"] == model_id), None)
        
        assert linked_model is not None
        assert dataset_id in linked_model.get("dataset_ids", [])
        print(f"Successfully linked model {model_id} to dataset {dataset_id}")
    
    def test_link_test_to_dataset(self, authenticated_client, test_system_id):
        """Test linking a test to a dataset"""
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        system = sys_response.json()
        
        tests = system.get("tests", [])
        datasets = system.get("datasets", [])
        
        if not tests or not datasets:
            pytest.skip("Need at least 1 test and 1 dataset to test linking")
        
        test_id = tests[0]["id"]
        dataset_id = datasets[0]["id"]
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/tests/{test_id}/datasets/{dataset_id}"
        )
        
        assert response.status_code == 200
        assert response.json()["message"] == "Dataset linked to test"
        
        # Verify linkage
        verify_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        updated_tests = verify_response.json().get("tests", [])
        linked_test = next((t for t in updated_tests if t["id"] == test_id), None)
        
        assert linked_test is not None
        assert dataset_id in linked_test.get("dataset_ids", [])
        print(f"Successfully linked test {test_id} to dataset {dataset_id}")
    
    def test_link_test_to_metric(self, authenticated_client, test_system_id):
        """Test linking a test to a metric"""
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        system = sys_response.json()
        
        tests = system.get("tests", [])
        metrics = system.get("metrics", [])
        
        if not tests or not metrics:
            pytest.skip("Need at least 1 test and 1 metric to test linking")
        
        test_id = tests[0]["id"]
        metric_id = metrics[0]["id"]
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/tests/{test_id}/metrics/{metric_id}"
        )
        
        assert response.status_code == 200
        assert response.json()["message"] == "Metric linked to test"
        
        # Verify linkage
        verify_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        updated_tests = verify_response.json().get("tests", [])
        linked_test = next((t for t in updated_tests if t["id"] == test_id), None)
        
        assert linked_test is not None
        assert metric_id in linked_test.get("metric_ids", [])
        print(f"Successfully linked test {test_id} to metric {metric_id}")
    
    def test_idempotent_linking(self, authenticated_client, test_system_id):
        """Test that linking same entities twice doesn't duplicate"""
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        system = sys_response.json()
        
        models = system.get("ai_models", [])
        datasets = system.get("datasets", [])
        
        if not models or not datasets:
            pytest.skip("Need entities to test idempotent linking")
        
        model_id = models[0]["id"]
        dataset_id = datasets[0]["id"]
        
        # Link twice
        authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models/{model_id}/datasets/{dataset_id}"
        )
        authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models/{model_id}/datasets/{dataset_id}"
        )
        
        # Verify no duplicates
        verify_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        updated_models = verify_response.json().get("ai_models", [])
        linked_model = next((m for m in updated_models if m["id"] == model_id), None)
        
        dataset_ids = linked_model.get("dataset_ids", [])
        # Count occurrences of dataset_id
        count = sum(1 for d in dataset_ids if d == dataset_id)
        assert count <= 1, f"Dataset linked multiple times: {count}"
        print("Idempotent linking verified - no duplicates")


# ============================================================
# ERROR HANDLING
# ============================================================

class TestErrorHandling:
    """Test error handling for modular entities"""
    
    def test_update_nonexistent_model(self, authenticated_client, test_system_id):
        """Test updating a model that doesn't exist"""
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models/nonexistent-id",
            json={"name": "Test"}
        )
        assert response.status_code == 404
        print("Correctly returned 404 for nonexistent model")
    
    def test_update_nonexistent_dataset(self, authenticated_client, test_system_id):
        """Test updating a dataset that doesn't exist"""
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/datasets/nonexistent-id",
            json={"name": "Test", "purpose": "training"}
        )
        assert response.status_code == 404
        print("Correctly returned 404 for nonexistent dataset")
    
    def test_update_nonexistent_metric(self, authenticated_client, test_system_id):
        """Test updating a metric that doesn't exist"""
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/metrics/nonexistent-id",
            json={"name": "Test"}
        )
        assert response.status_code == 404
        print("Correctly returned 404 for nonexistent metric")
    
    def test_update_nonexistent_test(self, authenticated_client, test_system_id):
        """Test updating a test that doesn't exist"""
        response = authenticated_client.put(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/tests/nonexistent-id",
            json={"name": "Test"}
        )
        assert response.status_code == 404
        print("Correctly returned 404 for nonexistent test")
    
    def test_link_nonexistent_model_to_dataset(self, authenticated_client, test_system_id):
        """Test linking nonexistent model to dataset"""
        sys_response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        datasets = sys_response.json().get("datasets", [])
        
        if not datasets:
            pytest.skip("Need at least 1 dataset")
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{test_system_id}/models/nonexistent-id/datasets/{datasets[0]['id']}"
        )
        assert response.status_code == 404
        print("Correctly returned 404 for linking nonexistent model")
    
    def test_entities_on_nonexistent_system(self, authenticated_client):
        """Test operations on nonexistent system"""
        fake_id = "nonexistent-system-id"
        
        response = authenticated_client.post(
            f"{BASE_URL}/api/ai-systems/{fake_id}/models",
            json={"name": "Test"}
        )
        assert response.status_code == 404
        print("Correctly returned 404 for operations on nonexistent system")


# ============================================================
# FINAL STATE VERIFICATION
# ============================================================

class TestFinalState:
    """Verify final state of the system after all tests"""
    
    def test_system_integrity(self, authenticated_client, test_system_id):
        """Verify system still has proper structure after tests"""
        response = authenticated_client.get(f"{BASE_URL}/api/ai-systems/{test_system_id}")
        assert response.status_code == 200
        
        system = response.json()
        
        # Verify all entity arrays exist
        assert "ai_models" in system
        assert "datasets" in system
        assert "metrics" in system
        assert "tests" in system
        
        # Verify arrays are lists
        assert isinstance(system["ai_models"], list)
        assert isinstance(system["datasets"], list)
        assert isinstance(system["metrics"], list)
        assert isinstance(system["tests"], list)
        
        print(f"Final state - Models: {len(system['ai_models'])}, Datasets: {len(system['datasets'])}, Metrics: {len(system['metrics'])}, Tests: {len(system['tests'])}")
        print("System integrity verified")
