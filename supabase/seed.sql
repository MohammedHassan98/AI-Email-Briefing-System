-- ============================================================
-- Seed Data for AI Email Briefing System
-- 10 advisors · 50 students · actions · briefing runs
-- Run in the Supabase Dashboard SQL Editor after migrations.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. Advisors (10 total — 8 active, 2 inactive)
-- ────────────────────────────────────────────────────────────

insert into public.advisors (name, email, is_active, timezone) values
  ('Dr. Sarah Mitchell',    'sarah.mitchell@university.edu',    true,  'America/Chicago'),
  ('Prof. James Carter',    'james.carter@university.edu',      true,  'America/New_York'),
  ('Maria Lopez',           'maria.lopez@university.edu',       true,  'America/Denver'),
  ('Dr. Kenji Tanaka',      'kenji.tanaka@university.edu',      true,  'America/Los_Angeles'),
  ('Prof. Amara Okonkwo',   'amara.okonkwo@university.edu',     true,  'America/Chicago'),
  ('Rachel Goldstein',      'rachel.goldstein@university.edu',   true,  'America/New_York'),
  ('Dr. Vikram Patel',      'vikram.patel@university.edu',      true,  'America/Denver'),
  ('Lisa Johansson',        'lisa.johansson@university.edu',     true,  'America/Chicago'),
  ('David Chen',            'david.chen@university.edu',         false, 'America/Los_Angeles'),
  ('Prof. Helen Kowalski',  'helen.kowalski@university.edu',     false, 'America/New_York');

-- ────────────────────────────────────────────────────────────
-- 2. Students (50 total, spread across all 10 advisors)
-- ────────────────────────────────────────────────────────────

-- ── Advisor 1: Dr. Sarah Mitchell (6 students) ─────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (1, 'Alex',      'Johnson',    'alex.johnson@student.edu',      'critical', 'Missed 3 consecutive classes and failed midterm exam.',                now() - interval '14 days', 'Previously on academic probation in Fall 2025.',           true),
  (1, 'Priya',     'Sharma',     'priya.sharma@student.edu',      'high',     'GPA dropped from 3.4 to 2.1 this semester.',                          now() - interval '7 days',  'Working two part-time jobs. Financial aid review pending.', true),
  (1, 'Marcus',    'Williams',   'marcus.williams@student.edu',   'medium',   'Stopped attending office hours; missed 2 assignments.',                now() - interval '3 days',  null,                                                       true),
  (1, 'Emily',     'Davis',      'emily.davis@student.edu',       'low',      null,                                                                  now() - interval '1 day',   'Strong student. On dean''s list.',                         false),
  (1, 'Zara',      'Hassan',     'zara.hassan@student.edu',       'high',     'Flagged by early-alert system. Missed 4 of last 5 quizzes.',          now() - interval '9 days',  'First-generation college student.',                        true),
  (1, 'Derek',     'Thompson',   'derek.thompson@student.edu',    'medium',   'Submitted last 3 papers after deadline.',                              now() - interval '2 days',  null,                                                       true);

-- ── Advisor 2: Prof. James Carter (6 students) ─────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (2, 'Jordan',    'Brown',      'jordan.brown@student.edu',      'critical', 'No LMS login for 21 days. Unresponsive to emails.',                   now() - interval '21 days', 'Roommate reported personal issues. Dean of students notified.', true),
  (2, 'Fatima',    'Al-Rashid',  'fatima.alrashid@student.edu',   'high',     'Withdrew from 2 of 5 courses. Remaining grades are D and F.',         now() - interval '10 days', 'International student — visa status may be affected.',          true),
  (2, 'Tyler',     'Nguyen',     'tyler.nguyen@student.edu',      'medium',   'Late submissions on 4 out of 6 assignments.',                         now() - interval '2 days',  null,                                                           true),
  (2, 'Sofia',     'Reyes',      'sofia.reyes@student.edu',       'low',      null,                                                                  now(),                      'Consistent performer.',                                        false),
  (2, 'Brandon',   'Lee',        'brandon.lee@student.edu',       'critical', 'Zero attendance since Week 6. No response to wellness check.',        now() - interval '25 days', 'Counseling center outreach attempted twice.',                   true),
  (2, 'Megan',     'Clark',      'megan.clark@student.edu',       'medium',   'Scored below 50% on two consecutive exams.',                          now() - interval '4 days',  'Expressed test anxiety during advising.',                       true);

