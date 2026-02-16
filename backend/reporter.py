import pandas as pd
from typing import List, Dict, Any
from ml_utils import MLUtils

class AIInsightsReporter:
    @staticmethod
    def generate_plain_english_summary(df: pd.DataFrame, columns: List[Any]) -> str:
        if df.empty: return "No data available for analysis."
        
        summaries = []
        numeric_cols = [c.id for c in columns if c.type == "Number"]
        date_cols = [c.id for c in columns if c.type == "Date"]
        
        # 1. Trend Analysis
        if numeric_cols:
            for col_id in numeric_cols[:2]: # Summary for top 2 numeric cols
                col_name = next((c.name for c in columns if c.id == col_id), col_id)
                trend = MLUtils.detect_trends(df, col_id)
                
                if trend["direction"] == "up":
                    summaries.append(f"{col_name} shows a positive growth of {trend['pct_change']:.1f}%.")
                elif trend["direction"] == "down":
                    summaries.append(f"{col_name} decreased by {abs(trend['pct_change']):.1f}%, indicating a downward trend.")
                else:
                    summaries.append(f"{col_name} remained relatively stable.")

        # 2. Performance Highs/Lows
        if numeric_cols:
            primary_col = numeric_cols[0]
            name = next((c.name for c in columns if c.id == primary_col), primary_col)
            peak = df[primary_col].max()
            lowest = df[primary_col].min()
            summaries.append(f"The highest recorded {name} was {peak}, while the lowest point was {lowest}.")

        # 3. Categorical Insights
        cat_cols = [c.id for c in columns if c.type == "String"]
        if cat_cols:
            col_id = cat_cols[0]
            name = next((c.name for c in columns if c.id == col_id), col_id)
            top_cat = df[col_id].mode()
            if not top_cat.empty:
                summaries.append(f"The most dominant category in {name} is '{top_cat[0]}'.")

        return " ".join(summaries)

    @staticmethod
    def generate_executive_summary(df: pd.DataFrame, columns: List[Any]) -> Dict[str, Any]:
        """Generates a structured executive report."""
        numeric_cols = [c.id for c in columns if c.type == "Number"]
        
        report = {
            "title": "Executive Data Intelligence Report",
            "overview": "Automated analysis of current dataset patterns and performance metrics.",
            "key_metrics": [],
            "anomalies": [],
            "recommendations": []
        }
        
        for col_id in numeric_cols:
            col_name = next((c.name for c in columns if c.id == col_id), col_id)
            avg = df[col_id].mean()
            report["key_metrics"].append({
                "label": f"Average {col_name}",
                "value": f"{avg:.2f}"
            })
            
            outliers = MLUtils.detect_outliers(df, [col_id])
            if outliers.get(col_id):
                report["anomalies"].append(f"Detected {len(outliers[col_id])} unusual data points in {col_name}.")
                
        if not report["anomalies"]:
            report["anomalies"].append("No significant data anomalies detected in the current set.")
            
        return report
