import asyncio
import httpx
import string
from typing import List, Dict

class KeywordMiner:
    def __init__(self):
        self.base_url = "http://google.com/complete/search"
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }

    async def fetch_suggestions(self, client: httpx.AsyncClient, query: str) -> List[str]:
        params = {
            "client": "chrome",
            "q": query,
            "hl": "en" 
        }
        try:
            response = await client.get(self.base_url, params=params, headers=self.headers)
            if response.status_code == 200:
                data = response.json()
                # data[1] contains the list of suggestions
                return data[1] if len(data) > 1 else []
        except Exception as e:
            print(f"Error fetching for {query}: {e}")
        return []

    async def mine(self, seed: str, strategies: List[str]) -> Dict[str, List[str]]:
        results = {}
        async with httpx.AsyncClient() as client:
            
            tasks = []
            
            # 1. Alphabet Soup Method
            if "alphabet" in strategies:
                # Append ' a', ' b', ...
                for char in string.ascii_lowercase:
                    query = f"{seed} {char}"
                    tasks.append(("alphabet", query, self.fetch_suggestions(client, query)))
            
            # 2. Wildcard Method
            if "wildcard" in strategies:
                # Variations: "* seed", "seed *", "seed * modifier"
                queries = [
                    f"{seed} *",
                    f"* {seed}",
                    f"how to * {seed}",
                    f"best * for {seed}",
                    f"{seed} for *"
                ]
                for q in queries:
                    tasks.append(("wildcard", q, self.fetch_suggestions(client, q)))

            # 3. Question Method
            if "questions" in strategies:
                question_starters = ["how to", "why", "what is", "best way to", "where to", "when to"]
                for starter in question_starters:
                    query = f"{starter} {seed}"
                    tasks.append(("questions", query, self.fetch_suggestions(client, query)))

            # Execute all tasks
            # We need to gather them but keep track of which strategy they belong to
            # Actually, let's group them simpler
            
            # Let's run them
            all_results = await asyncio.gather(*[t[2] for t in tasks])
            
            # Process results
            seen_keywords = set()
            
            for i, (strategy, query, _) in enumerate(tasks):
                suggestions = all_results[i]
                if strategy not in results:
                    results[strategy] = []
                
                for s in suggestions:
                    if s not in seen_keywords and s != seed:
                        results[strategy].append(s)
                        seen_keywords.add(s)

        return results
