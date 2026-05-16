-- Create Terms table
SET TIME ZONE 'Australia/Sydney';

CREATE TABLE Terms (
    TermID INT,
    TermName VARCHAR(255) NOT NULL,
    TermStart DATE NOT NULL,
    TermEnd DATE NOT NULL,
    TermYear VARCHAR(255),
    PRIMARY KEY (TermID)
);

-- Create the CourseAdmin table first
CREATE TABLE CourseAdmin (
    CourseAdminID INT NOT NULL,
    CourseAdminName VARCHAR(255) NOT NULL,
    CourseAdminZID VARCHAR(255) NOT NULL,
    CourseAdminEmail VARCHAR(255) NOT NULL, -- Added Email
    CourseAdminPassword VARCHAR(255) NOT NULL,
    PRIMARY KEY (CourseAdminID)
);

-- Then create the Courses table
CREATE TABLE Courses (
    CourseID INT,
    CourseNumber VARCHAR(255) NOT NULL,
    CourseName VARCHAR(255) NOT NULL,
    TermID INT,
    PRIMARY KEY (CourseID),
    FOREIGN KEY (TermID) REFERENCES Terms(TermID)
);

-- Finally create CourseAdminCourses that references CourseAdmin and Courses
CREATE TABLE CourseAdminCourses (
    CourseAdminID INT NOT NULL,
    CourseID INT NOT NULL,
    PRIMARY KEY (CourseAdminID, CourseID),
    FOREIGN KEY (CourseAdminID) REFERENCES CourseAdmin(CourseAdminID),
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)
);

-- There can be many Classes in one Course
-- Create Classes table
CREATE TABLE Classes (
    ClassID INT NOT NULL,
    ClassName VARCHAR(255) NOT NULL,
    CourseID INT NOT NULL,
    PRIMARY KEY (ClassID),
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)
);

-- Create Tutors table (with TutorZID, TutorEmail and TutorPassword)
CREATE TABLE Tutors (
    TutorID INT NOT NULL,
    TutorName VARCHAR(255) NOT NULL,
    TutorZID VARCHAR(255) NOT NULL,
    TutorEmail VARCHAR(255) NOT NULL,  -- Added Email
    TutorPassword VARCHAR(255) NOT NULL,
    PRIMARY KEY (TutorID)
);

-- Many-to-Many Relationship between Tutors and Classes
-- Create Join Table for Tutors and Classes
CREATE TABLE TutorClasses (
    TutorID INT NOT NULL,
    ClassID INT NOT NULL,
    PRIMARY KEY (TutorID, ClassID),
    FOREIGN KEY (TutorID) REFERENCES Tutors(TutorID),
    FOREIGN KEY (ClassID) REFERENCES Classes(ClassID)
);

-- Create Students table (with StudentZID, StudentEmail, and StudentPassword)
CREATE TABLE Students (
    StudentID INT NOT NULL,
    StudentName VARCHAR(255) NOT NULL,
    StudentZID VARCHAR(255) NOT NULL,
    StudentEmail VARCHAR(255) NOT NULL,  -- Added Email
    StudentPassword VARCHAR(255) NOT NULL,
    PRIMARY KEY (StudentID)
);

-- Many-to-Many Relationship between Students and Classes
-- Create Join Table for Students and Classes
CREATE TABLE StudentClasses (
    StudentID INT NOT NULL,
    ClassID INT NOT NULL,
    PRIMARY KEY (StudentID, ClassID),
    FOREIGN KEY (StudentID) REFERENCES Students(StudentID),
    FOREIGN KEY (ClassID) REFERENCES Classes(ClassID)
);

-- Many Assignments per Course
-- Create Assignments table
CREATE TABLE Assignments (
    AssignmentID SERIAL PRIMARY KEY,
    AssignmentName VARCHAR(255) NOT NULL,
    CourseID INT NOT NULL,
    IsAutoMarked BOOLEAN NOT NULL,
    Weighting INT NOT NULL,
    AssignmentStart TIMESTAMP NOT NULL,
    AssignmentEnd TIMESTAMP NOT NULL,
    SubmissionCloseDate TIMESTAMP NOT NULL,
    MarksAvailable INT NOT NULL,
    isVisible BOOLEAN NOT NULL,
    Penalty INT NOT NULL,
    FeedbackVisible BOOLEAN NOT NULL,
    CanSubmit BOOLEAN NOT NULL,
    NumberOfTestcases INT NOT NULL,
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)
);

