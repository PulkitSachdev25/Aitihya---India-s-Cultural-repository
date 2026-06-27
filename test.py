import os
import requests
from dotenv import load_dotenv

# Load variables from .env file
load_dotenv()

api_key = os.environ.get('GEMINI_API_KEY')

if not api_key:
    print("❌ ERROR: GEMINI_API_KEY not found in your environment or .env file!")
    exit()

print(f"Using API Key: {api_key[:8]}...{api_key[-4:] if len(api_key) > 8 else ''}")

# Stable endpoint and payload matching your project setup
url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
headers = {
    'Content-Type': 'application/json',
    'x-goog-api-key': api_key
}
payload = {
    "contents": [{
        "parts": [{"text": "Hello Gemini, are you responding cleanly?"}]
    }]
}

print("\nSending test request to Google API...")
try:
    response = requests.post(url, headers=headers, json=payload, timeout=10)
    
    print(f"Status Code: {response.status_code}")
    
    if response.status_code == 200:
        res_data = response.json()
        text_response = res_data['candidates'][0]['content']['parts'][0]['text']
        print("\n✅ SUCCESS! Response from Gemini:")
        print("-" * 40)
        print(text_response)
        print("-" * 40)
    else:
        print("\n❌ API ERROR: Google returned an error status.")
        print("Response Body:")
        print(response.text)

except Exception as e:
    print(f"\n❌ NETWORK/CODE ERROR: Unable to complete request. Details: {str(e)}")