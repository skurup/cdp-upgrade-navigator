#!/usr/bin/env python3
"""
Test script for the Upgrade Path Navigator API
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_health():
    """Test the health endpoint"""
    print("🔍 Testing health endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Health check passed: {data['status']}")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health check error: {e}")
        return False

def test_compatibility():
    """Test the compatibility endpoint"""
    print("🔍 Testing compatibility endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/compatibility")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Compatibility data loaded:")
            print(f"   - CM versions: {len(data['cm'])}")
            print(f"   - Runtime versions: {len(data['runtimes'])}")
            print(f"   - Platform families: {len(data['families'])}")
            return True
        else:
            print(f"❌ Compatibility check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Compatibility check error: {e}")
        return False

def test_path_calculation():
    """Test the path calculation endpoint"""
    print("🔍 Testing path calculation...")
    
    test_profile = {
        "sourceFamily": "CDP Base",
        "targetFamily": "CDP Base",
        "currentRuntime": "7.1.8",
        "targetRuntime": "7.1.9 SP1",
        "os": "RHEL",
        "osVersion": 8,
        "db": "MySQL"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/paths",
            json=test_profile,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Path calculation successful:")
            print(f"   - Paths found: {len(data['paths'])}")
            print(f"   - Risks identified: {len(data['risk'])}")
            
            for path in data['paths']:
                print(f"   - Path: {path['label']} ({'✅' if path['suitable'] else '⚠️'})")
            
            return True
        else:
            print(f"❌ Path calculation failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Path calculation error: {e}")
        return False

def test_family_versions():
    """Test the family versions endpoint"""
    print("🔍 Testing family versions endpoint...")
    
    families = ["CDP Base", "CDH", "HDP"]
    
    for family in families:
        try:
            response = requests.get(f"{BASE_URL}/family-versions/{family}")
            if response.status_code == 200:
                data = response.json()
                versions = data['versions']
                print(f"✅ {family}: {len(versions)} versions")
            else:
                print(f"❌ {family}: Failed with status {response.status_code}")
        except Exception as e:
            print(f"❌ {family}: Error - {e}")

def main():
    """Run all tests"""
    print("🚀 Testing Upgrade Path Navigator API")
    print("=" * 40)
    
    tests = [
        test_health,
        test_compatibility,
        test_path_calculation,
        test_family_versions
    ]
    
    passed = 0
    total = len(tests)
    
    for test in tests:
        if test():
            passed += 1
        print()
    
    print("=" * 40)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! API is working correctly.")
    else:
        print("⚠️  Some tests failed. Please check the API.")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)