-- Many Submissions per Assignment
-- Create Submissions table
CREATE TABLE Submissions (
    SubmissionID SERIAL PRIMARY KEY,
    StudentID INT NOT NULL,
    AssignmentID INT NOT NULL,
    SubmissionDate TIMESTAMP,
    DueDate TIMESTAMP NOT NULL,
    SubmissionCloseDate TIMESTAMP NOT NULL,
    ELS BOOLEAN NOT NULL,
    CanSubmit BOOLEAN NOT NULL,
    SubmissionFilePath VARCHAR(255),  -- Path to the ZIP file in the file system
    Status VARCHAR(20) NOT NULL CHECK (Status IN ('pending release', 'no submission', 'submitted', 'marking', 'feedback')) DEFAULT 'pending',
    Feedback TEXT,
    TestcasesPassed INT, 
    Grade DECIMAL(5, 2),
    
    FOREIGN KEY (StudentID) REFERENCES Students(StudentID),
    FOREIGN KEY (AssignmentID) REFERENCES Assignments(AssignmentID)
);

-- Repeat this for any other table that references Assignments

CREATE TABLE SubmissionFiles (
    FileID SERIAL PRIMARY KEY,
    SubmissionID INT NOT NULL REFERENCES Submissions(SubmissionID) ON DELETE CASCADE,
    FileName VARCHAR(255) NOT NULL,
    FilePath VARCHAR(500) NOT NULL,
    SubmissionDate TIMESTAMP NOT NULL
);

-- -- Metadata for each submissions
-- CREATE TABLE SubmissionFiles (
--     FileID SERIAL PRIMARY KEY,
--     SubmissionID INT,
--     FileName VARCHAR(255),
--     FilePath VARCHAR(255),
--     SubmissionDate TIMESTAMP,
--     FOREIGN KEY (SubmissionID) REFERENCES Submissions(SubmissionID)
-- );

CREATE TABLE ResetCodes (
    Email VARCHAR(255) NOT NULL,
    Code VARCHAR(255) NOT NULL
);

-- Many Dryruns per Assignment
-- Create Dryruns table
CREATE TABLE Dryruns (
    DryrunID INT NOT NULL,
    AssignmentID INT NOT NULL,
    DryRunFile VARCHAR(255) NOT NULL,
    PRIMARY KEY (DryrunID),
    FOREIGN KEY (AssignmentID) REFERENCES Assignments(AssignmentID)
);

-- Many Automarks per Assignment
-- Create AutoMarkers table
CREATE TABLE AutoMarkers (
    AutoMarkerID INT NOT NULL,
    AssignmentID INT NOT NULL,
    AutoMarkerFile VARCHAR(255) NOT NULL,
    PRIMARY KEY (AutoMarkerID),
    FOREIGN KEY (AssignmentID) REFERENCES Assignments(AssignmentID)
);

-- Students can have many Grades, each for 1 Assignment
-- Create Grades table
-- CREATE TABLE Grades (
--     GradeID INT NOT NULL,
--     StudentID INT NOT NULL,
--     AssignmentID INT NOT NULL,
--     Grade DECIMAL(5, 2) NOT NULL,  -- Decimal with 2 decimal places, e.g., 89.50
--     PRIMARY KEY (GradeID),
--     FOREIGN KEY (StudentID) REFERENCES Students(StudentID),
--     FOREIGN KEY (AssignmentID) REFERENCES Assignments(AssignmentID)
-- );

-- Create SiteAdmin table
CREATE TABLE SiteAdmin (
    SiteAdminID INT NOT NULL,
    SiteAdminName VARCHAR(255) NOT NULL,
    SiteAdminZID VARCHAR(255) NOT NULL,
    SiteAdminEmail VARCHAR(255) NOT NULL,  -- Added Email
    SiteAdminPassword VARCHAR(255) NOT NULL,
    PRIMARY KEY (SiteAdminID)
);

