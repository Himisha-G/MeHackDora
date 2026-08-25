import httpx

BASE_URL = "http://127.0.0.1:8000"
USER_UUID = "test-uuid-12345"

def run_tests():
    print("=== STARTING API TESTS ===")
    
    # 1. Health check
    print("\n1. Testing /health...")
    r = httpx.get(f"{BASE_URL}/health")
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    
    # 2. Daily Quote
    print("\n2. Testing /daily_quote...")
    r = httpx.get(f"{BASE_URL}/daily_quote")
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert "quote" in r.json()
    
    # 3. Chat Invoke
    print("\n3. Testing /chat/invoke...")
    chat_payload = {
        "user_uuid": USER_UUID,
        "prompt": "I feel a bit overwhelmed today. Can we breathe?"
    }
    r = httpx.post(f"{BASE_URL}/chat/invoke", json=chat_payload)
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert "message" in r.json()
    
    # 4. Chat History
    print("\n4. Testing /chat/history...")
    r = httpx.get(f"{BASE_URL}/chat/history/{USER_UUID}")
    print(f"Status: {r.status_code}, Message Count: {len(r.json())}")
    assert r.status_code == 200
    assert len(r.json()) >= 2  # user and assistant messages
    
    # 5. Mood Check-in
    print("\n5. Testing /mood/checkin...")
    mood_payload = {
        "user_uuid": USER_UUID,
        "mood": "calm",
        "note": "Feeling slightly better after talking to GuideBot"
    }
    r = httpx.post(f"{BASE_URL}/mood/checkin", json=mood_payload)
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert r.json()["mood"] == "calm"
    
    # 6. Mood Today
    print("\n6. Testing /mood/today...")
    r = httpx.get(f"{BASE_URL}/mood/today/{USER_UUID}")
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert r.json()["checked_in"] is True
    assert r.json()["mood"] == "calm"
    
    # 7. Intentions Today (Initial fetch creates defaults)
    print("\n7. Testing /intentions/today (Initial)...")
    r = httpx.get(f"{BASE_URL}/intentions/today/{USER_UUID}")
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert r.json()["total"] == 5
    assert len(r.json()["tasks"]) == 5
    
    # 8. Intention Toggle
    print("\n8. Testing /intentions/toggle...")
    toggle_payload = {
        "user_uuid": USER_UUID,
        "task_name": "Drink Water",
        "completed": True
    }
    r = httpx.post(f"{BASE_URL}/intentions/toggle", json=toggle_payload)
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert r.json()["completed"] is True
    
    # Fetch intentions again to verify completed counts
    print("\n8.1. Verifying /intentions/today after toggle...")
    r = httpx.get(f"{BASE_URL}/intentions/today/{USER_UUID}")
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert r.json()["completed"] == 1
    
    # 9. Journal Create
    print("\n9. Testing /journal (Create)...")
    journal_payload = {
        "user_uuid": USER_UUID,
        "title": "A Mindful Reflection",
        "content": "Today I sat by the window and watched the clouds. It felt peace."
    }
    r = httpx.post(f"{BASE_URL}/journal", json=journal_payload)
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 201
    entry_id = r.json()["id"]
    
    # 10. Journal List
    print("\n10. Testing /journal (List)...")
    r = httpx.get(f"{BASE_URL}/journal/{USER_UUID}")
    print(f"Status: {r.status_code}, Entries Count: {len(r.json())}")
    assert r.status_code == 200
    assert len(r.json()) == 1
    
    # 11. Journal Update
    print("\n11. Testing /journal (Update)...")
    update_payload = {
        "title": "A Mindful Reflection (Updated)",
        "content": "Today I sat by the window, watched the clouds, and drank some tea."
    }
    r = httpx.put(f"{BASE_URL}/journal/{entry_id}", json=update_payload)
    print(f"Status: {r.status_code}, Response: {r.json()}")
    assert r.status_code == 200
    assert r.json()["title"] == "A Mindful Reflection (Updated)"
    
    # 12. Journal Delete
    print("\n12. Testing /journal (Delete)...")
    r = httpx.delete(f"{BASE_URL}/journal/{entry_id}")
    print(f"Status: {r.status_code}")
    assert r.status_code == 204
    
    # Verify list is empty
    print("\n12.1. Verifying /journal (List) after delete...")
    r = httpx.get(f"{BASE_URL}/journal/{USER_UUID}")
    print(f"Status: {r.status_code}, Entries Count: {len(r.json())}")
    assert r.status_code == 200
    assert len(r.json()) == 0
    
    print("\n=== ALL TESTS PASSED SUCCESSFULLY! ===")

if __name__ == "__main__":
    run_tests()
