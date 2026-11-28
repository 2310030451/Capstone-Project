import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

if not api_key:
    raise RuntimeError("GEMINI_API_KEY is missing from .env")

client = genai.Client(api_key=api_key)

print("Connecting to Gemini...")

response = client.models.generate_content(
    model=model,
    contents="Reply with exactly: AgentForge AI Gemini connection successful."
)

print("Gemini response:")
print(response.text)
print("GEMINI CONNECTION SUCCESSFUL")
