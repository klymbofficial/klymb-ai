-- LinkedIn becomes its own lead source, so LinkedIn leads (such as the
-- LinkedIn CV list) can be filtered apart from other socials.
alter table course.sales_leads drop constraint if exists sales_leads_source_check;
alter table course.sales_leads add constraint sales_leads_source_check
  check (source in ('socials','linkedin','bought','referral','hackathon','webinar','college','b2b','website','other'));
