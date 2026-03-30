import { MatchInfo, MatchInfoSchema } from "@/types/types"
import { base } from "./variables";


export const get_match = async (matchId: string): Promise<MatchInfo> => {

  const url = new URL(
    `/api/match/${encodeURIComponent(matchId)}`,
    base
  );
  console.log(url)
  const response = await fetch(url.toString());

  if (!response.ok) {
    let details = "";
    try {
      details = await response.text();
    } catch {
    }
    throw new Error(`HTTP ${response.status}${details ? `: ${details}` : ""}`);
  }

  const data: unknown = await response.json();

  const parsed = MatchInfoSchema.safeParse(data)

  if (!parsed.success) {
    throw new Error(parsed.error.message);
  }

  return parsed.data;

}
