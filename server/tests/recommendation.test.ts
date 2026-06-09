import { getActiveTags, DECAY_TIME } from '../src/utils/recommendation.ts';
import { RecommendedTag } from '../src/constants/user.model.ts';

describe('Recommendation utility decay logic', () => {
    it('should return all tags if they are within decay threshold', () => {
        const now = Date.now();
        const tags: RecommendedTag[] = [
            { tag: 'tech', likedAt: new Date(now - 1000).toISOString() },
            { tag: 'books', likedAt: new Date(now - 60000).toISOString() }
        ];

        const active = getActiveTags(tags, now);
        expect(active).toEqual(['tech', 'books']);
    });

    it('should filter out tags older than 3 days', () => {
        const now = Date.now();
        const threeDaysAgoPlusHour = now - (DECAY_TIME + 60 * 60 * 1000);
        const twoDaysAgo = now - (DECAY_TIME - 24 * 60 * 60 * 1000);

        const tags: RecommendedTag[] = [
            { tag: 'fresh', likedAt: new Date(twoDaysAgo).toISOString() },
            { tag: 'decayed', likedAt: new Date(threeDaysAgoPlusHour).toISOString() }
        ];

        const active = getActiveTags(tags, now);
        expect(active).toEqual(['fresh']);
    });
});
