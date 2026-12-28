import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';
import { createRoom, joinRoom, leaveRoom, requestGameState } from '../socket/useSocket';
import { HomeScreen } from './HomeScreen';
import { JoinScreen } from './JoinScreen';
import { RulesScreen } from './RulesScreen';
import { WaitingRoom } from './WaitingRoom';

export function Lobby() {
  const { playerName, setPlayerName, errorMessage, setError, roomId, lobbyPhase, reset } = useGameStore();
  const [searchParams] = useSearchParams();
  // Un lien d'invitation (?code=ABC123) ouvre directement l'écran pour rejoindre.
  const invitedCode = searchParams.get('code')?.toUpperCase() ?? '';
  const [screen, setScreen] = useState<'home' | 'join' | 'rules'>(invitedCode ? 'join' : 'home');

  useEffect(() => {
    if (lobbyPhase !== 'WAITING') return;
    const timer = setTimeout(() => requestGameState(), 2000);
    return () => clearTimeout(timer);
  }, [lobbyPhase]);

  if (lobbyPhase === 'WAITING' && roomId) {
    const cancel = () => {
      leaveRoom();
      reset();
    };
    return <WaitingRoom code={roomId} errorMessage={errorMessage} onCancel={cancel} />;
  }

  const goHome = () => {
    setError(null);
    setScreen('home');
  };

  switch (screen) {
    case 'rules':
      return <RulesScreen onBack={goHome} />;
    case 'join':
      return (
        <JoinScreen
          name={playerName}
          onNameChange={setPlayerName}
          initialCode={invitedCode}
          errorMessage={errorMessage}
          onBack={goHome}
          onJoin={(code) => joinRoom(code, playerName.trim())}
        />
      );
    case 'home':
      return (
        <HomeScreen
          name={playerName}
          onNameChange={setPlayerName}
          errorMessage={errorMessage}
          onCreate={() => createRoom(playerName.trim())}
          onJoin={() => setScreen('join')}
          onShowRules={() => setScreen('rules')}
        />
      );
  }
}
