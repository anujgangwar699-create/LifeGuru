
export enum CreativeType {
  STATIC = 'STATIC',
  VIDEO = 'VIDEO'
}

export interface AdData {
  title: string;
  subheading: string;
  price: string;
  mandir: string;
  date: string;
  cta: string;
}

export interface GeneratedAsset {
  id: string;
  type: CreativeType;
  url: string;
  timestamp: number;
  prompt: string;
  style: string;
}
