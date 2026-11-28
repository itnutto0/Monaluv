import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildYouTubeEmbedUrl,
  extractYouTubeId,
  formatDuration,
  generateBloomFlowers,
  generatePetals,
  generateSparkles,
  isAdminRequested,
  nextTrackIndex,
  normalizeSurpriseConfig,
  prevTrackIndex,
  resolveInitialScene,
  sanitizeImageUrl,
} from './surpriseLogic';

test('formatDuration formats seconds as M:SS', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(7), '0:07');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(225), '3:45');
  assert.equal(formatDuration(-5), '0:00');
});

test('extractYouTubeId parses watch, short, embed, and raw IDs', () => {
  assert.equal(extractYouTubeId('2Vv-BfVoq4g'), '2Vv-BfVoq4g');
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=2Vv-BfVoq4g'), '2Vv-BfVoq4g');
  assert.equal(extractYouTubeId('https://youtu.be/2Vv-BfVoq4g?t=12'), '2Vv-BfVoq4g');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/2Vv-BfVoq4g'), '2Vv-BfVoq4g');
  assert.equal(extractYouTubeId('https://example.com/not-youtube'), null);
  assert.equal(extractYouTubeId(''), null);
});

test('buildYouTubeEmbedUrl uses youtube-nocookie domain for valid IDs', () => {
  assert.equal(
    buildYouTubeEmbedUrl('https://www.youtube.com/watch?v=2Vv-BfVoq4g'),
    'https://www.youtube-nocookie.com/embed/2Vv-BfVoq4g?rel=0&modestbranding=1',
  );
  assert.equal(buildYouTubeEmbedUrl('invalid'), null);
});

test('sanitizeImageUrl allows safe paths and rejects javascript/untrusted schemes', () => {
  assert.equal(sanitizeImageUrl('/uploads/couple-1.jpg'), '/uploads/couple-1.jpg');
  assert.equal(sanitizeImageUrl('https://example.com/photo.png'), 'https://example.com/photo.png');
  assert.equal(sanitizeImageUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeImageUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeImageUrl(''), '');
});

test('normalizeSurpriseConfig preserves defaults and sanitizes custom inputs', () => {
  const normalized = normalizeSurpriseConfig({
    brandLabel: 'My Sweetheart ♡',
    chatSection: {
      partnerName: 'เธอคนดี',
      autoRedirectSeconds: 5,
      steps: [
        {
          id: 'step-1',
          prompt: 'วันนี้คิดถึงใคร?',
          time: '21:00',
          choices: [
            { id: 'c1', label: 'คิดถึงเธอ', reply: 'น่ารักที่สุด' },
            { id: 'c2', label: 'คิดถึงมาก', reply: 'เขินเลย' },
            { id: 'c3', label: 'คิดถึงที่สุด', reply: 'รักนะ ♡' },
          ],
        },
      ],
    },
    specialMomentModal: {
      photos: [
        { id: 'p1', imageUrl: 'javascript:alert(1)', title: 'Photo 1', message: 'Love you', dateLabel: '2026' },
        { id: 'p2', imageUrl: '/uploads/pic.png', title: 'Photo 2', message: 'Forever', dateLabel: '2026' },
      ],
    },
  });

  assert.equal(normalized.brandLabel, 'My Sweetheart ♡');
  assert.equal(normalized.chatSection.partnerName, 'เธอคนดี');
  assert.equal(normalized.chatSection.autoRedirectSeconds, 5);
  assert.equal(normalized.chatSection.steps.length, 1);
  assert.equal(normalized.chatSection.steps[0].choices.length, 3);
  assert.equal(normalized.chatSection.steps[0].choices[2].label, 'คิดถึงที่สุด');
  assert.equal(normalized.specialMomentModal.photos.length, 2);
  assert.equal(normalized.specialMomentModal.photos[0].imageUrl, '');
  assert.equal(normalized.specialMomentModal.photos[1].imageUrl, '/uploads/pic.png');
});

test('normalizeSurpriseConfig normalizes gameSection rewards safely', () => {
  const normalized = normalizeSurpriseConfig({
    gameSection: {
      heading: 'Love Match',
      rewards: [
        { id: 'rw-1', icon: 'hug', title: 'กอด 5 นาที', description: 'กอดนานๆ เลย' },
        { id: 'rw-2', icon: 'invalid-icon' as never, title: 'รางวัลลับ', description: 'พิเศษ' },
      ],
    },
  });

  assert.equal(normalized.gameSection.heading, 'Love Match');
  assert.equal(normalized.gameSection.rewards.length, 2);
  assert.equal(normalized.gameSection.rewards[0].icon, 'hug');
  assert.equal(normalized.gameSection.rewards[1].icon, 'heart');
});

test('track cycling wraps cleanly in both directions', () => {
  assert.equal(nextTrackIndex(0, 3), 1);
  assert.equal(nextTrackIndex(2, 3), 0);
  assert.equal(prevTrackIndex(0, 3), 2);
  assert.equal(prevTrackIndex(1, 3), 0);
  assert.equal(nextTrackIndex(0, 0), 0);
});

test('resolveInitialScene supports autostart, chat, memories, game, and admin params', () => {
  assert.equal(resolveInitialScene(''), 'envelope');
  assert.equal(resolveInitialScene('?autostart=1'), 'song');
  assert.equal(resolveInitialScene('?scene=chat'), 'chat');
  assert.equal(resolveInitialScene('?scene=memories'), 'memories');
  assert.equal(resolveInitialScene('?scene=game'), 'game');
  assert.equal(resolveInitialScene('?scene=unknown'), 'envelope');
  assert.equal(isAdminRequested('?admin=1'), true);
  assert.equal(isAdminRequested(''), false);
});

test('deterministic particle generators produce bounded valid specs', () => {
  const petals = generatePetals(16);
  assert.equal(petals.length, 16);
  for (const p of petals) {
    assert.ok(p.leftPercent >= 0 && p.leftPercent <= 100);
    assert.ok(p.sizePx >= 10);
    assert.ok(p.durationSec > 0);
  }

  const sparkles = generateSparkles(12);
  assert.equal(sparkles.length, 12);

  const flowers = generateBloomFlowers();
  assert.ok(flowers.length >= 40);
  assert.equal(flowers[0].ring, 0);
  assert.equal(flowers[0].radiusPercent, 0);
});
