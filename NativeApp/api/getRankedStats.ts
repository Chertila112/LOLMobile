import { SummonerRank } from "@/types/types";
import { SummonerRankSchema } from "@/types/types";
import { base } from "./variables";

async function getRankedStats(username: string, tag: string, region: string): Promise<SummonerRank> {


  const url = new URL(
    `/api/main_user_info/${encodeURIComponent(region)}/${encodeURIComponent(username.toLowerCase())}/${encodeURIComponent(tag.toLowerCase())}`,
    base
  );

  console.log(url)
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`HTTPError, status: ${response.status}`)
  }
  const data = await response.json();

  const rawData = SummonerRankSchema.safeParse(data)
  if (!rawData.success) {
    console.log(rawData.error);
    throw rawData.error;
  }
  return rawData.data;
}

export default getRankedStats;
