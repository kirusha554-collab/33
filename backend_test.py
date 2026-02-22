import requests
import sys
import json
from datetime import datetime

class AdsAPITester:
    def __init__(self, base_url="https://service-board-3.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.admin_id = None
        self.test_ad_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, status_code=None, message=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED (Status: {status_code})")
        else:
            print(f"❌ {name} - FAILED (Status: {status_code}) - {message}")
        
        self.test_results.append({
            "test_name": name,
            "success": success,
            "status_code": status_code,
            "message": message
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            message = ""
            
            if not success:
                try:
                    error_data = response.json()
                    message = error_data.get('detail', 'Unknown error')
                except:
                    message = response.text[:100]

            self.log_test(name, success, response.status_code, message)
            
            if success:
                try:
                    return response.json()
                except:
                    return {"message": "Success"}
            else:
                return {}

        except Exception as e:
            self.log_test(name, False, None, str(e))
            return {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("API Root", "GET", "/", 200)

    def test_categories_endpoint(self):
        """Test categories endpoint"""
        result = self.run_test("Get Categories", "GET", "/categories", 200)
        if result and 'categories' in result:
            expected_categories = ["Электроника", "Одежда", "Мебель"]
            if set(result['categories']) == set(expected_categories):
                print(f"  ✓ Categories match expected: {result['categories']}")
                return True
            else:
                print(f"  ✗ Categories mismatch. Expected: {expected_categories}, Got: {result['categories']}")
        return False

    def test_locations_endpoint(self):
        """Test locations endpoint"""
        return self.run_test("Get Locations", "GET", "/locations", 200)

    def test_get_ads_empty(self):
        """Test getting ads when database is empty"""
        result = self.run_test("Get Ads (Empty)", "GET", "/ads", 200)
        return result is not None

    def test_admin_register(self):
        """Test admin registration"""
        admin_data = {
            "email": f"testadmin_{datetime.now().strftime('%H%M%S')}@example.com",
            "password": "TestPass123!",
            "name": "Test Administrator"
        }
        
        result = self.run_test("Admin Registration", "POST", "/admin/register", 200, admin_data)
        
        if result and 'access_token' in result:
            self.token = result['access_token']
            print(f"  ✓ Admin registered successfully, token acquired")
            return True
        return False

    def test_admin_profile(self):
        """Test getting admin profile"""
        if not self.token:
            print("❌ Admin Profile - SKIPPED (No token available)")
            return False
        
        result = self.run_test("Get Admin Profile", "GET", "/admin/me", 200)
        if result and 'email' in result and 'name' in result:
            print(f"  ✓ Admin profile: {result['name']} ({result['email']})")
            return True
        return False

    def test_admin_login(self):
        """Test admin login with wrong credentials"""
        login_data = {
            "email": "wrong@example.com",
            "password": "wrongpassword"
        }
        
        # This should fail
        result = self.run_test("Admin Login (Wrong Creds)", "POST", "/admin/login", 401, login_data)
        return True  # Success means we got expected 401

    def test_create_ad(self):
        """Test creating a new ad"""
        if not self.token:
            print("❌ Create Ad - SKIPPED (No token available)")
            return False

        ad_data = {
            "title": "Test Smartphone iPhone 15",
            "description": "Отличное состояние, все функции работают. Комплект полный.",
            "price": 75000.0,
            "category": "Электроника",
            "location": "Москва",
            "image_url": "https://via.placeholder.com/400x300?text=iPhone+15",
            "contact_phone": "+7 (999) 123-45-67",
            "contact_email": "seller@example.com"
        }
        
        result = self.run_test("Create Ad", "POST", "/admin/ads", 200, ad_data)
        
        if result and 'id' in result:
            self.test_ad_id = result['id']
            print(f"  ✓ Ad created with ID: {self.test_ad_id}")
            return True
        return False

    def test_get_ads_with_data(self):
        """Test getting ads after creating one"""
        result = self.run_test("Get Ads (With Data)", "GET", "/ads", 200)
        
        if result and isinstance(result, list) and len(result) > 0:
            print(f"  ✓ Found {len(result)} ads in catalog")
            return True
        return False

    def test_get_single_ad(self):
        """Test getting a single ad by ID"""
        if not self.test_ad_id:
            print("❌ Get Single Ad - SKIPPED (No test ad ID available)")
            return False
        
        result = self.run_test("Get Single Ad", "GET", f"/ads/{self.test_ad_id}", 200)
        
        if result and result.get('id') == self.test_ad_id:
            print(f"  ✓ Retrieved ad: {result.get('title', 'Unknown')}")
            return True
        return False

    def test_filter_ads_by_category(self):
        """Test filtering ads by category"""
        result = self.run_test("Filter Ads by Category", "GET", "/ads?category=Электроника", 200)
        return result is not None

    def test_filter_ads_by_price(self):
        """Test filtering ads by price range"""
        result = self.run_test("Filter Ads by Price", "GET", "/ads?min_price=50000&max_price=100000", 200)
        return result is not None

    def test_search_ads(self):
        """Test searching ads"""
        result = self.run_test("Search Ads", "GET", "/ads?search=iPhone", 200)
        return result is not None

    def test_update_ad(self):
        """Test updating an existing ad"""
        if not self.token or not self.test_ad_id:
            print("❌ Update Ad - SKIPPED (No token or ad ID available)")
            return False

        update_data = {
            "title": "Test Smartphone iPhone 15 Pro (Updated)",
            "price": 85000.0
        }
        
        result = self.run_test("Update Ad", "PUT", f"/admin/ads/{self.test_ad_id}", 200, update_data)
        
        if result and result.get('title') == update_data['title']:
            print(f"  ✓ Ad updated successfully")
            return True
        return False

    def test_create_ad_invalid_category(self):
        """Test creating ad with invalid category"""
        if not self.token:
            print("❌ Create Ad (Invalid Category) - SKIPPED (No token available)")
            return False

        ad_data = {
            "title": "Test Item",
            "description": "Test description",
            "price": 1000.0,
            "category": "InvalidCategory",
            "location": "Test Location",
            "image_url": "https://via.placeholder.com/300"
        }
        
        # This should fail with 400
        result = self.run_test("Create Ad (Invalid Category)", "POST", "/admin/ads", 400, ad_data)
        return True  # Success means we got expected 400

    def test_get_nonexistent_ad(self):
        """Test getting non-existent ad"""
        result = self.run_test("Get Non-existent Ad", "GET", "/ads/nonexistent-id", 404)
        return True  # Success means we got expected 404

    def test_unauthorized_admin_endpoints(self):
        """Test accessing admin endpoints without token"""
        # Temporarily remove token
        temp_token = self.token
        self.token = None
        
        # Test creating ad without auth
        ad_data = {"title": "Test", "description": "Test", "price": 100, "category": "Электроника", "location": "Test", "image_url": "test"}
        result = self.run_test("Create Ad (No Auth)", "POST", "/admin/ads", 401, ad_data)
        
        # Restore token
        self.token = temp_token
        return True  # Success means we got expected 401

    def test_delete_ad(self):
        """Test deleting an ad"""
        if not self.token or not self.test_ad_id:
            print("❌ Delete Ad - SKIPPED (No token or ad ID available)")
            return False
        
        result = self.run_test("Delete Ad", "DELETE", f"/admin/ads/{self.test_ad_id}", 200)
        
        if result:
            print(f"  ✓ Ad deleted successfully")
            
            # Verify ad is actually deleted
            deleted_check = self.run_test("Verify Ad Deleted", "GET", f"/ads/{self.test_ad_id}", 404)
            return True
        return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print(f"\n🚀 Starting Backend API Tests for Russian Marketplace")
        print(f"📡 Testing URL: {self.base_url}")
        print("="*60)
        
        # Basic API tests
        self.test_root_endpoint()
        self.test_categories_endpoint()
        self.test_locations_endpoint()
        self.test_get_ads_empty()
        
        # Admin authentication tests
        self.test_admin_register()
        self.test_admin_profile()
        self.test_admin_login()  # Test with wrong credentials
        
        # Ad CRUD operations
        self.test_create_ad()
        self.test_get_ads_with_data()
        self.test_get_single_ad()
        
        # Filtering and search tests
        self.test_filter_ads_by_category()
        self.test_filter_ads_by_price()
        self.test_search_ads()
        
        # Update operations
        self.test_update_ad()
        
        # Error handling tests
        self.test_create_ad_invalid_category()
        self.test_get_nonexistent_ad()
        self.test_unauthorized_admin_endpoints()
        
        # Cleanup
        self.test_delete_ad()
        
        # Print results
        print("\n" + "="*60)
        print(f"📊 Backend API Test Results:")
        print(f"   Tests Run: {self.tests_run}")
        print(f"   Tests Passed: {self.tests_passed}")
        print(f"   Tests Failed: {self.tests_run - self.tests_passed}")
        print(f"   Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests passed!")
            return True
        else:
            print("⚠️  Some backend tests failed. Check the logs above.")
            return False

def main():
    print("Testing Russian Marketplace Backend API")
    print("=" * 50)
    
    tester = AdsAPITester()
    success = tester.run_all_tests()
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())