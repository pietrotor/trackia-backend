export interface PropertyImageProps {
  id: string;
  propertyId: string;
  organizationId: string;
  url: string;
  key: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  displayOrder: number;
  isPrimary: boolean;
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export class PropertyImage {
  public readonly id: string;
  public readonly propertyId: string;
  public readonly organizationId: string;
  public readonly url: string;
  public readonly key: string;
  public readonly filename: string;
  public readonly mimeType: string;
  public readonly sizeBytes: number;
  public readonly width: number | null;
  public readonly height: number | null;
  public readonly displayOrder: number;
  public readonly isPrimary: boolean;
  public readonly uploadedBy: string;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  constructor(props: PropertyImageProps) {
    this.id = props.id;
    this.propertyId = props.propertyId;
    this.organizationId = props.organizationId;
    this.url = props.url;
    this.key = props.key;
    this.filename = props.filename;
    this.mimeType = props.mimeType;
    this.sizeBytes = props.sizeBytes;
    this.width = props.width;
    this.height = props.height;
    this.displayOrder = props.displayOrder;
    this.isPrimary = props.isPrimary;
    this.uploadedBy = props.uploadedBy;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  markAsPrimary(): PropertyImage {
    return new PropertyImage({
      ...this,
      isPrimary: true,
      updatedAt: new Date(),
    });
  }

  unmarkAsPrimary(): PropertyImage {
    return new PropertyImage({
      ...this,
      isPrimary: false,
      updatedAt: new Date(),
    });
  }

  updateDisplayOrder(order: number): PropertyImage {
    return new PropertyImage({
      ...this,
      displayOrder: order,
      updatedAt: new Date(),
    });
  }
}
