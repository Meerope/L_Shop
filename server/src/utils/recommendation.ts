import { RecommendedTag } from "../constants/user.model.ts";

export const DECAY_TIME = 3 * 24 * 60 * 60 * 1000; // 3 days

/**
 * Filters out tags that have decayed (more than 3 days old).
 * @param tags List of recommended tags with timestamps
 * @param now Current timestamp
 */
export function getActiveTags(tags: RecommendedTag[], now: number = Date.now()): string[] {
    return tags
        .filter(t => {
            const likedTime = new Date(t.likedAt).getTime();
            return (now - likedTime) < DECAY_TIME;
        })
        .map(t => t.tag);
}
