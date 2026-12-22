"use client";

import type { ReactNode } from "react";
import { CourseUserProvider } from "@/components/course-app/user";

/** Who is watching, for the email the lesson player draws on its videos. */
export function Viewer({ email, children }: { email: string; children: ReactNode }) {
  return <CourseUserProvider value={{ email, name: null }}>{children}</CourseUserProvider>;
}
