// `MoveHistory` displays a chronological list of moves performed in
// the current game session. This is a read-only view used for
// debugging and allowing users to inspect the play sequence.
import React from 'react';
import { Move } from '../types';

interface MoveHistoryProps {
  history: Move[];
}

// Renders the table of moves. The `history` prop contains the
// sequence of recorded `Move` entries from newest or oldest order
// depending on the parent component's convention.
export const MoveHistory: React.FC<MoveHistoryProps> = ({ history }) => {
  return (
    <div className="bg-white flex-1 rounded-xl border border-slate-200 shadow-sm flex flex-col min-h-0">
      <div className="p-4 border-b border-slate-100 shrink-0">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Move History</h2>
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 font-medium sticky top-0 shadow-sm">
            <tr>
              <th className="px-4 py-2 font-semibold">#</th>
              <th className="px-4 py-2 font-semibold">Player</th>
              <th className="px-4 py-2 font-semibold">Position</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {history.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-slate-400 italic">No moves yet</td>
              </tr>
            ) : (
              history.map((move) => (
                <tr key={move.moveNumber} className={move.moveNumber === history.length ? "bg-blue-50/50" : ""}>
                  <td className="px-4 py-3 text-slate-400">{move.moveNumber}</td>
                  <td className={`px-4 py-3 font-bold ${move.player === 'X' ? 'text-blue-600' : 'text-rose-500'}`}>
                    {move.player}
                  </td>
                  <td className="px-4 py-3 text-slate-600">Row {move.row + 1}, Col {move.col + 1}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="p-3 bg-slate-50 text-[10px] text-slate-400 text-center uppercase tracking-tighter shrink-0 border-t border-slate-100">
        API Connection: <span className="text-green-600 font-bold underline">Established</span>
      </div>
    </div>
  );
};
