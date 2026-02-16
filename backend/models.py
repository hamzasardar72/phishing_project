from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from enum import Enum

class ColumnType(str, Enum):
    STRING = "String"
    NUMBER = "Number"
    DATE = "Date"
    BOOLEAN = "Boolean"

class ColumnDefinition(BaseModel):
    id: str
    name: str
    type: ColumnType
    role: Optional[str] = "independent" # independent, dependent, or None

class SchemaDefinition(BaseModel):
    columns: List[ColumnDefinition]

class RowData(BaseModel):
    id: str
    data: Dict[str, Any]

class DashboardData(BaseModel):
    schema_definition: SchemaDefinition
    rows: List[RowData]

class ProcessedDataResponse(BaseModel):
    classification: Dict[str, Dict[str, str]] # column_id -> {type: ..., role: ...}
    summary: Dict[str, Any]
    cleaned_rows: List[Dict[str, Any]]
    ml_insights: Optional[Dict[str, Any]] = None

class RecommendationRequest(BaseModel):
    query: str
    schema_definition: SchemaDefinition
    rows: List[RowData]

class RecommendationResponse(BaseModel):
    chart_type: str
    reasoning: str
    suggested_columns: Dict[str, str]
