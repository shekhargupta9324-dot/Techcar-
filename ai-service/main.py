import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Techcar AI Microservice", version="1.0.0")

default_origins = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5000"]
extra_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
allowed_origins = list(dict.fromkeys(default_origins + extra_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

try:
    from routers import recommend, ocr, chatbot

    app.include_router(recommend.router, prefix="/api", tags=["Recommendations"])
    app.include_router(ocr.router, prefix="/api", tags=["OCR"])
    app.include_router(chatbot.router, prefix="/api", tags=["Chatbot"])
except ImportError as exc:
    print(f"Routers unavailable: {exc}")


@app.get("/", include_in_schema=False)
def root():
    return {"message": "Techcar AI service is running. See /docs for API docs."}


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "Techcar AI"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
