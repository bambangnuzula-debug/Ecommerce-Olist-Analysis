export interface Contact {
  id: string;
  name: string;
  phone: string;
  location: {
    lat: number;
    lng: number;
  };
  address?: string;
  createdAt: string;
}
