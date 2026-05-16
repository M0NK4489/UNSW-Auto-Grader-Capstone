from database.db_connection import get_conn
from core.student import stu_get_id

# Returns a student grade for an assignment
def student_grade_assignment(zid, assignmentID):
    try: 
        studentID = stu_get_id(zid)

        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
        SELECT Status, Grade
        FROM Submissions
        WHERE StudentID = %s AND AssignmentID = %s
        """, (studentID, assignmentID,))

        data = cur.fetchone()
        # Check if data is None (no matching row found)
        if data is None:
            return "No record found for the specified student and assignment."
        if data[0] != 'feedback':
            return "No grade available yet"

        grade = data[1]

        if data[1] == None:
            grade = 0

        return grade
    finally:
        conn.close()

# Returns a students feedback for an assignment
def student_feedback_assignment(zid, assignmentID):
    try: 
        studentID = stu_get_id(zid)

        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
        SELECT Status, Feedback
        FROM Submissions
        WHERE StudentID = %s AND AssignmentID = %s
        """, (studentID, assignmentID,))

        data = cur.fetchone()
        # Check if data is None (no matching row found)
        print(f"data of feedback {data}")
        if data is None:
            return "No record found for the specified student and assignment."
        
        if data[0] != 'feedback':
            return "No feedback available yet"

        return data[1]
    finally:
        conn.close()

# Returns all grades of a student in a course
def student_grades_course(studentID, courseID):
    try: 
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
        SELECT Assignments.AssignmentName, Assignments.Weighting, Submissions.Grade
        FROM Assignments
        JOIN Submissions on Assignments.AssignmentID = Submissions.AssignmentID
        WHERE Submissions.StudentID = %s AND Assignments.CourseID = %s
        """, (studentID, courseID,))

        grades = cur.fetchall()
        return grades
    finally:
        conn.close()

# Returns the total current grade for a student in a course
def student_total_course(studentID, courseID):
    try: 
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
        SELECT Assignments.Weighting, Submissions.Grade
        FROM Assignments
        JOIN Submissions on Assignments.AssignmentID = Submissions.AssignmentID
        WHERE Submissions.StudentID = %s AND Assignments.CourseID = %s
        """, (studentID, courseID,))

        grades = cur.fetchall()

        total_mark = 0
        total_weight = 0

        for grade in grades:
            weight = (float(grade[0]) * 0.01)
            total_weight = total_weight + grade[0]
            score = float(grade[1]) * weight
            total_mark = total_mark + score

        return round((total_mark / total_weight) * 100, 2)
    finally:
        conn.close()

# Returns average grade for an assignment
def average_grade(assignmentID):
    try: 
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
        SELECT Grade
        FROM Submissions
        WHERE AssignmentID = %s
        """, (assignmentID,))

        grades = cur.fetchall()

        total = 0
        count = 0

        for grade in grades:
            total = total + grade[0]
            count += 1

        return round((total / count), 2)
    finally:
        conn.close()