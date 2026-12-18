import { PointsBoard } from '@/components/hub/points-board';

export const metadata = { title: 'Points & Groves' };

export default function PointsPage() {
  return (
    <>
      <h1>Points &amp; Groves</h1>
      <p className="hub-lede">Creators earn one point per other signed-in person, per agent, per day. The server records each run and dates it, and the run logs are public, so anyone can check the leaderboard. Points are kept by Vela, off-chain: they are not a token and are not on Robinhood Chain. Groves are teams of creators with a combined score.</p>
      <PointsBoard />
    </>
  );
}
