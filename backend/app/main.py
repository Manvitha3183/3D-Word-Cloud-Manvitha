from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from app.fetcher import fetch_article_text
from app.analyzer import analyze_text

app = FastAPI(title="3D Word Cloud API")

# Allow frontend to connect to backend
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
    article_preview: str

@app.get("/")
def read_root():
    return {"message": "3D Word Cloud API is running"}

@app.post("/analyze", response_model=AnalyzeResponse)
def analyze_article(request: AnalyzeRequest):
    """
    Analyze a news article and return word cloud data.
    """
    # Fetch article text
    text = fetch_article_text(request.url)
    
    if not text:
        raise HTTPException(status_code=400, detail="Could not fetch or parse article")
    
    # Analyze text to get keywords
    word_weights = analyze_text(text, max_words=50)
    
    if not word_weights:
        raise HTTPException(status_code=400, detail="Could not analyze article text")
    
    # Get article preview (first 200 characters)
    preview = text[:200] + "..." if len(text) > 200 else text
    
    return {
        "words": word_weights,
        "article_preview": preview
    }