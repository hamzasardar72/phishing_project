import os
import json
from typing import Optional, Any
from models import DashboardData

class DatabaseManager:
    def __init__(self, db_path: str = "data_store.json"):
        self.db_path = db_path
        self._cache: Optional[DashboardData] = None
        self._load_from_disk()

    def _load_from_disk(self):
        if os.path.exists(self.db_path):
            try:
                with open(self.db_path, "r") as f:
                    raw_data = json.load(f)
                    self._cache = DashboardData(**raw_data)
                    print(f"Loaded data from {self.db_path}")
            except Exception as e:
                print(f"Failed to load data from disk: {e}")

    async def save_session(self, session_id: str, data: DashboardData):
        # Persistence: Write to cache and then to disk
        self._cache = data
        try:
            with open(self.db_path, "w") as f:
                json.dump(data.dict(), f, indent=4)
                print(f"Saved data to {self.db_path}")
        except Exception as e:
            print(f"Failed to save data: {e}")

    async def get_session(self, session_id: str) -> Optional[DashboardData]:
        return self._cache

    async def save_chat_history(self, history: list):
        try:
            with open("chat_history.json", "w") as f:
                json.dump(history, f, indent=4)
        except Exception as e:
            print(f"Failed to save chat: {e}")

    async def get_chat_history(self) -> list:
        if os.path.exists("chat_history.json"):
            with open("chat_history.json", "r") as f:
                return json.load(f)
        return []

# Initialize persistence
db = DatabaseManager()
