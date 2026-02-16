from typing import List, Dict, Any, Optional
from models import ColumnType, ColumnDefinition

class Recommender:
    @staticmethod
    def recommend_chart(query: str, columns: List[ColumnDefinition], row_count: int) -> Dict[str, Any]:
        query = query.lower()
        
        # Extract metadata
        num_cols = [c for c in columns if c.type == ColumnType.NUMBER]
        cat_cols = [c for c in columns if c.type == ColumnType.STRING]
        date_cols = [c for c in columns if c.type == ColumnType.DATE]
        
        chart_type = "bar" # Default
        reasoning = "I've selected a Bar Chart as it's the standard for general data comparison."
        
        # Logic Flow
        if any(word in query for word in ["time", "trend", "history", "date", "over time"]):
            if date_cols:
                chart_type = "line"
                reasoning = "Line chart selected to show trends over time using your horizontal 'Date' axis."
            else:
                chart_type = "line"
                reasoning = "Trend analysis requested; using a line chart to visualize sequence."
        
        elif any(word in query for word in ["distribution", "spread", "range"]):
            chart_type = "bar" # In UI we can treat as histogram if needed
            reasoning = "Showing the distribution of values as a frequency bar chart."
            
        elif any(word in query for word in ["relationship", "correlation", "compare variables", "scatter"]):
            if len(num_cols) >= 2:
                chart_type = "scatter"
                reasoning = "Scatter plot selected to highlight the relationship between numeric variables."
            else:
                chart_type = "bar"
                reasoning = "Comparing variables using a bar chart (add more numeric columns for scatter)."

        elif any(word in query for word in ["percentage", "proportion", "share", "ratio", "pie", "donut"]):
            if cat_cols:
                chart_type = "pie"
                reasoning = "Pie chart selected to show the proportional breakdown of categories."

        # Automatic Selection if no specific intent found
        else:
            if date_cols and num_cols:
                chart_type = "line"
                reasoning = "Automatically selected Line Chart to visualize temporal trends detected in your data."
            elif cat_cols and num_cols:
                chart_type = "bar"
                reasoning = "Automatically selected Bar Chart to compare numeric values across your categorical data."
            elif len(num_cols) >= 2:
                chart_type = "scatter"
                reasoning = "Automatically selected Scatter Plot to visualize the correlation between numeric fields."

        return {
            "chart_type": chart_type,
            "reasoning": reasoning,
            "suggested_columns": {
                "x": date_cols[0].id if date_cols and chart_type == "line" else (cat_cols[0].id if cat_cols else (num_cols[0].id if num_cols else "")),
                "y": num_cols[0].id if num_cols else ""
            }
        }
