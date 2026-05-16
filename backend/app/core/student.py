from datetime import datetime
from database.db_connection import get_conn
import psycopg2
from psycopg2.extras import RealDictCursor
import os
from fastapi import HTTPException
from collections import defaultdict

def stu_get_id(zid):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT StudentID
            FROM Students
            WHERE StudentZID = %s
        """, (zid,))
        student_id = cur.fetchone()[0]
        return student_id
    finally:
        conn.close()

def stu_get_assignment(CourseID, AssignmentID, zid) :
    # or course not in term
    if not zid_in_course(CourseID, zid) or not assignment_in_course(AssignmentID, CourseID):
        return None

    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        SELECT a.AssignmentID, a.AssignmentName, a.AssignmentEnd, c.CourseNumber, c.CourseName, a.MarksAvailable
        FROM Assignments a
        JOIN Courses c ON a.CourseID = c.CourseID
        WHERE AssignmentID = %s
    """, (AssignmentID,))
    assignments = cur.fetchone()
    return assignments

def zid_in_course(CourseID, zid):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT 1
                FROM Students s
                JOIN StudentClasses sc ON s.StudentID = sc.StudentID
                JOIN Classes c ON sc.ClassID = c.ClassID
                JOIN Courses co ON c.CourseID = co.CourseID
                WHERE s.StudentZID = %s AND co.CourseID = %s
            """, (zid, CourseID))
            result = cur.fetchone()
            return result is not None

def assignment_in_course(AssignmentID, CourseID):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT 1
                FROM Assignments a
                WHERE AssignmentID = %s AND CourseID = %s
            """, (AssignmentID, CourseID))
            result = cur.fetchone()
            return result is not None

def stu_get_submission_content(assignment_id, zid):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        SELECT SubmissionID, SubmissionDate, SubmissionFilePath
        FROM Submissions sub
        JOIN Students stu ON sub.StudentID = stu.StudentID
        WHERE AssignmentID = %s AND StudentZID = %s
    """, (assignment_id, zid,))
    submissions = cur.fetchall()

    submission_data = []

    for sub in submissions:
        submission_id = sub[0]
        submission_date = sub[1]
        submission_path = sub[2]
        
        # List all files in the submission file path
        try:
            files = os.listdir(submission_path) if os.path.exists(submission_path) else []
        except Exception as e:
            print(f"Error accessing path {submission_path}: {e}")
            files = []
        
        # Prepare the file data
        file_list = [{"FileName": file, "FilePath": os.path.join(submission_path, file)} for file in files]
        
        submission_data.append({
            "SubmissionID": submission_id,
            "SubmissionDate": submission_date,
            "Files": file_list
        })

    return submission_data

def stu_get_course_assignments(zid, course_id): # assuming courses from different terms all have unique ids
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        SELECT *
        FROM Assignments
        WHERE CourseID = %s AND ;
    """, (course_id, zid,))
    assignments = cur.fetchall()
    return assignments

def stu_course_from_term(zid, term_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT Courses.*
            FROM Courses
            JOIN Classes ON Courses.CourseID = Classes.CourseID
            JOIN StudentClasses ON Classes.ClassID = StudentClasses.ClassID
            JOIN Students ON StudentClasses.StudentID = Students.StudentID
            WHERE Courses.TermID = %s AND Students.StudentZID = %s;
        """, (term_id, zid,))
        courses = cur.fetchall()
        print(f"Courses found for ZID {zid} and Term {term_id}: {courses}")
        return courses
    finally:
        conn.close()

def stu_assignments_from_course(zid, course_id): # assuming courses from different terms all have unique ids
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT *
            FROM Assignments
            WHERE CourseID = %s AND isVisible = TRUE;
        """, (course_id,))
        assignments = cur.fetchall()
        return assignments
    finally:
        conn.close()

