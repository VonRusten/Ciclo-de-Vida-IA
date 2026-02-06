#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import time

class AIGovOSAPITester:
    def __init__(self, base_url="https://compliance-hub-317.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.org_id = None
        self.use_case_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return response.json() if response.content else {}
                except:
                    return {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json().get('detail', '')
                    if error_detail:
                        error_msg += f" - {error_detail}"
                except:
                    pass
                self.log_test(name, False, error_msg)
                return None

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_health_check(self):
        """Test basic API health"""
        print("\n🔍 Testing API Health...")
        result = self.run_test("API Health Check", "GET", "", 200)
        return result is not None

    def test_user_registration(self):
        """Test user registration"""
        print("\n🔍 Testing User Registration...")
        timestamp = int(time.time())
        user_data = {
            "email": f"test_user_{timestamp}@aigovos.com",
            "password": "TestPass123!",
            "full_name": "Test User AIGovOS",
            "role": "business"
        }
        
        result = self.run_test("User Registration", "POST", "auth/register", 200, user_data)
        if result:
            self.token = result.get('access_token')
            self.user_id = result.get('user', {}).get('id')
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        print("\n🔍 Testing User Login...")
        # Try to login with a test user (this might fail if user doesn't exist)
        login_data = {
            "email": "admin@aigovos.com",
            "password": "admin123"
        }
        
        result = self.run_test("User Login (fallback)", "POST", "auth/login", 200, login_data)
        if result:
            self.token = result.get('access_token')
            self.user_id = result.get('user', {}).get('id')
            return True
        return False

    def test_get_current_user(self):
        """Test get current user info"""
        print("\n🔍 Testing Get Current User...")
        if not self.token:
            self.log_test("Get Current User", False, "No auth token available")
            return False
            
        result = self.run_test("Get Current User", "GET", "auth/me", 200)
        return result is not None

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        print("\n🔍 Testing Dashboard Stats...")
        if not self.token:
            self.log_test("Dashboard Stats", False, "No auth token available")
            return False
            
        result = self.run_test("Dashboard Stats", "GET", "dashboard/stats", 200)
        return result is not None

    def test_use_case_crud(self):
        """Test use case CRUD operations"""
        print("\n🔍 Testing Use Case CRUD...")
        if not self.token:
            self.log_test("Use Case CRUD", False, "No auth token available")
            return False

        # Create use case
        use_case_data = {
            "name": "Test AI Chatbot",
            "description": "Test chatbot for customer service automation",
            "business_unit": "Customer Service",
            "ai_system_type": "generative",
            "provider": "OpenAI",
            "model_name": "GPT-4",
            "status": "ideation",
            "purpose": "Automate customer inquiries and provide 24/7 support",
            "data_types": ["personal", "behavioral"],
            "affected_groups": ["customers", "employees"]
        }
        
        result = self.run_test("Create Use Case", "POST", "use-cases", 200, use_case_data)
        if not result:
            return False
            
        self.use_case_id = result.get('id')
        
        # List use cases
        self.run_test("List Use Cases", "GET", "use-cases", 200)
        
        # Get specific use case
        if self.use_case_id:
            self.run_test("Get Use Case", "GET", f"use-cases/{self.use_case_id}", 200)
            
            # Update use case
            update_data = {
                "status": "pilot",
                "description": "Updated test chatbot description"
            }
            self.run_test("Update Use Case", "PUT", f"use-cases/{self.use_case_id}", 200, update_data)
        
        return True

    def test_normative_classification(self):
        """Test normative classification workflow"""
        print("\n🔍 Testing Normative Classification...")
        if not self.token:
            self.log_test("Normative Classification", False, "No auth token available")
            return False

        # Get questions
        questions_result = self.run_test("Get Normative Questions", "GET", "normative/questions", 200)
        if not questions_result:
            return False

        # Classify use case (if we have one)
        if self.use_case_id and questions_result:
            # Create sample answers for first few questions
            answers = []
            for i, question in enumerate(questions_result[:3]):  # Just test first 3 questions
                answers.append({
                    "question_id": question['id'],
                    "answer": "no" if i % 2 == 0 else "sí",
                    "justification": f"Test justification for question {question['id']}"
                })
            
            classification_data = {
                "use_case_id": self.use_case_id,
                "answers": answers
            }
            
            self.run_test("Classify Use Case", "POST", "normative/classify", 200, classification_data)
        
        return True

    def test_risk_assessment(self):
        """Test risk assessment functionality"""
        print("\n🔍 Testing Risk Assessment...")
        if not self.token or not self.use_case_id:
            self.log_test("Risk Assessment", False, "No auth token or use case available")
            return False

        # Create risk assessment
        risk_data = {
            "use_case_id": self.use_case_id,
            "risks": [
                {
                    "category": "operational",
                    "description": "System may provide incorrect responses",
                    "likelihood": 3,
                    "impact": 4,
                    "controls": ["Supervisión humana", "Monitorización continua"]
                },
                {
                    "category": "technical",
                    "description": "Model bias in responses",
                    "likelihood": 2,
                    "impact": 3,
                    "controls": ["Pruebas de sesgo", "Auditoría periódica"]
                }
            ],
            "overall_assessment": "Riesgos moderados que requieren controles específicos"
        }
        
        result = self.run_test("Create Risk Assessment", "POST", "risk-assessments", 200, risk_data)
        if result:
            assessment_id = result.get('id')
            # Get risk assessment
            self.run_test("Get Risk Assessment", "GET", f"risk-assessments/{assessment_id}", 200)
            
            # List risk assessments
            self.run_test("List Risk Assessments", "GET", "risk-assessments", 200)
        
        return True

    def test_document_generation(self):
        """Test document generation with AI"""
        print("\n🔍 Testing Document Generation...")
        if not self.token or not self.use_case_id:
            self.log_test("Document Generation", False, "No auth token or use case available")
            return False

        # Test document creation (without AI generation first)
        doc_data = {
            "use_case_id": self.use_case_id,
            "document_type": "ficha_caso_uso",
            "title": "Test Document - Use Case Sheet",
            "content": "This is a test document content"
        }
        
        result = self.run_test("Create Document", "POST", "documents", 200, doc_data)
        if result:
            doc_id = result.get('id')
            # Get document
            self.run_test("Get Document", "GET", f"documents/{doc_id}", 200)
            
            # List documents
            self.run_test("List Documents", "GET", f"documents?use_case_id={self.use_case_id}", 200)

        # Test AI document generation (this might fail if API key is not configured)
        ai_doc_data = {
            "use_case_id": self.use_case_id,
            "document_type": "ficha_caso_uso",
            "title": "AI Generated - Use Case Technical Sheet"
        }
        
        # This might take longer, so we'll allow it to fail gracefully
        print("  Attempting AI document generation (may take time)...")
        try:
            result = self.run_test("Generate Document with AI", "POST", "documents/generate", 200, ai_doc_data)
        except Exception as e:
            self.log_test("Generate Document with AI", False, f"AI generation failed: {str(e)}")
        
        return True

    def test_organizations(self):
        """Test organization management (admin only)"""
        print("\n🔍 Testing Organizations...")
        if not self.token:
            self.log_test("Organizations", False, "No auth token available")
            return False

        # List organizations (might fail if not admin)
        self.run_test("List Organizations", "GET", "organizations", 200)
        
        return True

    def test_audit_logs(self):
        """Test audit log functionality"""
        print("\n🔍 Testing Audit Logs...")
        if not self.token:
            self.log_test("Audit Logs", False, "No auth token available")
            return False

        # Get audit logs
        self.run_test("Get Audit Logs", "GET", "audit-logs?limit=10", 200)
        
        return True

    def cleanup(self):
        """Clean up test data"""
        print("\n🧹 Cleaning up test data...")
        if self.use_case_id and self.token:
            # Delete the test use case
            self.run_test("Delete Test Use Case", "DELETE", f"use-cases/{self.use_case_id}", 200)

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting AIGovOS API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)

        # Basic health check
        if not self.test_health_check():
            print("❌ API is not accessible, stopping tests")
            return False

        # Authentication tests
        auth_success = self.test_user_registration()
        if not auth_success:
            # Try fallback login
            auth_success = self.test_user_login()
        
        if not auth_success:
            print("❌ Authentication failed, stopping tests")
            return False

        # Authenticated tests
        self.test_get_current_user()
        self.test_dashboard_stats()
        self.test_use_case_crud()
        self.test_normative_classification()
        self.test_risk_assessment()
        self.test_document_generation()
        self.test_organizations()
        self.test_audit_logs()

        # Cleanup
        self.cleanup()

        # Print results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 80:
            print("🎉 Backend API tests mostly successful!")
            return True
        elif success_rate >= 60:
            print("⚠️  Backend API has some issues but core functionality works")
            return True
        else:
            print("❌ Backend API has significant issues")
            return False

def main():
    tester = AIGovOSAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'total_tests': tester.tests_run,
            'passed_tests': tester.tests_passed,
            'success_rate': (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
            'results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())