CREATE TABLE AssignmentTestcases (
    AssignmentID INT NOT NULL,
    TestcaseID INT NOT NULL,
    TestcaseName VARCHAR(255) NOT NULL,
    TestcaseInputPath VARCHAR(255),
    TestcaseOutputPath VARCHAR(255),
    PRIMARY KEY (AssignmentID, TestcaseID),
    FOREIGN KEY (AssignmentID) REFERENCES Assignments(AssignmentID)
);

CREATE TABLE StudentTestcaseOutput (
    SubmissionID INT NOT NULL,
    AssignmentID INT NOT NULL,
    TestcaseID INT NOT NULL,
    hasPassed BOOLEAN NOT NULL,
    StudentOutputPath VARCHAR(255),
    PRIMARY KEY (SubmissionID, AssignmentID, TestcaseID),
    FOREIGN KEY (SubmissionID) REFERENCES Submissions(SubmissionID),
    FOREIGN KEY (AssignmentID, TestcaseID) REFERENCES AssignmentTestcases(AssignmentID, TestcaseID)
);



-- Insert more data into Terms
INSERT INTO Terms (TermID, TermName, TermStart, TermEnd, TermYear)
VALUES
(1, '24T1', '2024-01-15', '2024-05-15', '2024'),
(2, '24T2', '2024-06-01', '2024-09-01', '2024'),
(3, '24T3', '2024-09-15', '2024-12-15', '2024'),
(4, '23T1', '2023-01-15', '2023-05-15', '2023'),
(5, '23T2', '2023-06-01', '2023-09-01', '2023'),
(6, '23T3', '2023-09-15', '2023-12-15', '2023'),
(7, '25T1', '2025-01-15', '2025-05-15', '2025'),
(8, '25T2', '2025-06-01', '2025-09-01', '2025'),
(9, '25T3', '2025-09-15', '2025-12-15', '2025');


-- Insert more data into Courses for various terms
INSERT INTO Courses (CourseID, CourseNumber, CourseName, TermID)
VALUES
(1, 'COMP1511', 'Introduction to Programming', 1),
(2, 'COMP6080', 'Frontend Programming', 2),
(3, 'COMP3311', 'Database Systems', 3),
(4, 'COMP2041', 'Software Construction', 4),
(5, 'COMP2511', 'Object-Oriented Design', 5),
(6, 'COMP3900', 'Capstone Project', 6),
(7, 'COMP9311', 'Database Systems Implementation', 7),
(8, 'COMP6080', 'Frontend Web Programming', 8),
(9, 'COMP3311', 'Database Systems', 9),
(10, 'COMP1511', 'Introduction to Programming', 4),
(11, 'COMP6710', 'Programming Principles', 5),
(12, 'COMP9315', 'Database Internals', 6),
(13, 'COMP9417', 'Machine Learning', 7),
(14, 'COMP2121', 'Microprocessors', 8),
(15, 'COMP9242', 'Advanced Operating Systems', 9),
(16, 'COMP2521', 'Data Structures and Algorithms', 3),
(17, 'COMP3141', 'Software Development Techniques', 3),
(18, 'COMP1531', 'Software Engineering Fundamentals', 3),
(19, 'COMP3331', 'Computer Networks and Applications', 3),
(20, 'COMP9444', 'Neural Networks and Deep Learning', 3),
(21, 'COMP4920', 'Ethics in IT', 3),
(22, 'COMP4161', 'Theory of Computation', 3),
(23, 'COMP6721', 'Artificial Intelligence', 3),
(24, 'COMP6443', 'Cybersecurity Fundamentals', 3),
(25, 'COMP4951', 'IT Capstone Project', 3),
(26, 'COMP9153', 'Advanced Database Systems', 2),
(27, 'COMP9900', 'Enterprise Programming', 1),
(28, 'COMP3131', 'Concurrent Programming', 5),
(29, 'COMP9021', 'Principles of Programming', 7),
(30, 'COMP9291', 'Special Topics in Software Engineering', 6),
(31, 'COMP9301', 'Data Science Fundamentals', 4),
(32, 'COMP2511', 'Object-Oriented Design & Programming', 8),
(33, 'COMP9020', 'Foundations of Computer Science', 9),
(34, 'COMP6081', 'Advanced Frontend Development', 2),
(35, 'COMP9302', 'Data Mining', 1);

