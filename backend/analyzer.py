from pytrends.request import TrendReq
from duckduckgo_search import DDGS
import asyncio
from typing import Dict, List

class KeywordAnalyzer:
    def __init__(self):
        self.pytrends = TrendReq(hl='en-US', tz=360)
        self.weak_domains = [
            "reddit.com", "quora.com", "pinterest.com", "facebook.com", 
            "twitter.com", "linkedin.com", "instagram.com", "medium.com", 
            "stackoverflow.com", "youtube.com", "tiktok.com", "zhihu.com"
        ]

    async def analyze_trend(self, keyword: str) -> Dict:
        """
        Fetches Google Trends data.
        Note: Python's pytrends is synchronous and blocking, so we run it in an executor.
        """
        try:
            # Run blocking pytrends in a separate thread
            loop = asyncio.get_event_loop()
            trend_score = await loop.run_in_executor(None, self._get_trend_score, keyword)
            return trend_score
        except Exception as e:
            print(f"Trend Error for {keyword}: {e}")
            return {"score": 0, "status": "error"}

    def _get_trend_score(self, keyword: str) -> Dict:
        try:
            self.pytrends.build_payload([keyword], cat=0, timeframe='today 12-m')
            data = self.pytrends.interest_over_time()
            if data.empty:
                return {"score": 0, "status": "no_data"}
            
            # Calculate average interest
            avg_interest = int(data[keyword].mean())
            
            # Simple trend direction (last month vs first month)
            start = data[keyword].iloc[0]
            end = data[keyword].iloc[-1]
            trend = "stable"
            if end > start * 1.2:
                trend = "rising"
            elif end < start * 0.8:
                trend = "falling"
                
            return {
                "score": avg_interest,
                "direction": trend,
                "status": "success"
            }
        except Exception as e:
            # Rate limiting is common
            return {"score": 0, "status": "rate_limited"}

    async def analyze_competition(self, keyword: str) -> Dict:
        """
        Analyzes SERP competition using DuckDuckGo.
        """
        try:
            results = DDGS().text(keyword, max_results=10)
            
            weak_spots = 0
            domains_found = []
            
            for r in results:
                url = r.get('href', '')
                domain = url.split('/')[2] if '//' in url else url
                domains_found.append(domain)
                
                # Check for weak domains
                for weak in self.weak_domains:
                    if weak in domain:
                        weak_spots += 1
                        break
            
            # Calculate Blue Ocean Score (0-100)
            # More weak spots = Higher score = Better opportunity
            # 10 results. If 3+ are forums/social, that's great.
            blue_ocean_score = min(weak_spots * 20, 100) 
            
            return {
                "score": blue_ocean_score,
                "weak_spots": weak_spots,
                "top_domains": domains_found[:5]
            }
        except Exception as e:
            print(f"SERP Error for {keyword}: {e}")
            return {"score": 0, "weak_spots": 0, "top_domains": []}

    async def analyze(self, keyword: str) -> Dict:
        # Run both analyses in parallel
        trend_task = self.analyze_trend(keyword)
        comp_task = self.analyze_competition(keyword)
        
        trend, comp = await asyncio.gather(trend_task, comp_task)
        
        return {
            "keyword": keyword,
            "trend": trend,
            "competition": comp
        }