-- ── Advisor 3: Maria Lopez (5 students) ────────────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (3, 'Liam',      'O''Brien',   'liam.obrien@student.edu',       'high',     'Failed lab practical. Attendance below 60%.',                         now() - interval '5 days',  'Was involved in a car accident last month.',                   true),
  (3, 'Aisha',     'Patel',      'aisha.patel@student.edu',       'medium',   'Declining quiz scores over the last 4 weeks.',                        now() - interval '3 days',  'Mentioned feeling overwhelmed during advising session.',       true),
  (3, 'Noah',      'Kim',        'noah.kim@student.edu',          'low',      null,                                                                  now() - interval '1 day',   null,                                                          false),
  (3, 'Chloe',     'Martinez',   'chloe.martinez@student.edu',    'low',      null,                                                                  now(),                      'Excellent engagement.',                                        false),
  (3, 'Ethan',     'Rivera',     'ethan.rivera@student.edu',      'critical', 'Academic integrity violation pending review. Suspended from lab.',     now() - interval '12 days', 'Hearing scheduled for next week.',                             true);

-- ── Advisor 4: Dr. Kenji Tanaka (5 students) ───────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (4, 'Olivia',    'Foster',     'olivia.foster@student.edu',     'high',     'Missed final project deadline. Currently at 48% course grade.',       now() - interval '6 days',  'Dealing with family emergency out of state.',                  true),
  (4, 'Jamal',     'Washington', 'jamal.washington@student.edu',  'critical', 'Dropped below minimum credit hours. Scholarship at risk.',            now() - interval '18 days', 'Financial aid office notified.',                               true),
  (4, 'Hannah',    'Wright',     'hannah.wright@student.edu',     'medium',   'Inconsistent attendance pattern — present/absent alternating weeks.',  now() - interval '4 days',  null,                                                          true),
  (4, 'Ryan',      'Scott',      'ryan.scott@student.edu',        'low',      null,                                                                  now() - interval '1 day',   'Solid performance across all courses.',                        false),
  (4, 'Nina',      'Volkov',     'nina.volkov@student.edu',       'high',     'Reported by TA for disengagement. Hasn''t spoken in class in 3 weeks.', now() - interval '8 days', 'International student from Belarus.',                          true);

-- ── Advisor 5: Prof. Amara Okonkwo (5 students) ────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (5, 'Carlos',    'Gutierrez',  'carlos.gutierrez@student.edu',  'critical', 'Has not submitted any work in 3 weeks. Email bounced.',              now() - interval '22 days', 'May have changed contact info.',                              true),
  (5, 'Trinity',   'Jackson',    'trinity.jackson@student.edu',   'high',     'Failed 2 prerequisite exams. At risk of course removal.',             now() - interval '6 days',  'Tutor assigned last week.',                                   true),
  (5, 'Samuel',    'Adams',      'samuel.adams@student.edu',      'medium',   'Homework completion rate dropped from 95% to 60%.',                   now() - interval '3 days',  null,                                                          true),
  (5, 'Grace',     'Chen',       'grace.chen@student.edu',        'low',      null,                                                                  now(),                      'Research assistant. High performer.',                          false),
  (5, 'Kwame',     'Mensah',     'kwame.mensah@student.edu',      'medium',   'Missed group project meetings. Teammates escalated.',                  now() - interval '5 days',  'Transfer student — still adjusting.',                          true);

-- ── Advisor 6: Rachel Goldstein (5 students) ────────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (6, 'Isabella',  'Romano',     'isabella.romano@student.edu',   'high',     'Dropped from B+ to D- in organic chemistry. Lab attendance 40%.',    now() - interval '8 days',  'Considering changing major.',                                  true),
  (6, 'Michael',   'O''Connor',  'michael.oconnor@student.edu',   'critical', 'Hospitalized — missed 2 weeks of classes. No make-up plan yet.',     now() - interval '16 days', 'Dean of students coordinating accommodations.',               true),
  (6, 'Jasmine',   'Taylor',     'jasmine.taylor@student.edu',    'medium',   'Submitted blank answers on last exam. Possible test anxiety.',        now() - interval '4 days',  'Referred to counseling center.',                               true),
  (6, 'Kevin',     'Park',       'kevin.park@student.edu',        'low',      null,                                                                  now() - interval '1 day',   '4.0 GPA. Applying to grad school.',                           false),
  (6, 'Destiny',   'Moore',      'destiny.moore@student.edu',     'high',     'Caught plagiarizing on essay. Prior warning on file.',                 now() - interval '7 days',  'Academic integrity meeting scheduled.',                        true);

