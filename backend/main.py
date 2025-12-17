from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from miner import KeywordMiner
from analyzer import KeywordAnalyzer
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class KeywordRequest(BaseModel):
    seed_keyword: str
    strategies: List[str] = ["alphabet", "wildcard", "questions"]

class AnalyzeRequest(BaseModel):
    keyword: str

@app.post("/api/mine")
async def mine_keywords(request: KeywordRequest):
    miner = KeywordMiner()
    results = await miner.mine(request.seed_keyword, request.strategies)
    return {"results": results}

@app.post("/api/analyze")
async def analyze_keyword(request: AnalyzeRequest):
    analyzer = KeywordAnalyzer()
    analysis = await analyzer.analyze(request.keyword)
    return analysis

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
