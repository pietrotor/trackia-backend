import { UnitStatus } from './unit.entity';

export interface UnitStatusHistoryProps {
  id: string;
  unitId: string;
  status: UnitStatus;
  previousStatus: UnitStatus | null;
  changedBy: string;
  changedAt: Date;
  notes: string | null;
}

export class UnitStatusHistory {
  public readonly id: string;
  public readonly unitId: string;
  public readonly status: UnitStatus;
  public readonly previousStatus: UnitStatus | null;
  public readonly changedBy: string;
  public readonly changedAt: Date;
  public readonly notes: string | null;

  constructor(props: UnitStatusHistoryProps) {
    this.id = props.id;
    this.unitId = props.unitId;
    this.status = props.status;
    this.previousStatus = props.previousStatus;
    this.changedBy = props.changedBy;
    this.changedAt = props.changedAt;
    this.notes = props.notes;
  }
}
