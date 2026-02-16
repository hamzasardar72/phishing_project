import pandas as pd
import numpy as np
from typing import List, Dict, Any
from models import ColumnType, ColumnDefinition

class DataEngine:
    @staticmethod
    def process_data(columns: List[ColumnDefinition], rows: List[Dict[str, Any]]) -> Dict[str, Any]:
        if not rows:
            return {"classification": {}, "summary": {}, "cleaned_rows": []}
        
        df = pd.DataFrame(rows)
        
        # 1. Cleaning & Type conversion based on schema
        for col in columns:
            if col.id in df.columns:
                if col.type == ColumnType.NUMBER:
                    df[col.id] = pd.to_numeric(df[col.id], errors='coerce')
                elif col.type == ColumnType.DATE:
                    df[col.id] = pd.to_datetime(df[col.id], errors='coerce')
                elif col.type == ColumnType.BOOLEAN:
                    df[col.id] = df[col.id].map({True: True, False: False, 'true': True, 'false': False, '1': True, '0': False})
        
        # Handle missing values
        df = df.fillna({
            col.id: "" if col.type == ColumnType.STRING else 0 
            for col in columns
        })

        # 2. Classification & Normalization
        classification = {}
        summary = {}
        
        # Simple heuristic: last numeric column is likely Dependent if not specified
        numeric_col_ids = [c.id for c in columns if c.type == ColumnType.NUMBER]
        guessed_dependent = numeric_col_ids[-1] if numeric_col_ids else None

        for col in columns:
            if col.id in df.columns:
                col_type = "unknown"
                col_role = col.role or ("dependent" if col.id == guessed_dependent else "independent")

                # Basic classification
                if col.type == ColumnType.NUMBER:
                    unique_ratio = len(df[col.id].unique()) / len(df)
                    if unique_ratio < 0.05: # Arbitrary threshold for categorical numbers
                        col_type = "discrete_categorical"
                    else:
                        col_type = "continuous"
                    
                    # Normalization (Min-Max)
                    c_min = df[col.id].min()
                    c_max = df[col.id].max()
                    if c_max > c_min:
                        df[f"{col.id}_normalized"] = (df[col.id] - c_min) / (c_max - c_min)
                    
                    summary[col.id] = {
                        "min": float(c_min),
                        "max": float(c_max),
                        "mean": float(df[col.id].mean())
                    }
                elif col.type == ColumnType.STRING:
                    col_type = "categorical"
                    summary[col.id] = {
                        "unique_count": int(df[col.id].nunique())
                    }
                else:
                    col_type = col.type.value.lower()
                
                classification[col.id] = {"type": col_type, "role": col_role}

        # 3. ML Insights (Outliers & Clustering)
        ml_insights = {}
        try:
            from .ml_utils import MLUtils
            numeric_cols = [c.id for c in columns if c.type == ColumnType.NUMBER]
            ml_insights["outliers"] = MLUtils.detect_outliers(df, numeric_cols)
            if len(df) >= 3 and len(numeric_cols) >= 2:
                ml_insights["clusters"] = MLUtils.cluster_data(df, numeric_cols)
            
            # Auto-forecast for first date and first numeric column
            date_cols = [c.id for c in columns if c.type == ColumnType.DATE]
            if date_cols and numeric_cols:
                ml_insights["forecast"] = MLUtils.forecast_data(df, date_cols[0], numeric_cols[0])
            
            ml_insights["automated_summary"] = MLUtils.generate_summary(df)
        except Exception as e:
            print(f"ML Processing failed: {e}")

        return {
            "classification": classification,
            "summary": summary,
            "cleaned_rows": df.replace({np.nan: None}).to_dict(orient='records'),
            "ml_insights": ml_insights
        }