-- ── Advisor 7: Dr. Vikram Patel (5 students) ───────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (7, 'Abigail',   'Foster',     'abigail.foster@student.edu',    'critical', 'GPA below 1.0. Dismissal hearing next month.',                       now() - interval '20 days', 'Appealing academic standing decision.',                        true),
  (7, 'Daniel',    'Hernandez',  'daniel.hernandez@student.edu',  'high',     'Left midterm exam after 10 minutes. Hasn''t returned to class.',      now() - interval '11 days', 'Roommate expressed concern about mental health.',              true),
  (7, 'Mia',       'Sullivan',   'mia.sullivan@student.edu',      'medium',   'Participation grade dropped to zero. Attends but doesn''t engage.',   now() - interval '2 days',  null,                                                          true),
  (7, 'Nathan',    'Russo',      'nathan.russo@student.edu',      'low',      null,                                                                  now(),                      'Honors program.',                                             false),
  (7, 'Amira',     'Diallo',     'amira.diallo@student.edu',      'high',     'Missed registration deadline for next semester. May lose enrollment.', now() - interval '9 days',  'ESL student — may need advising in preferred language.',       true);

-- ── Advisor 8: Lisa Johansson (5 students) ──────────────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (8, 'Benjamin',  'Hughes',     'benjamin.hughes@student.edu',   'critical', 'No-show for scheduled advising meetings 3 times. Probation warning.', now() - interval '15 days', 'Last known contact was with financial aid office.',            true),
  (8, 'Leila',     'Farouk',     'leila.farouk@student.edu',      'high',     'Course load conflict — double-booked labs causing missed sessions.',  now() - interval '5 days',  'Scheduling office aware.',                                    true),
  (8, 'Christopher','Hall',      'christopher.hall@student.edu',   'medium',   'Instructor flagged declining essay quality.',                         now() - interval '3 days',  null,                                                          true),
  (8, 'Yuki',      'Sato',       'yuki.sato@student.edu',         'low',      null,                                                                  now() - interval '1 day',   'Peer tutor for calculus section.',                            false),
  (8, 'Angela',    'Brooks',     'angela.brooks@student.edu',     'medium',   'Missed 3 out of last 5 discussion sections.',                         now() - interval '4 days',  'Working night shifts — possible schedule conflict.',           true);

-- ── Advisor 9: David Chen — inactive (4 students) ──────────
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (9, 'Patrick',   'Murphy',     'patrick.murphy@student.edu',    'high',     'Was flagged before advisor went inactive.',                           now() - interval '30 days', 'Needs reassignment to active advisor.',                        true),
  (9, 'Rachel',    'Green',      'rachel.green@student.edu',      'medium',   'Declining performance — no active advisor monitoring.',                now() - interval '20 days', null,                                                          true),
  (9, 'Sean',      'Kelly',      'sean.kelly@student.edu',        'low',      null,                                                                  now() - interval '10 days', null,                                                          false),
  (9, 'Tanya',     'Ivanova',    'tanya.ivanova@student.edu',     'critical', 'Academic probation. Advisor went inactive before follow-up.',          now() - interval '28 days', 'URGENT: needs immediate reassignment.',                        true);

-- ── Advisor 10: Prof. Helen Kowalski — inactive (4 students)
insert into public.students (advisor_id, first_name, last_name, email, risk_level, risk_reason, last_activity_at, notes, is_at_risk) values
  (10, 'Andre',    'Dupont',     'andre.dupont@student.edu',      'high',     'Missed final project presentation.',                                  now() - interval '14 days', 'Exchange student — semester ends soon.',                       true),
  (10, 'Mei',      'Wong',       'mei.wong@student.edu',          'medium',   'Requested extension on 3 assignments. Stress-related.',               now() - interval '7 days',  'Connected with wellness resources.',                           true),
  (10, 'Lucas',    'Schmidt',    'lucas.schmidt@student.edu',     'low',      null,                                                                  now() - interval '2 days',  null,                                                          false),
  (10, 'Sarah',    'Anderson',   'sarah.anderson@student.edu',    'critical', 'Withdrew from 3 courses. Only 6 credits remaining.',                  now() - interval '19 days', 'Financial aid impact assessment needed.',                       true);

