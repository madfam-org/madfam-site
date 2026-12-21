import g from '@/components/garden/garden.module.css';
import pv from '@/components/garden/previews.module.css';

type MachineStatus = 'running' | 'idle' | 'maintenance';

interface Machine {
  name: string;
  status: MachineStatus;
  progress?: number;
  queue?: number;
}

const MACHINES: Machine[] = [
  { name: 'Prusa MK4', status: 'running', progress: 67 },
  { name: 'Bambu X1C', status: 'idle', queue: 3 },
  { name: 'CNC Router', status: 'running', progress: 23 },
  { name: 'Laser K40', status: 'maintenance' },
];

/** Each state is said in words, beside the status hexagon. */
const STATUS_LABELS: Record<MachineStatus, string> = {
  running: 'Running',
  idle: 'Idle',
  maintenance: 'Maintenance',
};

const PROTOCOLS = ['OPC-UA', 'MQTT', 'REST'];

/**
 * A drawing of Pravara MES's machine dashboard, on a sign: the machines in
 * columns under rules, each with its state and its progress drawn flat.
 * Nothing in it moves or responds.
 */
export function PravaraTaste() {
  return (
    <div
      role="img"
      aria-label="Pravara MES machine dashboard showing four machines with live status, progress, and protocol integrations"
      className={pv.preview}
    >
      {/* Header */}
      <div className={pv.row}>
        <span className={g.status}>Pravara MES Live</span>
        <span className={pv.small}>4 machines connected</span>
      </div>

      {/* Machines */}
      <ul role="list" className={`${g.ruledGrid} ${pv.machines}`}>
        {MACHINES.map(machine => (
          <li key={machine.name}>
            <div className={pv.row}>
              <span className={pv.heading}>{machine.name}</span>
              <span className={`${g.status} ${pv.small}`}>{STATUS_LABELS[machine.status]}</span>
            </div>

            {machine.progress !== undefined && (
              <div className={pv.meter}>
                <div className={`${pv.row} ${pv.small}`}>
                  <span>Progress</span>
                  <span>{machine.progress}%</span>
                </div>
                <div className={pv.track}>
                  <div className={pv.bar} style={{ width: `${machine.progress}%` }} />
                </div>
              </div>
            )}

            {machine.queue !== undefined && (
              <p className={pv.small}>
                Queue: <strong>{machine.queue} jobs</strong>
              </p>
            )}

            {machine.status === 'maintenance' && <p className={pv.small}>Scheduled maintenance</p>}
          </li>
        ))}
      </ul>

      {/* Protocols */}
      <div className={pv.labelRow}>
        <span className={pv.small}>Protocols:</span>
        {PROTOCOLS.map(p => (
          <span key={p} className={`${g.label} ${pv.labelSmall}`}>
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}
