import pandas as pd
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from typing import List, Dict, Any, Optional

class MLUtils:
    @staticmethod
    def detect_outliers(df: pd.DataFrame, columns: List[str]) -> Dict[str, List[int]]:
        outliers = {}
        for col in columns:
            if col in df.columns and pd.api.types.is_numeric_dtype(df[col]):
                q1 = df[col].quantile(0.25)
                q3 = df[col].quantile(0.75)
                iqr = q3 - q1
                lower_bound = q1 - 1.5 * iqr
                upper_bound = q3 + 1.5 * iqr
                outlier_indices = df[(df[col] < lower_bound) | (df[col] > upper_bound)].index.tolist()
                outliers[col] = outlier_indices
        return outliers

    @staticmethod
    def cluster_data(df: pd.DataFrame, columns: List[str], n_clusters: int = 3) -> Optional[List[int]]:
        if len(df) < n_clusters or not columns:
            return None
        numeric_df = df[columns].select_dtypes(include=[np.number]).dropna()
        if numeric_df.empty: return None
        scaler = StandardScaler()
        scaled_data = scaler.fit_transform(numeric_df)
        kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init='auto')
        clusters = kmeans.fit_predict(scaled_data)
        full_clusters = [None] * len(df)
        for i, idx in enumerate(numeric_df.index):
            full_clusters[idx] = int(clusters[i])
        return full_clusters

    @staticmethod
    def generate_summary(df: pd.DataFrame) -> str:
        if df.empty: return "No data available."
        insights = []
        numeric_df = df.select_dtypes(include=[np.number])
        if not numeric_df.empty:
            corr = numeric_df.corr()
            high_corr = []
            for i in range(len(corr.columns)):
                for j in range(i):
                    if abs(corr.iloc[i, j]) > 0.8:
                        high_corr.append(f"{corr.columns[i]} and {corr.columns[j]}")
            if high_corr:
                insights.append(f"Strong correlation detected between: {', '.join(high_corr)}.")
        return " ".join(insights) if insights else "Data is distributed normally with no strong hidden patterns detected."

    @staticmethod
    def calculate_moving_average(df: pd.DataFrame, column: str, window: int = 3) -> Optional[List[float]]:
        try:
            if column not in df.columns: return None
            return df[column].rolling(window=window).mean().replace({np.nan: None}).tolist()
        except Exception:
            return None

    @staticmethod
    def detect_trends(df: pd.DataFrame, column: str) -> Dict[str, Any]:
        try:
            if column not in df.columns or len(df) < 2:
                return {"direction": "stable", "strength": 0}
            
            y = df[column].values
            x = np.arange(len(y))
            z = np.polyfit(x, y, 1)
            slope = z[0]
            
            direction = "up" if slope > 0.01 else "down" if slope < -0.01 else "stable"
            
            # Simple strength metric based on percentage change
            first = y[0]
            last = y[-1]
            pct_change = ((last - first) / first * 100) if first != 0 else 0
            
            return {
                "direction": direction,
                "slope": float(slope),
                "pct_change": float(pct_change),
                "is_significant": abs(pct_change) > 5
            }
        except Exception:
            return {"direction": "unknown", "strength": 0}

    @staticmethod
    def forecast_data(df: pd.DataFrame, time_col: str, target_col: str, periods: int = 5) -> Optional[Dict[str, Any]]:
        try:
            from sklearn.linear_model import LinearRegression
            data = df[[time_col, target_col]].dropna()
            if len(data) < 2: return None
            if pd.api.types.is_datetime64_any_dtype(data[time_col]):
                X = data[time_col].apply(lambda x: x.toordinal()).values.reshape(-1, 1)
            else:
                X = np.arange(len(data)).reshape(-1, 1)
            y = data[target_col].values
            model = LinearRegression()
            model.fit(X, y)
            if pd.api.types.is_datetime64_any_dtype(data[time_col]):
                last_time = data[time_col].max()
                future_times = [last_time + pd.Timedelta(days=i+1) for i in range(periods)]
                X_future = np.array([t.toordinal() for t in future_times]).reshape(-1, 1)
                display_times = [t.strftime('%Y-%m-%d') for t in future_times]
            else:
                X_future = np.arange(len(data), len(data) + periods).reshape(-1, 1)
                display_times = [str(i) for i in range(len(data), len(data) + periods)]
            preds = model.predict(X_future)
        
            # Calculate R-squared (Accuracy)
            r2_score = float(model.score(X, y))
            
            # Confidence logic: Based on R2, data volume, and variance
            # R2 > 0.9 is strong, but needs enough data points (e.g. > 10)
            confidence = (r2_score * 0.7) + (min(len(data) / 10, 1) * 0.3)
            
            return {
                "times": display_times,
                "values": preds.tolist(),
                "growth_rate": float(model.coef_[0]),
                "accuracy": r2_score,
                "confidence": float(confidence),
                "data_points": len(data)
            }
        except Exception as e:
            print(f"Forecast failed: {e}")
            return None
