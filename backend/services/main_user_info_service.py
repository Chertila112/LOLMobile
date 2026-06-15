import asyncio
import json
from collections import defaultdict
from typing import Optional, TypedDict
from datetime import datetime

import httpx
from redis.asyncio import Redis
from fastapi import HTTPException

from .user_service import UserService
from core.config import settings
from services.stats_utils import (
    ewma,
    standard_deviation,
    percentile,
    z_score,
    pearson_correlation,
)

# Глобальный семафор для ограничения параллельных запросов к Riot API
SEMAPHORE = asyncio.Semaphore(10)


class ChampionAccumulator(TypedDict, total=False):
    wins: int
    games: int
    kills: list[int]
    deaths: list[int]
    assists: list[int]
    cs: list[int]
    damage: list[int]
    recent: list[str]
    timestamps: list[int]
    wins_list: list[int]
    vision_score: list[float]
    top_dmg: dict[str, int]
    bottom_dmg: dict[str, int]
    death_phases: dict[str, int]
    first_blood_time: list[float]
    total_games_with_timeline: int


class MainUserInfoService:
    def __init__(
        self,
        http_client: httpx.AsyncClient,
        redis: Redis,
        user_service: UserService,
    ):
        self.http_client = http_client
        self.redis = redis
        self.user_service = user_service

    # ------------------------------------------------------------
    # PUUID + CACHE
    # ------------------------------------------------------------
    async def _get_puuid(self, username: str, tag: str) -> str:
        cache_key = f"puuid:{username}:{tag}"
        cached = await self.redis.get(cache_key)
        if cached:
            return cached

        user = await self.user_service.get_user_by_riot_id(username, tag)
        puuid = user.puuid
        await self.redis.setex(cache_key, 3600, puuid)
        return puuid

    # ------------------------------------------------------------
    # MATCH IDS (PAGINATION)
    # ------------------------------------------------------------
    async def get_all_match_ids(self, puuid: str, total: int = 100):
        all_matches = []
        start = 0
        batch_size = 25

        while len(all_matches) < total:
            url = (
                f"https://europe.api.riotgames.com/lol/match/v5/matches/by-puuid/"
                f"{puuid}/ids?start={start}&count={batch_size}"
            )
            res = await self.http_client.get(url, headers=settings.get_riot_headers())
            if res.status_code != 200:
                break
            batch = res.json()
            if not batch:
                break
            all_matches.extend(batch)
            start += batch_size
        return all_matches[:total]

    # ------------------------------------------------------------
    # MATCH FETCH (CACHE)
    # ------------------------------------------------------------
    async def _get_match(self, match_id: str):
        cache_key = f"match:{match_id}"
        cached = await self.redis.get(cache_key)
        if cached:
            return json.loads(cached)

        async with SEMAPHORE:
            url = f"https://europe.api.riotgames.com/lol/match/v5/matches/{match_id}"
            try:
                res = await self.http_client.get(
                    url, headers=settings.get_riot_headers()
                )
                res.raise_for_status()
                match = res.json()  # сохраняем ПОЛНЫЙ объект (с metadata)
                await self.redis.setex(cache_key, 86400, json.dumps(match))
                await asyncio.sleep(0.35)  # уважение к rate limit
                return match
            except:
                return None

    # ------------------------------------------------------------
    # TIMELINE FETCH (CACHE)
    # ------------------------------------------------------------
    async def _get_match_timeline(self, match_id: str):
        cache_key = f"timeline:{match_id}"
        cached = await self.redis.get(cache_key)
        if cached:
            return json.loads(cached)

        async with SEMAPHORE:
            url = f"https://europe.api.riotgames.com/lol/match/v5/matches/{match_id}/timeline"
            try:
                res = await self.http_client.get(
                    url, headers=settings.get_riot_headers()
                )
                res.raise_for_status()
                tl = res.json()
                await self.redis.setex(cache_key, 86400, json.dumps(tl))
                await asyncio.sleep(0.35)
                return tl
            except:
                return None

    # ------------------------------------------------------------
    # AGGREGATED STATS (WITH TIMELINE)
    # ------------------------------------------------------------
    def _calculate_champion_winrate(
        self,
        matches: list[Optional[dict]],
        puuid: str,
        timelines: Optional[dict[str, dict]] = None,
    ) -> list[dict]:
        if timelines is None:
            timelines = {}

        stats: defaultdict[str, dict] = defaultdict(
            lambda: {
                "wins": 0,
                "games": 0,
                "kills": [],
                "deaths": [],
                "assists": [],
                "cs": [],
                "damage": [],
                "recent": [],
                "timestamps": [],
                "wins_list": [],
                "vision_score": [],
                "top_dmg": {"wins": 0, "games": 0},
                "bottom_dmg": {"wins": 0, "games": 0},
                "death_phases": {"early": 0, "mid": 0, "late": 0},
                "first_blood_time": [],
                "total_games_with_timeline": 0,
            }
        )

        # Сортируем матчи по времени (только валидные и нужные очереди)
        sorted_matches = sorted(
            [m for m in matches if m and m["info"]["queueId"] in (400, 420, 430, 440)],
            key=lambda m: m["info"]["gameEndTimestamp"],
        )

        for match in sorted_matches:
            info = match["info"]
            current_match_id = match.get("_match_id")  # был добавлен на этапе загрузки
            timeline = timelines.get(current_match_id) if current_match_id else None

            for p in info["participants"]:
                if p["puuid"] != puuid:
                    continue

                champ = p["championName"]
                st = stats[champ]
                st["games"] += 1
                st["wins"] += 1 if p["win"] else 0
                st["recent"].append("W" if p["win"] else "L")
                if len(st["recent"]) > 5:
                    st["recent"] = st["recent"][-5:]

                st["kills"].append(p["kills"])
                st["deaths"].append(p["deaths"])
                st["assists"].append(p["assists"])
                st["cs"].append(p["totalMinionsKilled"] + p["neutralMinionsKilled"])
                st["damage"].append(p["totalDamageDealtToChampions"])
                st["timestamps"].append(info["gameEndTimestamp"])
                st["wins_list"].append(1 if p["win"] else 0)

                # 8. Vision score per minute
                game_duration_sec = info.get("gameDuration", 0)
                if game_duration_sec > 0:
                    vs_per_min = p.get("visionScore", 0) / (game_duration_sec / 60)
                    st["vision_score"].append(vs_per_min)

                # 7. Top / bottom damage in team
                team_id = p["teamId"]
                team_damages = [
                    teammate["totalDamageDealtToChampions"]
                    for teammate in info["participants"]
                    if teammate["teamId"] == team_id
                ]
                if team_damages:
                    max_dmg = max(team_damages)
                    min_dmg = min(team_damages)
                    my_dmg = p["totalDamageDealtToChampions"]
                    if my_dmg == max_dmg:
                        st["top_dmg"]["games"] += 1
                        if p["win"]:
                            st["top_dmg"]["wins"] += 1
                    if my_dmg == min_dmg:
                        st["bottom_dmg"]["games"] += 1
                        if p["win"]:
                            st["bottom_dmg"]["wins"] += 1

                # 3 & 5 using timeline
                if timeline:
                    st["total_games_with_timeline"] += 1
                    frames = timeline.get("info", {}).get("frames", [])

                    # 5. First blood / death time
                    first_event_time = None
                    for frame in frames:
                        for ev in frame.get("events", []):
                            if ev["type"] == "CHAMPION_KILL":
                                if (
                                    ev.get("killerId") == p["participantId"]
                                    or ev.get("victimId") == p["participantId"]
                                ):
                                    first_event_time = ev["timestamp"]  # миллисекунды
                                    break
                        if first_event_time is not None:
                            break
                    if first_event_time is not None:
                        st["first_blood_time"].append(first_event_time)

                    # 3. Deaths by phase (пороги в миллисекундах)
                    for frame in frames:
                        for ev in frame.get("events", []):
                            if (
                                ev["type"] == "CHAMPION_KILL"
                                and ev.get("victimId") == p["participantId"]
                            ):
                                t_ms = ev["timestamp"]
                                if t_ms <= 900_000:  # 0-15 мин
                                    st["death_phases"]["early"] += 1
                                elif t_ms <= 1_800_000:  # 15-30 мин
                                    st["death_phases"]["mid"] += 1
                                else:
                                    st["death_phases"]["late"] += 1

        # Build result list
        result = []
        for champ, data in stats.items():
            games = data["games"]
            wins = data["wins"]
            if games == 0:
                continue

            # Basic averages
            avg_kills = sum(data["kills"]) / games
            avg_deaths = sum(data["deaths"]) / games
            avg_assists = sum(data["assists"]) / games
            avg_cs = sum(data["cs"]) / games
            avg_damage = sum(data["damage"]) / games
            kda = (sum(data["kills"]) + sum(data["assists"])) / max(
                sum(data["deaths"]), 1
            )

            # Extended stats
            damage_ewma = ewma(data["damage"], 0.3)
            damage_std = standard_deviation(data["damage"])
            damage_median = percentile(data["damage"], 50)
            damage_q25 = percentile(data["damage"], 25)
            damage_q75 = percentile(data["damage"], 75)
            last_damage = data["damage"][-1] if data["damage"] else 0
            damage_z = z_score(last_damage, avg_damage, damage_std)
            cs_win_corr = pearson_correlation(data["cs"], data["wins_list"])

            # New metrics
            avg_vision = (
                round(sum(data["vision_score"]) / len(data["vision_score"]), 2)
                if data["vision_score"]
                else None
            )

            top_dmg_winrate = (
                round(data["top_dmg"]["wins"] / data["top_dmg"]["games"] * 100, 1)
                if data["top_dmg"]["games"]
                else None
            )
            bottom_dmg_winrate = (
                round(data["bottom_dmg"]["wins"] / data["bottom_dmg"]["games"] * 100, 1)
                if data["bottom_dmg"]["games"]
                else None
            )

            avg_first_blood = (
                round(sum(data["first_blood_time"]) / len(data["first_blood_time"]))
                if data["first_blood_time"]
                else None
            )

            result.append(
                {
                    "champion": champ,
                    "games": games,
                    "wins": wins,
                    "losses": games - wins,
                    "winrate": round((wins / games) * 100, 2),
                    "kda": round(kda, 2),
                    "avgKills": round(avg_kills, 1),
                    "avgDeaths": round(avg_deaths, 1),
                    "avgAssists": round(avg_assists, 1),
                    "avgCs": round(avg_cs, 1),
                    "avgDamage": round(avg_damage),
                    "recent": data["recent"],
                    # extended
                    "damageStd": round(damage_std),
                    "damageMedian": round(damage_median),
                    "damageIqr": [round(damage_q25), round(damage_q75)],
                    "damageEwma": round(damage_ewma[-1])
                    if damage_ewma
                    else round(avg_damage),
                    "damageZLast": round(damage_z, 2),
                    "csWinCorrelation": round(cs_win_corr, 2),
                    # new
                    "avgVisionPerMin": avg_vision,
                    "firstBloodTimeAvg": avg_first_blood,
                    "deathPhases": {
                        "early": data["death_phases"]["early"],
                        "mid": data["death_phases"]["mid"],
                        "late": data["death_phases"]["late"],
                    },
                    "totalGamesWithTimeline": data["total_games_with_timeline"],
                    "topDamageWinrate": top_dmg_winrate,
                    "bottomDamageWinrate": bottom_dmg_winrate,
                }
            )

        result.sort(key=lambda x: x["games"], reverse=True)
        return result

    # ------------------------------------------------------------
    # MAIN ENDPOINT METHOD
    # ------------------------------------------------------------
    async def get_main_user_info(
        self,
        username: str,
        tag: str,
        region: str,
        count: int = 100,
    ) -> dict:
        redis_key = f"main_user_info:{username}#{tag}"
        puuid = await self._get_puuid(username, tag)

        matches_ids = await self.get_all_match_ids(puuid, total=count)

        cached = await self.redis.get(redis_key)
        if cached:
            data = json.loads(cached)
            data["matchesIds"] = matches_ids
            return data

        # Fetch matches and optional timelines
        match_ids_to_analyse = matches_ids[:50]
        tl_ids = matches_ids[:20]  # timeline только для последних 20

        matches, timelines_list = await asyncio.gather(
            asyncio.gather(*[self._get_match(mid) for mid in match_ids_to_analyse]),
            asyncio.gather(*[self._get_match_timeline(mid) for mid in tl_ids]),
        )

        # Добавляем каждому матчу его настоящий matchId, чтобы не зависеть от metadata
        for i, match in enumerate(matches):
            if match is not None:
                match["_match_id"] = match_ids_to_analyse[i]

        timeline_dict = {
            tl_ids[i]: tl for i, tl in enumerate(timelines_list) if tl is not None
        }

        champion_stats = self._calculate_champion_winrate(
            matches, puuid, timelines=timeline_dict
        )

        # Riot account / ranked data
        url_ranked = (
            f"https://{region}.api.riotgames.com/lol/league/v4/entries/by-puuid/{puuid}"
        )
        url_assets = f"https://{region}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/{puuid}"
        url_version = "https://ddragon.leagueoflegends.com/api/versions.json"

        try:
            ranked_res = await self.http_client.get(
                url_ranked, headers=settings.get_riot_headers()
            )
            ranked_res.raise_for_status()
            ranked_data = ranked_res.json()

            summoner_res = await self.http_client.get(
                url_assets, headers=settings.get_riot_headers()
            )
            summoner_res.raise_for_status()
            summoner = summoner_res.json()

            version_res = await self.http_client.get(url_version)
            version_json = version_res.json()
            version = version_json[0] if version_json else "unknown"

            if ranked_data:
                r = ranked_data[0]
            else:
                r = {
                    "tier": "UNRANKED",
                    "rank": None,
                    "leaguePoints": 0,
                    "wins": 0,
                    "losses": 0,
                    "queueType": None,
                }

            final = {
                "puuid": puuid,
                "queueType": r.get("queueType"),
                "tier": r["tier"],
                "rank": r.get("rank"),
                "wins": r["wins"],
                "losses": r["losses"],
                "leaguePoints": r["leaguePoints"],
                "username": username,
                "tag": tag,
                "region": region,
                "iconId": summoner["profileIconId"],
                "level": summoner["summonerLevel"],
                "version": version,
                "matchesIds": matches_ids,
                "championStats": champion_stats,
            }

            await self.redis.setex(redis_key, 3600, json.dumps(final))
            return final

        except httpx.HTTPStatusError as e:
            raise HTTPException(
                status_code=e.response.status_code, detail="Riot API error"
            )
