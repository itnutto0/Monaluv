import React, { useCallback, useEffect, useState } from 'react';
import { SURPRISE_CONFIG, type SurpriseConfig } from './data/surpriseConfig';
import {
  isAdminRequested,
  normalizeSurpriseConfig,
  resolveInitialScene,
  type SceneId,
} from './utils/surpriseLogic';
import { romanticAudio } from './utils/romanticAudio';
import { DreamyBackdrop } from './components/DreamyBackdrop';
import { TopBar } from './components/TopBar';
import { EnvelopeScene } from './components/EnvelopeScene';
import { BloomTransition } from './components/BloomTransition';
import { SongScene } from './components/SongScene';
import { SpecialMomentModal } from './components/SpecialMomentModal';
import { ChatScene } from './components/ChatScene';
import { MemoriesScene } from './components/MemoriesScene';
import { CandyGameScene } from './components/CandyGameScene';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [config, setConfig] = useState<SurpriseConfig>(() => SURPRISE_CONFIG);
  const [scene, setScene] = useState<SceneId>(() =>
    typeof window !== 'undefined' ? resolveInitialScene(window.location.search) : 'envelope',
  );
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isAdminRequested(window.location.search) : false,
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAmbientPlaying, setIsAmbientPlaying] = useState(false);

  // Load persisted surprise config from backend API on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/surprise')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setConfig(normalizeSurpriseConfig(data));
        }
      })
      .catch(() => {
        // Keep local defaults if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleToggleAmbient = useCallback(() => {
    const defaultTrack = config.songSection.tracks[0];
    setIsAmbientPlaying((prev) => {
      if (prev) {
        romanticAudio.pause();
        return false;
      }
      romanticAudio.setMuted(false);
      romanticAudio.start(defaultTrack?.melodyPreset ?? 'sakura-waltz', defaultTrack?.audioSrc);
      return true;
    });
  }, [config.songSection.tracks]);

  const handleOpenEnvelope = useCallback(() => {
    romanticAudio.playChimeOnce();
    setScene('bloom');
  }, []);

  const handleBloomComplete = useCallback(() => {
    setScene('song');
  }, []);

  const handleGoToChat = useCallback(() => {
    setIsModalOpen(false);
    setScene('chat');
  }, []);

  const handleGoToMemories = useCallback(() => {
    setIsModalOpen(false);
    setScene('memories');
  }, []);

  const handleGoToGame = useCallback(() => {
    setIsModalOpen(false);
    setScene('game');
  }, []);

  const handleRestart = useCallback(() => {
    setIsModalOpen(false);
    setIsAdminOpen(false);
    setScene('envelope');
  }, []);

  return (
    <div
      className="relative min-h-dvh w-full overflow-x-hidden flex flex-col pb-[env(safe-area-inset-bottom)]"
      data-current-scene={isAdminOpen ? 'admin' : scene}
    >
      <DreamyBackdrop scene={isAdminOpen ? 'memories' : scene} />

      <TopBar
        brandLabel={config.brandLabel}
        scene={scene}
        isAdminOpen={isAdminOpen}
        isAmbientPlaying={isAmbientPlaying}
        onToggleAmbient={handleToggleAmbient}
        onGoHome={handleRestart}
        onToggleAdmin={() => {
          setIsModalOpen(false);
          setIsAdminOpen((prev) => !prev);
        }}
      />

      <main className="relative flex-1 flex flex-col justify-center">
        {isAdminOpen ? (
          <AdminDashboard
            config={config}
            adminToken={adminToken}
            onAuthenticated={(token) => setAdminToken(token)}
            onConfigSaved={(nextConfig) => setConfig(nextConfig)}
            onCloseAdmin={() => setIsAdminOpen(false)}
          />
        ) : (
          <>
            {scene === 'envelope' && (
              <EnvelopeScene
                key="envelope"
                heading={config.intro.heading}
                prompt={config.intro.prompt}
                sealText={config.intro.sealText}
                onOpen={handleOpenEnvelope}
              />
            )}

            {scene === 'bloom' && (
              <BloomTransition key="bloom" onComplete={handleBloomComplete} />
            )}

            {scene === 'song' && (
              <SongScene
                key="song"
                heading={config.songSection.heading}
                subtitle={config.songSection.subtitle}
                cassetteTitle={config.songSection.cassetteTitle}
                cassetteArtist={config.songSection.cassetteArtist}
                youtubeUrlOrId={config.songSection.youtubeUrlOrId}
                videoTitle={config.songSection.videoTitle}
                note={config.songSection.note}
                openVideoLabel={config.songSection.openVideoLabel}
                nextButtonLabel={config.songSection.nextButtonLabel}
                isCassetteSpinning={isAmbientPlaying}
                onToggleCassetteSpin={handleToggleAmbient}
                onOpenModal={() => setIsModalOpen(true)}
                onNextScene={handleGoToChat}
              />
            )}

            {scene === 'chat' && (
              <ChatScene
                key="chat"
                heading={config.chatSection.heading}
                subtitle={config.chatSection.subtitle}
                partnerName={config.chatSection.partnerName}
                partnerStatus={config.chatSection.partnerStatus}
                openingMessage={config.chatSection.openingMessage}
                endingMessage={config.chatSection.endingMessage}
                autoRedirectSeconds={config.chatSection.autoRedirectSeconds}
                nextButtonLabel={config.chatSection.nextButtonLabel}
                steps={config.chatSection.steps}
                onNextScene={handleGoToMemories}
              />
            )}

            {scene === 'memories' && (
              <MemoriesScene
                key="memories"
                heading={config.memoriesSection.heading}
                subtitle={config.memoriesSection.subtitle}
                homeButtonLabel={config.memoriesSection.homeButtonLabel}
                playGameLabel={config.memoriesSection.playGameLabel}
                polaroidCaption={config.memoriesSection.polaroidCaption}
                couplePhotoUrl={config.memoriesSection.couplePhotoUrl}
                couplePhotoAlt={config.memoriesSection.couplePhotoAlt}
                cards={config.memoriesSection.cards}
                onPlayGame={handleGoToGame}
                onRestart={handleRestart}
              />
            )}

            {scene === 'game' && (
              <CandyGameScene
                key="game"
                heading={config.gameSection.heading}
                subtitle={config.gameSection.subtitle}
                instruction={config.gameSection.instruction}
                rewardHeading={config.gameSection.rewardHeading}
                rewardSubtitle={config.gameSection.rewardSubtitle}
                replayButtonLabel={config.gameSection.replayButtonLabel}
                homeButtonLabel={config.gameSection.homeButtonLabel}
                rewards={config.gameSection.rewards}
                onRestartHome={handleRestart}
              />
            )}
          </>
        )}
      </main>

      {isModalOpen && !isAdminOpen && (
        <SpecialMomentModal
          isOpen={isModalOpen}
          title={config.specialMomentModal.title}
          bouquetTag={config.specialMomentModal.bouquetTag}
          closeLabel={config.specialMomentModal.closeLabel}
          nextLabel={config.specialMomentModal.nextLabel}
          photos={config.specialMomentModal.photos}
          onClose={() => setIsModalOpen(false)}
          onNext={handleGoToChat}
        />
      )}
    </div>
  );
}
