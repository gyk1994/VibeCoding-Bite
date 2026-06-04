export type TravelMethod = 'desk' | 'walk' | 'delivery';
export type ScenarioKey = 'normal' | 'post_meeting' | 'family' | 'crazy';
export type EnduranceLevel = 1 | 3 | 5;

export interface Restaurant {
  id: string;
  name: string;
  tags: string[];
  batteryMin: number;
  deliveryType: TravelMethod;
  scenarios: ScenarioKey[];
  recommend: string;
  reviewComment: string;
  isFavorite: boolean;
  createdAt?: string;
  isUserAdded?: boolean;
}

export interface FilterState {
  endurance: EnduranceLevel;
  travelMethod: TravelMethod;
  scenario: ScenarioKey;
}