-- ────────────────────────────────────────────────────────────
-- 3. Advisor Actions (15 sample actions across active advisors)
-- ────────────────────────────────────────────────────────────

insert into public.advisor_actions (advisor_id, student_id, action, created_at) values
  -- Dr. Sarah Mitchell
  (1, 1,  'CALL',  now() - interval '1 day'),
  (1, 2,  'REF',   now() - interval '3 days'),
  (1, 5,  '1',     now() - interval '2 days'),
  -- Prof. James Carter
  (2, 7,  'DONE',  now() - interval '2 days'),
  (2, 8,  '1',     now() - interval '1 day'),
  (2, 11, 'CALL',  now() - interval '12 hours'),
  -- Maria Lopez
  (3, 13, 'OTHER', now() - interval '12 hours'),
  (3, 17, 'CALL',  now() - interval '1 day'),
  -- Dr. Kenji Tanaka
  (4, 18, 'REF',   now() - interval '2 days'),
  (4, 19, '2',     now() - interval '1 day'),
  -- Prof. Amara Okonkwo
  (5, 22, 'CALL',  now() - interval '6 hours'),
  (5, 23, '3',     now() - interval '1 day'),
  -- Rachel Goldstein
  (6, 27, 'REF',   now() - interval '4 hours'),
  (6, 28, 'DONE',  now() - interval '1 day'),
  -- Dr. Vikram Patel
  (7, 32, 'CALL',  now() - interval '8 hours');

-- ────────────────────────────────────────────────────────────
-- 4. Briefing Runs (20 runs — recent history for active advisors)
-- ────────────────────────────────────────────────────────────

insert into public.briefing_runs (advisor_id, status, details, created_at) values
  -- Today's runs (completed this morning)
  (1, 'success', '{"studentCount": 5, "briefingCount": 5, "messageId": "msg_t1a"}'::jsonb,   now() - interval '2 hours'),
  (2, 'success', '{"studentCount": 5, "briefingCount": 5, "messageId": "msg_t2a"}'::jsonb,   now() - interval '2 hours'),
  (3, 'success', '{"studentCount": 3, "briefingCount": 3, "messageId": "msg_t3a"}'::jsonb,   now() - interval '2 hours'),
  (4, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_t4a"}'::jsonb,   now() - interval '2 hours'),
  (5, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_t5a"}'::jsonb,   now() - interval '2 hours'),
  (6, 'failure', '{"studentCount": 4, "briefingCount": 0, "error": "Resend API key expired."}'::jsonb, now() - interval '2 hours'),
  (7, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_t7a"}'::jsonb,   now() - interval '2 hours'),
  (8, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_t8a"}'::jsonb,   now() - interval '2 hours'),

  -- Yesterday's runs
  (1, 'success', '{"studentCount": 5, "briefingCount": 5, "messageId": "msg_y1a"}'::jsonb,   now() - interval '1 day'),
  (2, 'success', '{"studentCount": 5, "briefingCount": 5, "messageId": "msg_y2a"}'::jsonb,   now() - interval '1 day'),
  (3, 'success', '{"studentCount": 3, "briefingCount": 3, "messageId": "msg_y3a"}'::jsonb,   now() - interval '1 day'),
  (4, 'failure', '{"studentCount": 4, "briefingCount": 2, "error": "Claude API timeout after 30s."}'::jsonb, now() - interval '1 day'),
  (5, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_y5a"}'::jsonb,   now() - interval '1 day'),
  (6, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_y6a"}'::jsonb,   now() - interval '1 day'),
  (7, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_y7a"}'::jsonb,   now() - interval '1 day'),
  (8, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_y8a"}'::jsonb,   now() - interval '1 day'),

  -- 2 days ago
  (1, 'success', '{"studentCount": 4, "briefingCount": 4, "messageId": "msg_2d1"}'::jsonb,   now() - interval '2 days'),
  (2, 'failure', '{"studentCount": 5, "briefingCount": 5, "error": "Resend rate limit exceeded. Retry after 60s."}'::jsonb, now() - interval '2 days'),
  (3, 'success', '{"studentCount": 3, "briefingCount": 3, "messageId": "msg_2d3"}'::jsonb,   now() - interval '2 days'),
  (5, 'success', '{"studentCount": 3, "briefingCount": 3, "messageId": "msg_2d5"}'::jsonb,   now() - interval '2 days');
