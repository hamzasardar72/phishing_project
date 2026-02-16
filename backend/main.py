from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import DashboardData, ProcessedDataResponse, RecommendationRequest, RecommendationResponse
from engine import DataEngine
from typing import Dict, Any

app = FastAPI(title="IntelliVista API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session store (could be replaced with Redis/DB)
sessions: Dict[str, Any] = {}

@app.get("/")
async def root():
    return {"message": "IntelliVista API is running"}

@app.post("/process", response_model=ProcessedDataResponse)
async def process_data(data: DashboardData):
    try:
        # Extract plain data for processing
        rows = [row.data for row in data.rows]
        result = DataEngine.process_data(data.schema_definition.columns, rows)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/recommend", response_model=RecommendationResponse)
async def recommend_chart(data: RecommendationRequest):
    try:
        from recommender import Recommender
        result = Recommender.recommend_chart(
            data.query, 
            data.schema_definition.columns, 
            len(data.rows)
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/report")
async def get_report(data: DashboardData):
    try:
        import pandas as pd
        from reporter import AIInsightsReporter
        rows = [row.data for row in data.rows]
        df = pd.DataFrame(rows)
        # Ensure types are correct for analysis
        for col in data.schema_definition.columns:
            if col.type == "Number":
                df[col.id] = pd.to_numeric(df[col.id], errors='coerce')
            elif col.type == "Date":
                df[col.id] = pd.to_datetime(df[col.id], errors='coerce')

        summary = AIInsightsReporter.generate_plain_english_summary(df, data.schema_definition.columns)
        executive = AIInsightsReporter.generate_executive_summary(df, data.schema_definition.columns)
        
        return {
            "plain_english": summary,
            "executive": executive
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat_assistant(data: Dict[str, Any]):
    # Placeholder for more complex NLP logic
    query = data.get("query", "").lower()
    # Simple logic mapping for demonstration
    if "top" in query or "best" in query:
        return {"response": "I've highlighted the top performing categories in your current dashboard visuals."}
    elif "predict" in query or "forecast" in query:
        return {"response": "Based on current trends, the engine predicts growth. Check the AI Forecast section on your charts."}
    else:
        return {"response": "I'm your AI assistant. You can ask me to predict trends, find anomalies, or summarize your data."}

@app.post("/save")
async def save_data(data: DashboardData):
    try:
        from db import db
        await db.save_session("default", data)
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/load")
async def load_data():
    try:
        from db import db
        data = await db.get_session("default")
        return data or {"schema_definition": {"columns": []}, "rows": []}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat/save")
async def save_chat(data: Dict[str, Any]):
    try:
        from db import db
        await db.save_chat_history(data.get("history", []))
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/chat/load")
async def load_chat():
    try:
        from db import db
        return {"history": await db.get_chat_history()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