-- Insert more CourseAdmins (Lecturers)
INSERT INTO CourseAdmin (CourseAdminID, CourseAdminName, CourseAdminEmail, CourseAdminZID, CourseAdminPassword)
VALUES
(1, 'John Doe','z1234567@ad.unsw.edu.au', 'z1234567', 'password1'),
(2, 'Jane Smith','z2345678@ad.unsw.edu.au', 'z2345678', 'password2'),
(3, 'Richard Roe','z3456789@ad.unsw.edu.au', 'z3456789', 'password3'),
(4, 'Dave Peters', 'z4567890@ad.unsw.edu.au', 'z4567890', 'password4'),
(5, 'Emma Ledecky', 'z5678901@ad.unsw.edu.au', 'z5678901', 'password5'),
(6, 'Frank Green', 'z6789012@ad.unsw.edu.au', 'z6789012', 'password6'),
(7, 'George Bush', 'z1111111@ad.unsw.edu.au', 'z1111111', 'password7'),
(8, 'Helen Smith', 'z2222222@ad.unsw.edu.au', 'z2222222', 'password8'),
(9, 'Irene Roe', 'z3333333@ad.unsw.edu.au', 'z3333333', 'password9'),
(10, 'Master SiteAdmin', 'z0000000@ad.unsw.edu.au', 'z0000000', '123456'),
(11, 'Ben Ten', 'z0123009@ad.unsw.edu.au', 'z0123009', 'adminpass1'),
(12, 'Lily Collins', 'z1234000@ad.unsw.edu.au', 'z1234000', 'adminpass2'),
(13, 'Tiger Woods', 'z2345001@ad.unsw.edu.au', 'z2345001', 'adminpass3'),
(14, 'Billy Jean', 'z4567003@ad.unsw.edu.au', 'z4567003', 'adminpass4'),
(15, 'Edith Cowan', 'z5678004@ad.unsw.edu.au', 'z5678004', 'adminpass5'),
(16, 'James Evans', 'z6789005@ad.unsw.edu.au', 'z6789005', 'tutorpass16'),
(17, 'Sunisa Lee', 'z7890006@ad.unsw.edu.au', 'z7890006', 'adminpass7'),
(18, 'Adam Sanders', 'z8901007@ad.unsw.edu.au', 'z8901007', 'adminpass8'),
(19, 'Jennie Kim', 'z9012008@ad.unsw.edu.au', 'z9012008', 'adminpass9');


-- Assign these lecturers to courses (many-to-many relation)
INSERT INTO CourseAdminCourses (CourseAdminID, CourseID)
VALUES
(1, 1),  -- John Doe assigned to COMP1511
(2, 2),  -- Jane Smith assigned to COMP6080
(3, 3),  -- Richard Roe assigned to COMP3311
(4, 4), -- Dave assigned to COMP2041
(4, 5), -- Dave assigned to COMP2511
(5, 6), -- Emma assigned to COMP3900
(6, 7), -- Frank assigned to COMP9311
(4, 8), -- Dave assigned to COMP6080
(5, 9), -- Emma assigned to COMP3311
(7, 13),  -- George assigned to COMP9417
(8, 14),  -- Helen assigned to COMP2121
(9, 15),  -- Irene assigned to COMP9242
(1, 10), -- John Doe assigned to COMP1511 (repeat course in Term 4)
(2, 11), -- Jane Smith assigned to COMP6710
(3, 12), -- Richard Roe assigned to COMP9315
(4, 16), -- Dave assigned to COMP2521
(5, 17), -- Emma assigned to COMP3141
(6, 18), -- Frank assigned to COMP1531
(7, 19), -- George assigned to COMP3331
(8, 20), -- Helen assigned to COMP9444
(9, 21), -- Irene assigned to COMP4920
(1, 22), -- John Doe assigned to COMP4161
(2, 23), -- Jane Smith assigned to COMP6721
(3, 24), -- Richard Roe assigned to COMP6443
(4, 25), -- Dave assigned to COMP4951
(5, 26), -- Emma assigned to COMP9153
(6, 27), -- Frank assigned to COMP9900
(7, 28), -- George assigned to COMP3131
(8, 29), -- Helen assigned to COMP9021
(9, 30), -- Irene assigned to COMP9291
(1, 31), -- John Doe assigned to COMP9301
(2, 32), -- Jane Smith assigned to COMP2511 (repeat course in Term 8)
(3, 33), -- Richard Roe assigned to COMP9020
(4, 34), -- Dave assigned to COMP6081
(5, 35); -- Emma assigned to COMP9302

