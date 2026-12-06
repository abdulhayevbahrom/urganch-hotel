import { apiSlice } from "./apiSlice";

export const employeeApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    employeeLogin: builder.mutation({
      query: (body) => ({
        url: "/employee/login",
        method: "POST",
        body,
      }),
    }),
    getEmployees: builder.query({
      query: () => "/employees",
      providesTags: ["Employee"],
    }),
    createEmployee: builder.mutation({
      query: (body) => ({
        url: "/employee",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Employee", "Dashboard"],
    }),
    updateEmployee: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/employee/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Employee", "Dashboard"],
    }),
    deleteEmployee: builder.mutation({
      query: (id) => ({
        url: `/employee/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Employee", "Dashboard"],
    }),
    getPayrolls: builder.query({
      query: (params = {}) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return;
          search.set(key, String(value));
        });
        return `/payrolls?${search.toString()}`;
      },
      providesTags: ["Payroll"],
    }),
    getPayrollHistory: builder.query({
      query: (params = {}) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return;
          search.set(key, String(value));
        });
        return `/payroll-history?${search.toString()}`;
      },
      providesTags: ["Payroll"],
    }),
    getPayrollPreview: builder.query({
      query: ({ employeeId, month }) =>
        `/payroll/preview?employeeId=${encodeURIComponent(employeeId)}&month=${encodeURIComponent(month)}`,
      skip: ({ employeeId, month }) => !employeeId || !month,
    }),
    createPayroll: builder.mutation({
      query: (body) => ({
        url: "/payroll",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Payroll", "Dashboard"],
    }),
    updatePayroll: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/payroll/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Payroll", "Dashboard"],
    }),
    updatePayrollAction: builder.mutation({
      query: ({ id, actionId, ...body }) => ({
        url: `/payroll/${id}/action/${actionId}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Payroll", "Dashboard"],
    }),
    deletePayrollAction: builder.mutation({
      query: ({ id, actionId }) => ({
        url: `/payroll/${id}/action/${actionId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Payroll", "Dashboard"],
    }),
    deletePayroll: builder.mutation({
      query: (id) => ({
        url: `/payroll/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Payroll", "Dashboard"],
    }),
    getRooms: builder.query({
      query: () => "/rooms",
      providesTags: ["Room"],
    }),
    createRoom: builder.mutation({
      query: (body) => ({
        url: "/room",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Room", "Dashboard"],
    }),
    updateRoom: builder.mutation({
      query: ({ id, body }) => ({
        url: `/room/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Room", "Dashboard"],
    }),
    deleteRoom: builder.mutation({
      query: (id) => ({
        url: `/room/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Room", "Dashboard"],
    }),
    getGuests: builder.query({
      query: (params = {}) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return;
          search.set(key, String(value));
        });
        return `/guests?${search.toString()}`;
      },
      providesTags: ["Guest"],
    }),
    getOccupancy: builder.query({
      query: ({ from, to }) =>
        `/occupancy?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      providesTags: ["Guest", "Room"],
    }),
    getVipRequests: builder.query({
      query: (status = "pending") =>
        `/vip-requests?status=${encodeURIComponent(status)}`,
      providesTags: ["VipRequest"],
    }),
    getVipRequestsCount: builder.query({
      query: (status = "pending") =>
        `/vip-requests/count?status=${encodeURIComponent(status)}`,
      providesTags: ["VipRequest"],
    }),
    decideVipRequest: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/vip-request/${id}/decision`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["VipRequest", "Guest"],
    }),
    getGuestByPassport: builder.query({
      query: (passport) => `/guest/by-passport/${encodeURIComponent(passport)}`,
    }),
    getGuestById: builder.query({
      query: (id) => `/guest/${encodeURIComponent(id)}`,
    }),
    createGuest: builder.mutation({
      query: (body) => ({
        url: "/guest",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Guest", "Room", "Dashboard", "Cash"],
    }),
    createGuestsBulk: builder.mutation({
      query: (body) => ({
        url: "/guests/bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Guest", "Room", "Dashboard", "Cash"],
    }),
    getGroupBookings: builder.query({
      query: ({ tab = "active", page = 1, limit = 20 } = {}) =>
        `/group-bookings?tab=${encodeURIComponent(tab)}&page=${page}&limit=${limit}`,
      providesTags: ["GroupBooking", "Guest"],
    }),
    createGroupBooking: builder.mutation({
      query: (body) => ({
        url: "/group-booking",
        method: "POST",
        body,
      }),
      invalidatesTags: ["GroupBooking", "Guest", "Room", "Dashboard"],
    }),
    updateGroupBooking: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/group-booking/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["GroupBooking", "Guest", "Dashboard", "Cash"],
    }),
    deleteGroupBooking: builder.mutation({
      query: (id) => ({
        url: `/group-booking/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["GroupBooking", "Guest", "Room", "Dashboard"],
    }),
    addGroupPayment: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/group-booking/${id}/payment`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["GroupBooking", "Guest", "Dashboard", "Cash"],
    }),
    updateGuest: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/guest/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Guest", "Dashboard", "Cash"],
    }),
    addGuestPayment: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/guest/${id}/payment`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Guest", "Dashboard", "Cash"],
    }),
    updateGuestPayment: builder.mutation({
      query: ({ id, paymentIndex, ...body }) => ({
        url: `/guest/${id}/payment/${paymentIndex}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Guest", "Dashboard", "Cash"],
    }),
    checkoutGuest: builder.mutation({
      query: (id) => ({
        url: `/guest/${id}/checkout`,
        method: "POST",
      }),
      invalidatesTags: ["Guest", "Room", "Dashboard"],
    }),
    continueGuestStay: builder.mutation({
      query: ({ id, additionalDays }) => ({
        url: `/guest/${id}/continue`,
        method: "POST",
        body: { additionalDays },
      }),
      invalidatesTags: ["Guest", "Room", "Dashboard"],
    }),
    checkoutGuestsBulk: builder.mutation({
      query: (body) => ({
        url: "/guests/checkout-bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Guest", "Room", "Dashboard"],
    }),
    deleteGuest: builder.mutation({
      query: (id) => ({
        url: `/guest/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Guest", "Room", "Dashboard"],
    }),
    addGuestService: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/guest/${id}/service`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Guest", "Dashboard"],
    }),
    deleteGuestService: builder.mutation({
      query: ({ id, serviceIndex }) => ({
        url: `/guest/${id}/service/${serviceIndex}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Guest", "Dashboard"],
    }),
    getServices: builder.query({
      query: (activeOnly = false) =>
        `/services${activeOnly ? "?activeOnly=true" : ""}`,
      providesTags: ["Service"],
    }),
    createService: builder.mutation({
      query: (body) => ({
        url: "/service",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Service"],
    }),
    updateService: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/service/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Service"],
    }),
    deleteService: builder.mutation({
      query: (id) => ({
        url: `/service/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Service"],
    }),
    getHallBookings: builder.query({
      query: (tab = "all") =>
        `/hall-bookings${tab ? `?tab=${encodeURIComponent(tab)}` : ""}`,
      providesTags: ["HallBooking"],
    }),
    createHallBooking: builder.mutation({
      query: (body) => ({
        url: "/hall-booking",
        method: "POST",
        body,
      }),
      invalidatesTags: ["HallBooking", "Cash"],
    }),
    updateHallBooking: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/hall-booking/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["HallBooking", "Cash"],
    }),
    addHallBookingPayment: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/hall-booking/${id}/payment`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["HallBooking", "Cash"],
    }),
    cancelHallBooking: builder.mutation({
      query: (id) => ({
        url: `/hall-booking/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: ["HallBooking"],
    }),
    deleteHallBooking: builder.mutation({
      query: (id) => ({
        url: `/hall-booking/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["HallBooking"],
    }),
    getExpenses: builder.query({
      query: (params = {}) => {
        const search = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
          if (value === undefined || value === null || value === "") return;
          search.set(key, String(value));
        });
        return `/expenses?${search.toString()}`;
      },
      providesTags: ["Expense"],
    }),
    getDashboardSummary: builder.query({
      query: (params = {}) => {
        const { month, date } = typeof params === "string" ? { month: params } : params;
        const search = new URLSearchParams();
        if (month) search.set("month", month);
        if (date) search.set("date", date);
        return search.size ? `/dashboard?${search.toString()}` : "/dashboard";
      },
      providesTags: ["Dashboard"],
    }),
    getCashSummary: builder.query({
      query: ({ page = 1, limit = 50 } = {}) =>
        `/cash?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
      providesTags: ["Cash"],
    }),
    getDailyCashControl: builder.query({
      query: ({ date, cashierId = "", page = 1, limit = 50 }) => {
        const search = new URLSearchParams({
          date: String(date),
          page: String(page),
          limit: String(limit),
        });
        if (cashierId) search.set("cashierId", String(cashierId));
        return `/cash/daily-control?${search.toString()}`;
      },
      providesTags: ["Cash"],
    }),
    closeCash: builder.mutation({
      query: (body) => ({
        url: "/cash/close",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Cash"],
    }),
    createCashExpense: builder.mutation({
      query: (body) => ({ url: "/cash/expense", method: "POST", body }),
      invalidatesTags: ["Cash", "Expense", "Dashboard"],
    }),
    decideCashClosure: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/cash/closures/${id}/decision`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Cash"],
    }),
    getReportsSummary: builder.query({
      query: ({ from, to } = {}) => {
        const search = new URLSearchParams();
        if (from) search.set("from", String(from));
        if (to) search.set("to", String(to));
        const query = search.toString();
        return query ? `/reports-summary?${query}` : "/reports-summary";
      },
    }),
    getDailyReport: builder.query({
      query: (date) => `/reports-daily?date=${encodeURIComponent(String(date || ""))}`,
    }),
    createExpense: builder.mutation({
      query: (body) => ({
        url: "/expense",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Expense", "Dashboard"],
    }),
    updateExpense: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/expense/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Expense", "Dashboard"],
    }),
    deleteExpense: builder.mutation({
      query: (id) => ({
        url: `/expense/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Expense", "Dashboard"],
    }),
    deleteExpensesBulk: builder.mutation({
      query: (ids) => ({
        url: "/expenses/bulk",
        method: "DELETE",
        body: { ids },
      }),
      invalidatesTags: ["Expense", "Dashboard"],
    }),
    getSettings: builder.query({
      query: () => "/settings",
      providesTags: ["Settings"],
    }),
    updateSettings: builder.mutation({
      query: (body) => ({
        url: "/settings",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Settings", "Guest", "Dashboard"],
    }),
    sendSupportMessage: builder.mutation({
      query: (body) => ({
        url: "/support/message",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const {
  useEmployeeLoginMutation,
  useGetEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useGetPayrollsQuery,
  useGetPayrollHistoryQuery,
  useGetPayrollPreviewQuery,
  useCreatePayrollMutation,
  useUpdatePayrollMutation,
  useUpdatePayrollActionMutation,
  useDeletePayrollActionMutation,
  useDeletePayrollMutation,
  useGetRoomsQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useGetGuestsQuery,
  useLazyGetGuestsQuery,
  useGetOccupancyQuery,
  useGetVipRequestsQuery,
  useGetVipRequestsCountQuery,
  useDecideVipRequestMutation,
  useLazyGetGuestByPassportQuery,
  useLazyGetGuestByIdQuery,
  useCreateGuestMutation,
  useCreateGuestsBulkMutation,
  useGetGroupBookingsQuery,
  useCreateGroupBookingMutation,
  useUpdateGroupBookingMutation,
  useDeleteGroupBookingMutation,
  useAddGroupPaymentMutation,
  useUpdateGuestMutation,
  useAddGuestPaymentMutation,
  useUpdateGuestPaymentMutation,
  useCheckoutGuestMutation,
  useContinueGuestStayMutation,
  useCheckoutGuestsBulkMutation,
  useDeleteGuestMutation,
  useAddGuestServiceMutation,
  useDeleteGuestServiceMutation,
  useGetServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  useGetHallBookingsQuery,
  useCreateHallBookingMutation,
  useUpdateHallBookingMutation,
  useAddHallBookingPaymentMutation,
  useCancelHallBookingMutation,
  useDeleteHallBookingMutation,
  useGetExpensesQuery,
  useGetDashboardSummaryQuery,
  useGetCashSummaryQuery,
  useGetDailyCashControlQuery,
  useCloseCashMutation,
  useCreateCashExpenseMutation,
  useDecideCashClosureMutation,
  useGetReportsSummaryQuery,
  useGetDailyReportQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
  useDeleteExpensesBulkMutation,
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useSendSupportMessageMutation,
} = employeeApi;
