import API from "./axiosConfig";

// ============================================================
// API RÉSERVATIONS
// ============================================================
// TODO (Étudiants) : Ces fonctions appellent le backend Spring Boot.
// Endpoints attendus :
//   POST /api/reservations           (créer une réservation - MEMBER)
//   GET  /api/reservations/me        (mes réservations - MEMBER)
//   PUT  /api/reservations/:id/cancel (annuler une réservation)
//   GET  /api/admin/reservations     (toutes les réservations - ADMIN)
// ============================================================

export const reservationApi = {
  // Créer une réservation
  create: (reservationData) => API.post("/reservations", reservationData),

  // Mes réservations (utilisateur connecté)
  getMyReservations: (userId) => API.get("/reservations/me", { 
    params: { userId } 
  }),

  // Annuler une réservation (MEMBER/ADMIN)
  cancel: (id) => API.put(`/reservations/${id}/cancel`),

  
  getAll: () => API.get("/reservations/all"),

  // Supprimer une réservation (ADMIN)
  delete: (id) => API.delete(`/reservations/${id}`),

  // Vérifier les créneaux occupés
  getBusySlots: (spaceId, date) => API.get("/reservations/busy-slots", { 
    params: { spaceId, date } 
  }),
};
