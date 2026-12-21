import { stemIdsOf } from "../audio/stems";
import { tracks, type TrackId } from "../piece/definition";

interface Props {
  activeStems?: Record<TrackId, string>;
}

export default function DebugTable({ activeStems }: Props) {
  return (
    <div className="overflow-scroll bg-zinc-700/50">
      <table className="text-left text-sm border-separate border-spacing-x-8">
        <thead>
          <tr>
            <th>stem</th>
            <th>active</th>
          </tr>
        </thead>
        <tbody>
          {tracks.map((track) =>
            stemIdsOf(track.id).map((stemId) => {
              const isActive = activeStems?.[track.id] === stemId;
              return (
                <tr key={`${track.id}/${stemId}`}>
                  <td>{stemId}</td>
                  <td className={isActive ? "text-green-500" : undefined}>
                    {isActive ? "true" : "false"}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
