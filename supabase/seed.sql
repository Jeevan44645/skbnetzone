-- ============================================================================
-- S K B Net Zone - Initial 24 Services Seed Data
-- ============================================================================

insert into public.services (
  slug, name, category, description, icon, estimated_time, price_label, popular, is_active, sort_order
) values
-- Government Services (6)
('pan-card-application', 'PAN Card Application', 'Government Services', 'New PAN card application, correction, and e-PAN reprint assistance with accurate form verification.', 'CreditCard', '20-30 mins', 'Starts ₹150', true, true, 1),
('voter-id-application', 'Voter ID Application', 'Government Services', 'New voter registration (Form 6), constituency transfer, and EPIC card download assistance.', 'Vote', '20 mins', 'Starts ₹80', false, true, 3),
('passport-application-assistance', 'Passport Application Assistance', 'Government Services', 'Fresh passport & renewal online form filling, PSK slot scheduling, and document checklist review.', 'BookOpenCheck', '30-45 mins', 'Starts ₹250', true, true, 4),
('government-certificate-applications', 'Government Certificate Applications', 'Government Services', 'Income, caste, domicile, birth, and residence certificate portal filing with acknowledgement slip.', 'Award', '25-30 mins', 'Starts ₹100', false, true, 5),
('online-government-forms', 'Online Government Forms', 'Government Services', 'Welfare schemes, ration card updates, pension portals, and state e-district form submissions.', 'Landmark', '20-30 mins', 'Starts ₹80', false, true, 6),

-- Education Services (6)
('online-exam-applications', 'Online Exam Applications', 'Education Services', 'Error-free form submission for UPSC, SSC, Banking, NEET, JEE, and state entrance exams.', 'GraduationCap', '25-35 mins', 'Starts ₹100', true, true, 7),
('college-admission-applications', 'College Admission Applications', 'Education Services', 'University portal registration, course preference entry, and verified document upload.', 'School', '30 mins', 'Starts ₹120', false, true, 8),
('scholarship-applications', 'Scholarship Applications', 'Education Services', 'National Scholarship Portal (NSP) & state scholarship form filing and renewal tracking.', 'BadgePercent', '25 mins', 'Starts ₹100', false, true, 9),
('exam-results', 'Exam Results', 'Education Services', 'Instant board, university, and competitive exam scorecard lookup and clean laser printout.', 'ClipboardCheck', '5-10 mins', 'Starts ₹20', false, true, 10),
('hall-ticket-downloads', 'Hall Ticket Downloads', 'Education Services', 'Fast admit card and hall ticket download with colour/B&W print and exam instructions check.', 'Ticket', '10 mins', 'Starts ₹30', false, true, 11),
('resume-creation', 'Resume Creation', 'Education Services', 'Modern ATS-friendly resume and biodata formatting tailored for freshers and professionals.', 'FileUser', '30-45 mins', 'Starts ₹150', true, true, 12),

-- Digital Services (7)
('printing-and-photocopy', 'Printing and Photocopy', 'Digital Services', 'Crisp high-speed black & white printing and single/duplex photocopying for documents and notes.', 'Printer', '5-10 mins', 'From ₹2/page', true, true, 13),
('scanning-documents', 'Scanning Documents', 'Digital Services', 'High-resolution document scanning to PDF/JPEG with compression for government & job portals.', 'ScanLine', '10 mins', 'From ₹10/page', false, true, 14),
('colour-printing', 'Colour Printing', 'Digital Services', 'Vibrant colour laser and photo-grade printing for certificates, projects, and charts.', 'Palette', '10 mins', 'From ₹10/page', false, true, 15),
('lamination', 'Lamination', 'Digital Services', 'Protective glossy & matte thermal lamination for IDs, mark sheets, and certificates.', 'Layers', '10 mins', 'Starts ₹20', false, true, 16),
('typing-services', 'Typing Services', 'Digital Services', 'Fast, accurate English and regional typing for letters, agreements, resumes, and project reports.', 'Keyboard', '20-40 mins', 'Starts ₹40/page', false, true, 18),
('pdf-editing-and-conversion', 'PDF Editing and Conversion', 'Digital Services', 'Merge, split, compress, resize photos/signatures, and convert Word/JPG/PDF files cleanly.', 'FileCog', '10-15 mins', 'Starts ₹30', false, true, 19),

-- Other Services (4)
('train-and-bus-ticket-booking', 'Train and Bus Ticket Booking', 'Other Services', 'Authorized IRCTC rail enquiry, train ticket, and intercity bus seat booking assistance.', 'TrainFront', '15 mins', 'Nominal Charge', true, true, 20),
('flight-ticket-assistance', 'Flight Ticket Assistance', 'Other Services', 'Domestic and international flight fare comparison, booking, and web check-in boarding pass.', 'Plane', '20 mins', 'Nominal Charge', false, true, 21),
('online-bill-payments', 'Online Bill Payments', 'Other Services', 'Electricity, water, gas, broadband, DTH, and mobile recharge with instant printed receipt.', 'Receipt', '5-10 mins', 'From ₹10', false, true, 22)
on conflict (slug) do nothing;

-- Note: To promote an existing registered user to Admin in Supabase SQL Editor:
-- update public.users set role = 'admin' where email = 'admin@skbnetzone.com';