-- Insert more Classes
INSERT INTO Classes (ClassID, ClassName, CourseID)
VALUES
(1, 'F15A', 1),
(2, 'W12B', 2),
(3, 'B19P', 3),
(4, 'K11N', 4),
(5, 'J14L', 5),
(6, 'F15Y', 6),
(7, 'M12X', 7),
(8, 'U15T', 8),
(9, 'V18S', 9),
(10, 'H16E', 10),
(11, 'A19C', 11),
(12, 'G16C', 12),
(13, 'D12A', 16),  
(14, 'E14B', 17),  
(15, 'C16C', 18),  
(16, 'L11D', 19),  
(17, 'R17F', 20),  
(18, 'S18G', 21),  
(19, 'Q19H', 22),  
(20, 'T15J', 23),  
(21, 'K16K', 24),  
(22, 'W13L', 25),  
(23, 'P17M', 26),
(24, 'N15N', 27), 
(25, 'O12O', 28), 
(26, 'L14P', 29), 
(27, 'R18Q', 30), 
(28, 'M16R', 31), 
(29, 'Y11S', 32), 
(30, 'V13T', 33), 
(31, 'U18U', 34), 
(32, 'F14V', 35); 

-- Insert more Tutors
INSERT INTO Tutors (TutorID, TutorName, TutorEmail, TutorZID, TutorPassword)
VALUES
(1, 'Dave Peters', 'z4567890@ad.unsw.edu.au', 'z4567890', 'password4'),
(2, 'Emma Ledecky', 'z5678901@ad.unsw.edu.au', 'z5678901', 'password5'),
(3, 'Frank Green', 'z6789012@ad.unsw.edu.au', 'z6789012', 'password6'),
(4, 'Dennis Ten', 'z7890124@ad.unsw.edu.au', 'z7890124', 'tutorpass4'),
(5, 'Nick Olivers', 'z8901235@ad.unsw.edu.au', 'z8901235', 'tutorpass5'),
(6, 'Olivia Teal', 'z9012346@ad.unsw.edu.au', 'z9012346', 'studentpass15'),
(7, 'Tutor G', 'z5432100@ad.unsw.edu.au', 'z5432100', 'tutorpass7'),
(8, 'Tutor H', 'z6543211@ad.unsw.edu.au', 'z6543211', 'tutorpass8'),
(9, 'Tutor I', 'z7654322@ad.unsw.edu.au', 'z7654322', 'tutorpass9'),
(10, 'Tutor J', 'z8765433@ad.unsw.edu.au', 'z8765433', 'tutorpass10'),
(11, 'Lily Collins', 'z1234000@ad.unsw.edu.au', 'z1234000', 'adminpass2'),
(12, 'Tiger Woods', 'z2345001@ad.unsw.edu.au', 'z2345001', 'adminpass3'),
(13, 'Tutor M', 'z3456002@ad.unsw.edu.au', 'z3456002', 'tutorpass13'),
(14, 'Billy Jean', 'z4567003@ad.unsw.edu.au', 'z4567003', 'adminpass4'),
(15, 'Edith Cowan', 'z5678004@ad.unsw.edu.au', 'z5678004', 'adminpass5'),
(16, 'James Evans', 'z6789005@ad.unsw.edu.au', 'z6789005', 'tutorpass16'),
(17, 'Sunisa Lee', 'z7890006@ad.unsw.edu.au', 'z7890006', 'adminpass7'),
(18, 'Adam Sanders', 'z8901007@ad.unsw.edu.au', 'z8901007', 'adminpass8'),
(19, 'Jennie Kim', 'z9012008@ad.unsw.edu.au', 'z9012008', 'adminpass9'),
(20, 'Ben Ten', 'z0123009@ad.unsw.edu.au', 'z0123009', 'adminpass1'),
(21, 'Master SiteAdmin', 'z0000000@ad.unsw.edu.au', 'z0000000', '123456');