def stu_count_submissions(zid, assignment_id):
    try: 
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT count(SubmissionID)
            FROM Submissions sub
            JOIN Students stu ON sub.StudentID = stu.StudentID
            WHERE stu.StudentZID = %s AND sub.AssignmentID = %s
        """, (zid, assignment_id))
        count = cur.fetchone()[0]
        return count
    finally:
        conn.close()

def stu_add_submission(zid, assignment_id, submission_path):
    try: 
        conn = get_conn()
        cur = conn.cursor()
        submission_date = datetime.now()
        cur.execute("SELECT * FROM Submissions")
        submission_id = len(cur.fetchall()) + 1
        student_id = stu_get_id(zid)
        cur.execute("""
            INSERT INTO Submissions (SubmissionID, AssignmentID, StudentID, SubmissionDate, SubmissionFilePath)
            VALUES (%s, %s, %s, %s, %s)
            """, (submission_id, assignment_id, student_id, submission_date, submission_path))
        conn.commit()
        return submission_id
    finally:
        conn.close()

def stu_get_class_members(classID):
    try:
        print(classID)
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
        SELECT *
        FROM Students stu
        JOIN StudentClasses sc ON stu.StudentID = sc.StudentID
        JOIN Classes cls ON cls.ClassID = sc.ClassID
        WHERE cls.ClassID = %s
        """, (classID,))
        students_in_class = cur.fetchall()
        return students_in_class
    finally:
        conn.close()

def stu_get_course_members(courseID):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
    SELECT st.StudentID, st.StudentZID, st.StudentName, st.StudentEmail
    FROM Students st
    JOIN StudentClasses sc ON st.StudentID = sc.StudentID
    JOIN Classes cl ON sc.ClassID = cl.ClassID
    WHERE cl.CourseID = %s
    """, (courseID,))
    course_students = cur.fetchall()
    return course_students

# use realDict, to convert array indices into key value
# prev: (3, 'Database Systems', 'COMP3311', 3, '24T3', datetime.date(2024, 9, 15), 
# coursname = course[1]
# coursecode = course[2]
#
# [RealDictRow(
#     {
#     'courseid': 3,
#     'coursename': 'Database Systems', 
#     'coursenumber': 'COMP3311', 
#     'termid': 3, 
#     'termname': '24T3', 
#     'termstart': datetime.date(2024, 9, 15), 
#     'termend': datetime.date(2024, 12, 15)}), 
#     }
# )]
def stu_get_courses(studentZID):
    conn = get_conn()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    cur.execute("""
    SELECT c.CourseID AS "courseId", 
       c.CourseName AS "courseName", 
       c.CourseNumber AS "courseNumber",
       t.TermID AS "termId", 
       t.TermName AS "termName", 
       t.TermStart AS "termStart", 
       t.TermEnd AS "termEnd"
    FROM Students s
    JOIN StudentClasses sc ON s.StudentID = sc.StudentID
    JOIN Classes cl ON sc.ClassID = cl.ClassID
    JOIN Courses c ON cl.CourseID = c.CourseID
    JOIN Terms t ON c.TermID = t.TermID
    WHERE s.StudentZID = %s;
    """, (studentZID,))

    student_courses = cur.fetchall()
    return student_courses

def get_student_assignments(studentZID: str, termId: int = None):
    try: 
        conn = get_conn()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        query = """
        SELECT c.CourseID AS "courseId", 
            c.CourseName AS "courseName", 
            c.CourseNumber AS "courseNumber",
            a.AssignmentID AS "assignmentId", 
            a.AssignmentName AS "assignmentName", 
            a.AssignmentEnd AS "assignmentEnd",
            t.TermID AS "termId", 
            t.TermName AS "termName"
        FROM Students s
        JOIN StudentClasses sc ON s.StudentID = sc.StudentID
        JOIN Classes cl ON sc.ClassID = cl.ClassID
        JOIN Courses c ON cl.CourseID = c.CourseID
        JOIN Terms t ON c.TermID = t.TermID
        JOIN Assignments a ON c.CourseID = a.CourseID
        WHERE s.StudentZID = %s AND a.isVisible = TRUE
        """
        params = [studentZID]
        if termId:
            query += " AND t.TermID = %s"
            params.append(termId)
        cur.execute(query, params)
        assignments = cur.fetchall()
    finally:
        conn.close()

    # Group assignments by courseId
    assignments_by_course = {}
    for assignment in assignments:
        courseId = assignment['courseId']
        if courseId not in assignments_by_course:
            assignments_by_course[courseId] = {
                'courseName': assignment['courseName'],
                'courseNumber': assignment['courseNumber'],
                'assignments': []
            }
        assignments_by_course[courseId]['assignments'].append({
            'assignmentId': assignment['assignmentId'],
            'assignmentName': assignment['assignmentName'],
            'assignmentEnd': assignment['assignmentEnd']
        })
    return assignments_by_course

def stu_get_submission_path(submission_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT SubmissionFilePath
            FROM Submissions
            WHERE SubmissionID = %s
        """, (submission_id,))
        submission_path = cur.fetchone()[0]
        return submission_path
        
    finally:
        conn.close()

