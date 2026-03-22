import JSZip from "jszip";

export interface InstaUser {
  username: string;
  profileUrl: string;
  timestamp: number;
}

export interface AnalysisResult {
  followers: InstaUser[];
  following: InstaUser[];
  notFollowingBack: InstaUser[];
  fansOnly: InstaUser[];
}

interface RawStringListData {
  href?: string;
  value?: string;
  timestamp: number;
}

interface RawRelationshipEntry {
  title?: string;
  media_list_data?: unknown[];
  string_list_data: RawStringListData[];
}

interface RawFollowingFile {
  relationships_following: RawRelationshipEntry[];
}

function parseUserEntries(entries: RawRelationshipEntry[]): InstaUser[] {
  return entries
    .filter((entry) => entry.string_list_data?.length > 0)
    .map((entry) => {
      const data = entry.string_list_data[0];
      // Username is in entry.title; fall back to data.value if title is missing
      const username = entry.title || data.value || "";
      return {
        username,
        profileUrl:
          data.href ?? `https://www.instagram.com/${username}/`,
        timestamp: data.timestamp,
      };
    })
    .filter((user) => user.username !== "");
}

function deduplicateUsers(users: InstaUser[]): InstaUser[] {
  const seen = new Map<string, InstaUser>();
  for (const user of users) {
    if (user.username && !seen.has(user.username)) {
      seen.set(user.username, user);
    }
  }
  return Array.from(seen.values());
}

export async function parseInstagramZip(file: File): Promise<AnalysisResult> {
  const zip = await JSZip.loadAsync(file);

  // Debug: log all file paths in the ZIP
  const allPaths = Object.keys(zip.files);
  console.log("[InstaAnalyzer] ZIP file paths:", allPaths);

  // Debug: log raw content of files containing "following" in their path
  for (const path of allPaths) {
    if (path.includes("following") && !zip.files[path].dir) {
      const content = await zip.files[path].async("text");
      console.log(`[InstaAnalyzer] Raw content of ${path}:`, content);
    }
  }

  // Find all followers_*.json files
  const followerFiles = zip.file(
    /^connections\/followers_and_following\/followers_\d+\.json$/
  );

  if (followerFiles.length === 0) {
    throw new Error(
      "followers_*.json bulunamadı. Lütfen doğru Instagram veri dosyasını yükleyin."
    );
  }

  // Find following file
  const followingFile = zip.file(
    "connections/followers_and_following/following.json"
  );

  if (!followingFile) {
    throw new Error(
      "following.json bulunamadı. Lütfen doğru Instagram veri dosyasını yükleyin."
    );
  }

  // Parse all follower files and merge
  const allFollowerEntries: InstaUser[] = [];
  for (const f of followerFiles) {
    const raw = JSON.parse(await f.async("text")) as RawRelationshipEntry[];
    allFollowerEntries.push(...parseUserEntries(raw));
  }
  const followers = deduplicateUsers(allFollowerEntries);

  // Parse following - only use "relationships_following" array (active follows)
  // Ignore other keys like recently_unfollowed, pending_follow_requests, blocked_profiles
  const followingRaw = JSON.parse(await followingFile.async("text")) as Record<string, unknown>;
  const followingEntries = (
    Array.isArray(followingRaw)
      ? followingRaw
      : (followingRaw.relationships_following as RawRelationshipEntry[] | undefined) ?? []
  );

  if (followingEntries.length === 0) {
    throw new Error(
      "following.json içinde takip listesi bulunamadı. Dosya formatı beklenenden farklı."
    );
  }

  const following = deduplicateUsers(parseUserEntries(followingEntries));

  const followerSet = new Set(followers.map((u) => u.username));
  const followingSet = new Set(following.map((u) => u.username));

  // People you follow but who don't follow you back
  const notFollowingBack = following.filter(
    (u) => !followerSet.has(u.username)
  );

  // People who follow you but you don't follow back
  const fansOnly = followers.filter((u) => !followingSet.has(u.username));

  return {
    followers,
    following,
    notFollowingBack,
    fansOnly,
  };
}