-- Assign tutors to multiple classes (many-to-many relation)
INSERT INTO TutorClasses (TutorID, ClassID)
VALUES
(1, 1),  -- Tutor A assigned to COMP1511-T1
(2, 2),  -- Tutor B assigned to COMP6080-T1
(3, 3),  -- Tutor C assigned to COMP3311-T1
(4, 4), -- Tutor D assigned to COMP2041-T1
(5, 5), -- Tutor E assigned to COMP2511-T2
(6, 6), -- Tutor F assigned to COMP3900-T3
(4, 7), -- Tutor D assigned to COMP9311-T1
(5, 8), -- Tutor E assigned to COMP6080-T2
(6, 9), -- Tutor F assigned to COMP3311-T3
(4, 10), -- Tutor D assigned to COMP1511-T1
(5, 11), -- Tutor E assigned to COMP6710-T2
(6, 12), -- Tutor F assigned to COMP9315-T3
(7, 1),  -- Tutor G assigned to COMP1511-T1
(8, 2),  -- Tutor H assigned to COMP6080-T1
(9, 3),  -- Tutor I assigned to COMP3311-T1
(10, 4), -- Tutor J assigned to COMP2041-T1
(7, 5),  -- Tutor G also assigned to COMP2511-T2
(8, 6),  -- Tutor H assigned to COMP3900-T3
(9, 7),  -- Tutor I assigned to COMP9311-T3
(10, 8), -- Tutor J assigned to COMP6080-T2
(11, 13),  -- Tutor K assigned to COMP2521-T3
(12, 14),  -- Tutor L assigned to COMP3141-T3
(13, 15),  -- Tutor M assigned to COMP1531-T3
(14, 16),  -- Tutor N assigned to COMP3331-T3
(15, 17),  -- Tutor O assigned to COMP9444-T3
(16, 18),  -- Tutor P assigned to COMP4920-T3
(17, 19),  -- Tutor Q assigned to COMP4161-T3
(18, 20),  -- Tutor R assigned to COMP6721-T3
(19, 21),  -- Tutor S assigned to COMP6443-T3
(20, 22),  -- Tutor T assigned to COMP4951-T3
(11, 23),  -- Tutor K assigned to COMP9153-T2
(12, 24),  -- Tutor L assigned to COMP9900-T1
(13, 25),  -- Tutor M assigned to COMP3131-T5
(14, 26),  -- Tutor N assigned to COMP9021-T7
(15, 27),  -- Tutor O assigned to COMP9291-T6
(16, 28),  -- Tutor P assigned to COMP9301-T4
(17, 29),  -- Tutor Q assigned to COMP2511-T8
(18, 30),  -- Tutor R assigned to COMP9020-T9
(19, 31),  -- Tutor S assigned to COMP6081-T2
(20, 32);  -- Tutor T assigned to COMP9302-T1

