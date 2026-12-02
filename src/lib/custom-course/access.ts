import { hasRole, isAdmin, type CompanyMember } from "@/lib/company/access";

/**
 * Who sees custom courses in a workspace: the company's admins, who order and
 * approve them, and company heads, who can follow them but change nothing.
 */
export const seesCustomCourses = (m: CompanyMember) => isAdmin(m) || hasRole(m, ["company_head"]);
export const editsCustomCourses = (m: CompanyMember) => isAdmin(m);
