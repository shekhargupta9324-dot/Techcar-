from typing import Dict, List, Optional
from fastapi import APIRouter
from pydantic import BaseModel, Field
from services.nlp_chatbot import chatbot_service

router = APIRouter()


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    history: Optional[List[Dict]] = Field(default_factory=list, max_length=50)


@router.post("/chat")
def chat(req: ChatRequest):
    reply = chatbot_service.process_message(req.message, req.history)
    return {"reply": reply}