-- Insert more Students
INSERT INTO Students (StudentID, StudentName, StudentEmail, StudentZID, StudentPassword)
VALUES
(1, 'Alice', 'z7890123@ad.unsw.edu.au', 'z7890123', 'studentpass1'),
(2, 'Bob', 'z8901234@ad.unsw.edu.au', 'z8901234', 'studentpass2'),
(3, 'Charlie', 'z9012345@ad.unsw.edu.au', 'z9012345', 'studentpass3'),
(4, 'David', 'z1234570@ad.unsw.edu.au', 'z1234570', 'studentpass4'),
(5, 'Eve', 'z2345681@ad.unsw.edu.au', 'z2345681', 'studentpass5'),
(6, 'Franklin', 'z3456792@ad.unsw.edu.au', 'z3456792', 'studentpass6'),
(7, 'John Doe', 'z1234567@ad.unsw.edu.au', 'z1234567', 'password1'),
(8, 'Jane Smith', 'z2345678@ad.unsw.edu.au', 'z2345678', 'password2'),
(9, 'Richard Roe','z3456789@ad.unsw.edu.au', 'z3456789', 'password3'),
(10, 'Dave Peters', 'z4567890@ad.unsw.edu.au', 'z4567890', 'password4'),
(11, 'Emma Ledecky', 'z5678901@ad.unsw.edu.au', 'z5678901', 'password5'),
(12, 'Frank Green', 'z6789012@ad.unsw.edu.au', 'z6789012', 'password6'),
(13, 'Dennis Ten', 'z7890124@ad.unsw.edu.au', 'z7890124', 'tutorpass4'),
(14, 'Nick Olivers', 'z8901235@ad.unsw.edu.au', 'z8901235', 'tutorpass5'),
(15, 'Olivia Teal', 'z9012346@ad.unsw.edu.au', 'z9012346', 'studentpass15'),
(16, 'Paul McCartney', 'z0123456@ad.unsw.edu.au', 'z0123456', 'studentpass16'),
(17, 'Quincy Addams', 'z1234568@ad.unsw.edu.au', 'z1234568', 'studentpass17'),
(18, 'Rachel Green', 'z2345679@ad.unsw.edu.au', 'z2345679', 'studentpass18'),
(19, 'Sam Kerr', 'z3456780@ad.unsw.edu.au', 'z3456780', 'studentpass19'),
(20, 'Diana Armin', 'z4567891@ad.unsw.edu.au', 'z4567891', 'adminpass4'),
(21, 'Edward Jones', 'z5678902@ad.unsw.edu.au', 'z5678902', 'adminpass5'),
(22, 'Fiona French', 'z6789013@ad.unsw.edu.au', 'z6789013', 'adminpass6'),
(23, 'Wendy', 'z7890125@ad.unsw.edu.au', 'z7890125', 'studentpass23'), -- Changed to avoid duplicate
(24, 'Xander', 'z8901236@ad.unsw.edu.au', 'z8901236', 'studentpass24'), -- Changed to avoid duplicate
(25, 'Yasmin', 'z9012347@ad.unsw.edu.au', 'z9012347', 'studentpass25'), -- Changed to avoid duplicate
(26, 'Zach', 'z0123457@ad.unsw.edu.au', 'z0123457', 'studentpass26'),
(27, 'Ben', 'z1234569@ad.unsw.edu.au', 'z1234569', 'studentpass27'),
(28, 'Clara', 'z2345670@ad.unsw.edu.au', 'z2345670', 'studentpass28'),
(29, 'Derek', 'z3456781@ad.unsw.edu.au', 'z3456781', 'studentpass29'),
(30, 'Elaine', 'z4567892@ad.unsw.edu.au', 'z4567892', 'studentpass30'),
(31, 'Felix', 'z5678903@ad.unsw.edu.au', 'z5678903', 'studentpass31'),
(32, 'Gabriel', 'z6789014@ad.unsw.edu.au', 'z6789014', 'studentpass32'),
(33, 'Harper', 'z7890126@ad.unsw.edu.au', 'z7890126', 'studentpass33'), -- Changed to avoid duplicate
(34, 'Ian', 'z8901237@ad.unsw.edu.au', 'z8901237', 'studentpass34'), -- Changed to avoid duplicate
(35, 'Julia', 'z9012348@ad.unsw.edu.au', 'z9012348', 'studentpass35'), -- Changed to avoid duplicate
(36, 'Kyle', 'z0123458@ad.unsw.edu.au', 'z0123458', 'studentpass36'),
(37, 'Lara', 'z1234571@ad.unsw.edu.au', 'z1234571', 'studentpass37'), -- Changed to avoid duplicate
(38, 'Mason', 'z2345671@ad.unsw.edu.au', 'z2345671', 'studentpass38'),
(39, 'Nina', 'z3456782@ad.unsw.edu.au', 'z3456782', 'studentpass39'),
(40, 'Oscar', 'z4567893@ad.unsw.edu.au', 'z4567893', 'studentpass40'),
(41, 'Penny', 'z5678904@ad.unsw.edu.au', 'z5678904', 'studentpass41'),
(42, 'Quinn', 'z6789015@ad.unsw.edu.au', 'z6789015', 'studentpass42'),
(43, 'Ron', 'z7890127@ad.unsw.edu.au', 'z7890127', 'studentpass43'), -- Changed to avoid duplicate
(44, 'Sarah', 'z8901238@ad.unsw.edu.au', 'z8901238', 'studentpass44'), -- Changed to avoid duplicate
(45, 'Tom', 'z9012349@ad.unsw.edu.au', 'z9012349', 'studentpass45'), -- Changed to avoid duplicate
(46, 'Master SiteAdmin', 'z0000000@ad.unsw.edu.au', 'z0000000', '123456');


