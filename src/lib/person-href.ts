/** Admin › one learner across every course. Safe on server and client. */
export const personHref = (email: string) => `/admin/people?email=${encodeURIComponent(email)}`;
