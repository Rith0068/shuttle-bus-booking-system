export interface UpcomingDeparture {
  tripId: number;
  routeName: string;
  busCode: string;
  departureTime: string;
  seatsBooked: number;
  totalSeats: number;
  status: string;
}

export interface DashboardResponse {
  totalBookings: number;
  scheduledTrips: number;
  activeBuses: number;
  totalLocations: number;
  upcomingDepartures: UpcomingDeparture[];
}