-- Enroll these students in multiple classes
INSERT INTO StudentClasses (StudentID, ClassID)
VALUES
(1, 1),  (2, 1),  (3, 1),  -- Class 1
(4, 2),  (5, 2),  (6, 2),  -- Class 2
(7, 3),  (8, 3),  (9, 3),  -- Class 3
(10, 4), (11, 4), (12, 4), -- Class 4
(13, 5), (14, 5), (15, 5), -- Class 5
(16, 6), (17, 6), (18, 6), -- Class 6
(19, 7), (20, 7), (21, 7), -- Class 7
(22, 8), (23, 8), (24, 8), -- Class 8
(25, 9), (26, 9), (27, 9), -- Class 9
(28, 10), (29, 10), (30, 10), -- Class 10
(31, 11), (32, 11), (33, 11), -- Class 11
(34, 12), (35, 12), (36, 12), -- Class 12
(37, 13), (38, 13), (39, 13), -- Class 13
(40, 14), (41, 14), (42, 14), -- Class 14
(43, 15), (44, 15), (45, 15), -- Class 15
(1, 16), (2, 16), (3, 16),    -- Class 16
(4, 17), (5, 17), (6, 17),    -- Class 17
(7, 18), (8, 18), (9, 18),    -- Class 18
(10, 19), (11, 19), (12, 19), -- Class 19
(13, 20), (14, 20), (15, 20), -- Class 20
(16, 21), (17, 21), (18, 21), -- Class 21
(19, 22), (20, 22), (21, 22), -- Class 22
(22, 23), (23, 23), (24, 23), -- Class 23
(25, 24), (26, 24), (27, 24), -- Class 24
(28, 25), (29, 25), (30, 25), -- Class 25
(31, 26), (32, 26), (33, 26), -- Class 26
(34, 27), (35, 27), (36, 27), -- Class 27
(37, 28), (38, 28), (39, 28), -- Class 28
(40, 29), (41, 29), (42, 29), -- Class 29
(43, 30), (44, 30), (45, 30), -- Class 30
(1, 31), (2, 31), (3, 31),    -- Class 31
(4, 32), (5, 32), (6, 32);    -- Class 32

-- More dummy data for SiteAdmin
INSERT INTO SiteAdmin (SiteAdminID, SiteAdminName, SiteAdminEmail, SiteAdminZID, SiteAdminPassword)
VALUES
(1, 'John Doe', 'z1234567@ad.unsw.edu.au', 'z1234567', 'password1'),
(2, 'Jane Smith', 'z2345678@ad.unsw.edu.au', 'z2345678', 'password2'),
(3, 'Richard Roe','z3456789@ad.unsw.edu.au', 'z3456789', 'password3'),
(4, 'Diana Armin', 'z4567891@ad.unsw.edu.au', 'z4567891', 'adminpass4'),
(5, 'Edward Jones', 'z5678902@ad.unsw.edu.au', 'z5678902', 'adminpass5'),
(6, 'Fiona French', 'z6789013@ad.unsw.edu.au', 'z6789013', 'adminpass6'),
(7, 'Master SiteAdmin', 'z0000000@ad.unsw.edu.au', 'z0000000', '123456');
