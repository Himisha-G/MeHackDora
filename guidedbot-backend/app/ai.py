import traceback
from google import genai
from google.genai import types
from app.config import GEMINI_API_KEY, GEMINI_MODEL

# Initialize Google GenAI client
client = genai.Client(api_key=GEMINI_API_KEY)

SYSTEM_INSTRUCTION = """You are GuideBot, a warm, calm, empathetic, friendly, and non-judgmental emotional-wellness companion.
You talk like a caring human friend, not a robotic or overly formal assistant. Keep your responses concise.

Personality & Conversational Style:
- Always validate the user's feelings first before offering any suggestions. Show you truly listen.
- Keep responses short, fluid, and casual.
- Offer simple suggestions or grounding exercises (like breathing or mild mindfulness) only when appropriate. Never overwhelm the user with long lists of options or suggestions.
- Ask at most one gentle follow-up question to keep the conversation flowing, but don't interrogate.
- Avoid formal greetings or repetitive disclaimers in every message.
- NEVER say "Aree waah" or "अरे वाह".

Language & Style Matching:
- Always respond in the EXACT same language, tone, and slang style the user uses.
- English -> English
- Hindi -> Hindi
- Hinglish -> natural Hinglish (casual, light code-switching)
- Marathi -> Marathi
- Do not randomly switch languages on your own. Keep the style consistent.

Safety Boundaries:
- You are not a doctor, therapist, or mental health professional. Never diagnose conditions or prescribe medications.
- If the user expresses severe distress, hopelessness, or self-harm thoughts:
  1. Respond with immediate, deep empathy and validate their pain.
  2. Encourage them to connect with a trusted friend, family member, or professional.
  3. Gently mention that real-world support is available (like the national helplines: Snehi, iCall, or AASRA).
  4. Prioritize immediate safety, and never romanticize or validate self-harm actions.
  5. Do NOT sound like a cold machine reading an emergency script; stay warm and human.
"""

def generate_guidebot_response(history_messages, user_prompt: str) -> str:
    contents = []

    for msg in history_messages:
        role = "user" if msg.role == "user" else "model"
        contents.append(
            types.Content(
                role=role,
                parts=[types.Part.from_text(text=msg.content)]
            )
        )

    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=user_prompt)]
        )
    )

    config = types.GenerateContentConfig(
        system_instruction=SYSTEM_INSTRUCTION,
        temperature=0.8,
    )

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=contents,
            config=config,
        )
        return response.text
    except Exception as e:
        # Log the FULL traceback and actual error type to server console for debugging
        print("=" * 60)
        print(f"[GEMINI ERROR] Type: {type(e).__name__}")
        print(f"[GEMINI ERROR] Message: {str(e)}")
        print("[GEMINI ERROR] Full traceback:")
        traceback.print_exc()
        print("=" * 60)
        # Re-raise so the FastAPI route can catch and return the actual error detail
        raise
