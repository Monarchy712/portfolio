import { dashboardRepository } from "@/server/repositories/dashboard.repository";

export const dashboardService = {
  getStats() {
    return dashboardRepository.getStats();
  },
};
