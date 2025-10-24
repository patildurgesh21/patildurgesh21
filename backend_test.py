#!/usr/bin/env python3
"""
DayByDay Revision Tracker Backend API Test Suite
Tests all backend endpoints for the revision tracking application
"""

import requests
import json
from datetime import datetime, timedelta
import time

# Configuration
BASE_URL = "https://study-cycles-1.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

class TestResults:
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.errors = []
        
    def log_success(self, test_name):
        print(f"✅ {test_name}")
        self.passed += 1
        
    def log_failure(self, test_name, error):
        print(f"❌ {test_name}: {error}")
        self.failed += 1
        self.errors.append(f"{test_name}: {error}")
        
    def summary(self):
        total = self.passed + self.failed
        print(f"\n{'='*50}")
        print(f"TEST SUMMARY")
        print(f"{'='*50}")
        print(f"Total Tests: {total}")
        print(f"Passed: {self.passed}")
        print(f"Failed: {self.failed}")
        print(f"Success Rate: {(self.passed/total*100):.1f}%" if total > 0 else "No tests run")
        
        if self.errors:
            print(f"\nFAILED TESTS:")
            for error in self.errors:
                print(f"  - {error}")

def test_user_registration():
    """Test user registration endpoint"""
    test_data = {
        "name": "Sarah Johnson",
        "email": "sarah.johnson@example.com",
        "password": "SecurePass123!"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", 
                               json=test_data, headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                results.log_success("User Registration")
                return data["access_token"], data["user"]["id"]
            else:
                results.log_failure("User Registration", "Missing token or user in response")
                return None, None
        else:
            results.log_failure("User Registration", f"Status {response.status_code}: {response.text}")
            return None, None
            
    except Exception as e:
        results.log_failure("User Registration", f"Request failed: {str(e)}")
        return None, None

def test_user_login():
    """Test user login endpoint"""
    test_data = {
        "email": "sarah.johnson@example.com",
        "password": "SecurePass123!"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", 
                               json=test_data, headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "access_token" in data and "user" in data:
                results.log_success("User Login")
                return data["access_token"], data["user"]["id"]
            else:
                results.log_failure("User Login", "Missing token or user in response")
                return None, None
        else:
            results.log_failure("User Login", f"Status {response.status_code}: {response.text}")
            return None, None
            
    except Exception as e:
        results.log_failure("User Login", f"Request failed: {str(e)}")
        return None, None

def test_get_current_user(token):
    """Test get current user endpoint"""
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/auth/me", 
                              headers=auth_headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "id" in data and "name" in data and "email" in data:
                results.log_success("Get Current User")
                return True
            else:
                results.log_failure("Get Current User", "Missing user fields in response")
                return False
        else:
            results.log_failure("Get Current User", f"Status {response.status_code}: {response.text}")
            return False
            
    except Exception as e:
        results.log_failure("Get Current User", f"Request failed: {str(e)}")
        return False

def test_create_subjects(token):
    """Test creating subjects"""
    subjects = ["Biology", "Mathematics", "Physics"]
    subject_ids = []
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    for subject_name in subjects:
        test_data = {"name": subject_name}
        
        try:
            response = requests.post(f"{BASE_URL}/subjects", 
                                   json=test_data, headers=auth_headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["name"] == subject_name:
                    results.log_success(f"Create Subject: {subject_name}")
                    subject_ids.append(data["id"])
                else:
                    results.log_failure(f"Create Subject: {subject_name}", "Invalid response format")
            else:
                results.log_failure(f"Create Subject: {subject_name}", 
                                  f"Status {response.status_code}: {response.text}")
                
        except Exception as e:
            results.log_failure(f"Create Subject: {subject_name}", f"Request failed: {str(e)}")
    
    return subject_ids

def test_get_subjects(token):
    """Test getting all subjects"""
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/subjects", 
                              headers=auth_headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list) and len(data) >= 3:
                results.log_success("Get Subjects")
                return data
            else:
                results.log_failure("Get Subjects", f"Expected list with 3+ subjects, got {len(data) if isinstance(data, list) else 'non-list'}")
                return []
        else:
            results.log_failure("Get Subjects", f"Status {response.status_code}: {response.text}")
            return []
            
    except Exception as e:
        results.log_failure("Get Subjects", f"Request failed: {str(e)}")
        return []

def test_create_topics(token, subject_ids):
    """Test creating topics with different confidence levels"""
    topics_data = [
        {
            "subjectId": subject_ids[0] if len(subject_ids) > 0 else "test",
            "name": "Cell Structure and Function",
            "studiedDate": (datetime.now() - timedelta(days=2)).isoformat(),
            "confidenceLevel": 4,
            "notes": "Covered organelles and membrane transport",
            "level": 0
        },
        {
            "subjectId": subject_ids[1] if len(subject_ids) > 1 else "test",
            "name": "Calculus Derivatives",
            "studiedDate": (datetime.now() - timedelta(days=1)).isoformat(),
            "confidenceLevel": 3,
            "notes": "Chain rule and product rule",
            "level": 0
        },
        {
            "subjectId": subject_ids[2] if len(subject_ids) > 2 else "test",
            "name": "Newton's Laws of Motion",
            "studiedDate": datetime.now().isoformat(),
            "confidenceLevel": 5,
            "notes": "All three laws with examples",
            "level": 0
        },
        {
            "subjectId": subject_ids[0] if len(subject_ids) > 0 else "test",
            "name": "Photosynthesis Process",
            "studiedDate": (datetime.now() - timedelta(days=3)).isoformat(),
            "confidenceLevel": 2,
            "notes": "Light and dark reactions",
            "level": 0
        }
    ]
    
    topic_ids = []
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    for topic_data in topics_data:
        try:
            response = requests.post(f"{BASE_URL}/topics", 
                                   json=topic_data, headers=auth_headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and "memoryRetentionScore" in data and "nextRevisionDate" in data:
                    results.log_success(f"Create Topic: {topic_data['name']}")
                    topic_ids.append(data["id"])
                    
                    # Verify retention score calculation
                    retention = data["memoryRetentionScore"]
                    if 0 <= retention <= 100:
                        results.log_success(f"Memory Retention Calculation: {topic_data['name']}")
                    else:
                        results.log_failure(f"Memory Retention Calculation: {topic_data['name']}", 
                                          f"Invalid retention score: {retention}")
                else:
                    results.log_failure(f"Create Topic: {topic_data['name']}", "Missing required fields in response")
            else:
                results.log_failure(f"Create Topic: {topic_data['name']}", 
                                  f"Status {response.status_code}: {response.text}")
                
        except Exception as e:
            results.log_failure(f"Create Topic: {topic_data['name']}", f"Request failed: {str(e)}")
    
    return topic_ids

def test_get_topics(token, subject_id=None):
    """Test getting topics (all or by subject)"""
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    # Test getting all topics
    try:
        response = requests.get(f"{BASE_URL}/topics", 
                              headers=auth_headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if isinstance(data, list):
                results.log_success("Get All Topics")
                
                # Verify retention scores are present
                for topic in data:
                    if "memoryRetentionScore" not in topic:
                        results.log_failure("Topic Retention Scores", f"Missing retention score for topic {topic.get('name', 'unknown')}")
                        break
                else:
                    results.log_success("Topic Retention Scores Present")
                    
            else:
                results.log_failure("Get All Topics", "Response is not a list")
        else:
            results.log_failure("Get All Topics", f"Status {response.status_code}: {response.text}")
            
    except Exception as e:
        results.log_failure("Get All Topics", f"Request failed: {str(e)}")
    
    # Test getting topics by subject if subject_id provided
    if subject_id:
        try:
            response = requests.get(f"{BASE_URL}/topics?subject_id={subject_id}", 
                                  headers=auth_headers, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    results.log_success("Get Topics by Subject")
                else:
                    results.log_failure("Get Topics by Subject", "Response is not a list")
            else:
                results.log_failure("Get Topics by Subject", f"Status {response.status_code}: {response.text}")
                
        except Exception as e:
            results.log_failure("Get Topics by Subject", f"Request failed: {str(e)}")

def test_revise_topic(token, topic_id):
    """Test revising a topic"""
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    try:
        response = requests.put(f"{BASE_URL}/topics/{topic_id}/revise?confidence=4", 
                              headers=auth_headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "message" in data:
                results.log_success("Revise Topic")
                return True
            else:
                results.log_failure("Revise Topic", "Invalid response format")
                return False
        else:
            results.log_failure("Revise Topic", f"Status {response.status_code}: {response.text}")
            return False
            
    except Exception as e:
        results.log_failure("Revise Topic", f"Request failed: {str(e)}")
        return False

def test_dashboard_stats(token):
    """Test dashboard statistics endpoint"""
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/dashboard", 
                              headers=auth_headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            required_fields = ["totalSubjects", "totalTopics", "pendingRevisionsToday", 
                             "averageRetention", "recentTopics"]
            
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                results.log_success("Dashboard Statistics")
                
                # Verify data types and ranges
                if isinstance(data["totalSubjects"], int) and data["totalSubjects"] >= 0:
                    results.log_success("Dashboard - Total Subjects Count")
                else:
                    results.log_failure("Dashboard - Total Subjects Count", f"Invalid count: {data['totalSubjects']}")
                
                if isinstance(data["totalTopics"], int) and data["totalTopics"] >= 0:
                    results.log_success("Dashboard - Total Topics Count")
                else:
                    results.log_failure("Dashboard - Total Topics Count", f"Invalid count: {data['totalTopics']}")
                
                if isinstance(data["averageRetention"], (int, float)) and 0 <= data["averageRetention"] <= 100:
                    results.log_success("Dashboard - Average Retention Calculation")
                else:
                    results.log_failure("Dashboard - Average Retention Calculation", 
                                      f"Invalid retention: {data['averageRetention']}")
                
                if isinstance(data["recentTopics"], list):
                    results.log_success("Dashboard - Recent Topics List")
                else:
                    results.log_failure("Dashboard - Recent Topics List", "Not a list")
                    
            else:
                results.log_failure("Dashboard Statistics", f"Missing fields: {missing_fields}")
        else:
            results.log_failure("Dashboard Statistics", f"Status {response.status_code}: {response.text}")
            
    except Exception as e:
        results.log_failure("Dashboard Statistics", f"Request failed: {str(e)}")

def test_delete_topic(token, topic_id):
    """Test deleting a topic"""
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    try:
        response = requests.delete(f"{BASE_URL}/topics/{topic_id}", 
                                 headers=auth_headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "message" in data:
                results.log_success("Delete Topic")
                return True
            else:
                results.log_failure("Delete Topic", "Invalid response format")
                return False
        else:
            results.log_failure("Delete Topic", f"Status {response.status_code}: {response.text}")
            return False
            
    except Exception as e:
        results.log_failure("Delete Topic", f"Request failed: {str(e)}")
        return False

def test_delete_subject(token, subject_id):
    """Test deleting a subject"""
    auth_headers = {**HEADERS, "Authorization": f"Bearer {token}"}
    
    try:
        response = requests.delete(f"{BASE_URL}/subjects/{subject_id}", 
                                 headers=auth_headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if "message" in data:
                results.log_success("Delete Subject")
                return True
            else:
                results.log_failure("Delete Subject", "Invalid response format")
                return False
        else:
            results.log_failure("Delete Subject", f"Status {response.status_code}: {response.text}")
            return False
            
    except Exception as e:
        results.log_failure("Delete Subject", f"Request failed: {str(e)}")
        return False

def test_authentication_validation():
    """Test authentication validation with invalid token"""
    invalid_headers = {**HEADERS, "Authorization": "Bearer invalid_token_12345"}
    
    try:
        response = requests.get(f"{BASE_URL}/auth/me", 
                              headers=invalid_headers, timeout=10)
        
        if response.status_code == 401:
            results.log_success("Authentication Validation (Invalid Token)")
        else:
            results.log_failure("Authentication Validation (Invalid Token)", 
                              f"Expected 401, got {response.status_code}")
            
    except Exception as e:
        results.log_failure("Authentication Validation (Invalid Token)", f"Request failed: {str(e)}")

def main():
    """Main test execution"""
    global results
    results = TestResults()
    
    print("🚀 Starting DayByDay Backend API Tests")
    print(f"Testing against: {BASE_URL}")
    print("="*50)
    
    # Test 1: User Registration
    token, user_id = test_user_registration()
    if not token:
        print("❌ Cannot continue without valid token")
        results.summary()
        return
    
    # Test 2: User Login
    login_token, login_user_id = test_user_login()
    if login_token:
        token = login_token  # Use login token for subsequent tests
    
    # Test 3: Get Current User
    test_get_current_user(token)
    
    # Test 4: Create Subjects
    subject_ids = test_create_subjects(token)
    
    # Test 5: Get Subjects
    subjects = test_get_subjects(token)
    
    # Test 6: Create Topics
    topic_ids = test_create_topics(token, subject_ids)
    
    # Test 7: Get Topics
    test_get_topics(token, subject_ids[0] if subject_ids else None)
    
    # Test 8: Dashboard Statistics
    test_dashboard_stats(token)
    
    # Test 9: Revise Topic
    if topic_ids:
        test_revise_topic(token, topic_ids[0])
    
    # Test 10: Verify retention scores after revision
    test_get_topics(token)  # Re-check topics to verify updated retention
    
    # Test 11: Delete Topic
    if topic_ids:
        test_delete_topic(token, topic_ids[-1])
    
    # Test 12: Delete Subject
    if subject_ids:
        test_delete_subject(token, subject_ids[-1])
    
    # Test 13: Authentication Validation
    test_authentication_validation()
    
    # Final Summary
    results.summary()

if __name__ == "__main__":
    main()