def stu_get_submission_file_path(file_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT FilePath
            FROM SubmissionFiles
            WHERE FileID = %s
        """, (file_id,))
        row = cur.fetchone()
        if row:
            return row[0]
        else:
            return None
    finally:
        conn.close()

# For Dashboard: Retrieve latest submission for each assignment in `Submissions` table
def stu_get_submissions_dashboard(student_zid):
    try:
        conn = get_conn()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        student_id = stu_get_id(student_zid)

        cur.execute("""
            SELECT 
                sub.SubmissionID AS "submissionId",
                sub.StudentID AS "studentId",
                sub.AssignmentID AS "assignmentId",
                sub.SubmissionDate AS "submissionDate",
                sub.Status AS "status",
                sub.Feedback as "feedback",
                sub.Grade as "grade",
                t.TermID as "termId",
                t.TermName as "termName"
            FROM Submissions sub
            JOIN Assignments a ON sub.AssignmentID = a.AssignmentID
            JOIN Courses c ON a.CourseID = c.CourseID
            JOIN Terms t ON c.TermID = t.TermID
            WHERE sub.StudentID = %s
            GROUP BY sub.AssignmentID, sub.SubmissionID, t.TermID, t.TermName
            ORDER BY sub.SubmissionDate DESC;
        """, (student_id,))
        
        submissions = cur.fetchall()
        return submissions
    finally:
        conn.close()

def stu_get_detailed_submission(student_zid, assignment_id):
    try:
        conn = get_conn()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        student_id = stu_get_id(student_zid)

        # Retrieve each submission attempt with its associated details
        cur.execute("""
            SELECT 
                sub.SubmissionID AS "submissionId",
                sf.FileID AS "fileId",
                sf.SubmissionDate AS "submissionDate",
                sf.FileName AS "fileName",
                sf.FilePath AS "filePath",
                sub.CanSubmit AS "canSubmit"
            FROM Submissions sub
            JOIN SubmissionFiles sf ON sub.SubmissionID = sf.SubmissionID
            WHERE sub.StudentID = %s AND sub.AssignmentID = %s
            ORDER BY sf.SubmissionDate DESC;
        """, (student_id, assignment_id))

        rows = cur.fetchall()
        
        submissions = [
            {
                "submissionId": row["submissionId"],
                "fileId": row["fileId"],
                "submissionDate": row["submissionDate"],
                "fileName": row["fileName"],
                "filePath": row["filePath"]
            }
            for row in rows
        ]
        
        return submissions
    finally:
        conn.close()

# Retrieve tutor details from assignment ID, meant for showing
# Marker name for an assignment so student know who to contact about their submission issues
# At the moment, ass markers are assumed to be the ONE tutor who is in charge of the class
# If a class has multiple tutors, this needs to be updated according to who marked the assignment
def stu_get_tutor_details_from_submission(zid, submission_id, assignment_id):
    try:
        conn = get_conn()
        cur = conn.cursor(cursor_factory=RealDictCursor)
        student_id = stu_get_id(zid)
        cur.execute("""
            SELECT DISTINCT
                t.tutorname AS "tutorName",
                t.tutorzid AS "tutorZid",
                t.tutoremail AS "tutorEmail"            
            FROM Tutors t
            JOIN TutorClasses tc ON t.tutorid = tc.tutorid
            JOIN Classes cl ON tc.classid = cl.classid
            JOIN Courses c ON cl.courseid = c.courseid
            JOIN Assignments a ON c.courseid = a.courseid
            JOIN Submissions sub ON sub.assignmentid = a.assignmentid
            WHERE sub.StudentID = %s AND sub.SubmissionID = %s AND a.AssignmentID = %s;
        """, (student_id, submission_id, assignment_id,))

        tutor_details = cur.fetchall()
        return tutor_details
    finally:
        conn.close()


def stu_get_submissin_permissions(student_zid, assignment_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        student_id = stu_get_id(student_zid)
        cur.execute("""
            SELECT CanSubmit
            FROM Submissions
            WHERE StudentID = %s AND AssignmentID = %s;
        """, (student_id, assignment_id,))

        can_submit = cur.fetchone()
        return can_submit[0]
    finally:
        conn.close()

def stu_get_ass_feedback_perm(assignmentID):
    
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT FeedbackVisible
            FROM Assignments
            WHERE AssignmentID = %s;
        """, (assignmentID,))

        isVisible = cur.fetchone()
        return isVisible[0]
    finally:
        conn.close()
