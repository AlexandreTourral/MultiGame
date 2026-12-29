import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { BaseView, TableState } from '@district-noir/shared';
import { TABLE_GAMES } from '@district-noir/shared';
import { JoinScreen } from '../components/JoinScreen';
import { TableFrame } from './components/TableFrame';
import { TableHome } from './components/TableHome';
import { TableLobby } from './components/TableLobby';
import { TableRulesScreen } from './components/TableRulesScreen';
import { useTableStore } from './tableStore';
import type { TableGame } from './types';
import { createTable, joinTable, sendTableAction, useTableSocket } from './useTableSocket';
import '../styles/lobby.css';
import '../styles/table.css';
import '../styles/tableGames.css';

/** Page d'un jeu de table, de l'accueil à la fin de partie. */
export default function TableApp({ game }: { game: TableGame }) {
  useTableSocket(game.id);
  const { table, session, error } = useTableStore();

  if (table?.view) {
    const { Board } = game;
    const playing = table as TableState<BaseView>;
    return (
      <TableFrame table={playing} Rules={game.Rules}>
        <Board table={playing} view={table.view} act={sendTableAction} />
      </TableFrame>
    );
  }
  if (table) return <TableLobby table={table} Settings={game.Settings} errorMessage={error} />;
  if (session) return <p className="tg-loading">{error ?? 'Retour à ta partie…'}</p>;
  return <TableEntry game={game} />;
}

function TableEntry({ game }: { game: TableGame }) {
  const { name, setName, error } = useTableStore();
  const [searchParams] = useSearchParams();
  // Un lien d'invitation (?code=ABC123) ouvre directement l'écran pour rejoindre
  const invitedCode = searchParams.get('code')?.toUpperCase() ?? '';
  const [screen, setScreen] = useState<'home' | 'join' | 'rules'>(invitedCode ? 'join' : 'home');
  const goHome = () => setScreen('home');

  switch (screen) {
    case 'rules':
      return (
        <TableRulesScreen onBack={goHome}>
          <game.Rules />
        </TableRulesScreen>
      );
    case 'join':
      return (
        <JoinScreen
          name={name}
          onNameChange={setName}
          initialCode={invitedCode}
          errorMessage={error}
          onBack={goHome}
          onJoin={(code) => joinTable(game.id, code, name.trim())}
          scene={<game.Cover />}
        />
      );
    case 'home':
      return (
        <TableHome
          title={TABLE_GAMES[game.id].title}
          Cover={game.Cover}
          name={name}
          onNameChange={setName}
          errorMessage={error}
          onCreate={() => createTable(game.id, name.trim())}
          onJoin={() => setScreen('join')}
          onShowRules={() => setScreen('rules')}
        />
      );
  }
}
