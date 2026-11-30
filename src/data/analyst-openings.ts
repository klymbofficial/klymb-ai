/**
 * The roles the Data Analyst course's interview is for. The join page and the
 * course page list them, so the promise names real jobs. Add one object per
 * role, and remove it when it is filled. While this is empty the pages say
 * the roles are shared when the learner asks for the interview.
 */
export interface Opening {
  title: string;
  /** Where the work is, as a person would say it: "Guwahati", "Remote", "Hybrid, Bengaluru". */
  where: string;
  /** One plain line on the work. */
  summary: string;
}

export const ANALYST_OPENINGS: Opening[] = [];
