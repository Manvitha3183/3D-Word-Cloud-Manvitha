import re
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.fetcher import fetch_article_text
from app.analyzer import analyze_text

app = FastAPI(title="3D Word Cloud API")

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    url: str

class WordWeight(BaseModel):
    word: str
    weight: float

class AnalyzeResponse(BaseModel):
    words: list[WordWeight]
    article_summary: str

@app.get("/")
def read_root():
    return {"message": "3D Word Cloud API is running"}

@app.post("/analyze", response_model=AnalyzeResponse)
def analyze_article(request: AnalyzeRequest):
    # Fetch article text
    text = fetch_article_text(request.url)
    
    if not text:
        raise HTTPException(status_code=400, detail="Could not fetch or parse article")
    
    # Analyze text to get keywords
    word_weights = analyze_text(text, max_words=50)
    
    if not word_weights:
        raise HTTPException(status_code=400, detail="Could not analyze article text")
    
    # Get article summary (first 3 meaningful sentences)
    sentences = re.split(r'(?<=[.!?])\s+', text)
    meaningful = [s for s in sentences if len(s.split()) > 5]
    summary_sentences = meaningful[:3]
    summary = " ".join(summary_sentences)
    
    # Truncate if too long
    if len(summary) > 500:
        summary = summary[:500] + "..."
    
    return {
        "words": word_weights,
        "article_summary": summary
    }
