
export interface Religion {
  name: string;
  percentage: number;
}

export interface Resource {
  name: string;
  rank: number;
  description: string;
}

export interface NewsItem {
  title: string;
  summary: string;
  source: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface CountryData {
  name: string;
  capital: string;
  borderingCountries: string[];
  population: number;
  genderRatio: {
    men: number;
    women: number;
  };
  religions: Religion[];
  economicRanking: number;
  resources: Resource[];
  funFact: string;
  news: NewsItem[];
  sources?: GroundingSource[];
}

export interface SearchState {
  isLoading: boolean;
  error: string | null;
  data: CountryData | null;
}
