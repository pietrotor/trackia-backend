interface ReferenceContactProps {
  id: string;
  fullName: string;
  phone: string;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
  description?: string | null;
}

export class ReferenceContact {
  constructor(
    public readonly id: string,
    public readonly fullName: string,
    public readonly phone: string,
    public readonly address?: string | null,
    public readonly latitude?: number | null,
    public readonly longitude?: number | null,
    public readonly description?: string,
  ) {}

  static create(data: ReferenceContactProps): ReferenceContact {
    return new ReferenceContact(
      data.id,
      data.fullName,
      data.phone,
      data.address,
      data.latitude,
      data.longitude,
      data.description,
    );
  }

  hasLocation(): boolean {
    return this.latitude !== null && this.longitude !== null;
  }

  equals(other: ReferenceContact): boolean {
    return (
      this.fullName === other.fullName &&
      this.address === other.address &&
      this.phone === other.phone
    );
  }
}
