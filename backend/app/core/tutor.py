from database.db_connection import get_conn
from datetime import date
def get_tutor_classes(tutorZid):
    try:
        conn = get_conn()
        cur = conn.cursor()
        today = date.today()
        cur.execute("""
            SELECT cls.ClassID, cls.ClassName, crs.CourseNumber, crs.CourseName, trm.TermName, crs.CourseID
            FROM Classes cls
            JOIN Courses crs on crs.CourseID = cls.CourseID
            JOIN Terms trm on trm.TermID = crs.TermID
            JOIN TutorClasses tcls on cls.ClassID = tcls.ClassID
            JOIN Tutors tut on tcls.TutorID = tut.TutorID
            WHERE tut.TutorZID = %s AND trm.TermStart <= %s
        """, (tutorZid, today,))

        data = cur.fetchall()
        print(data)
        return data
    finally:
        conn.close()

def get_class_submissions_for_tutor(class_id, assignment_id, tutorZid):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Add print statements to verify the data being passed
        print(f"Fetching submissions for ClassID: {class_id}, AssignmentID: {assignment_id}, TutorZID: {tutorZid}")

        cur.execute("""
        SELECT DISTINCT
            Sub.SubmissionID, 
            Sub.StudentID, 
            Sub.AssignmentID, 
            Sub.SubmissionDate, 
            Sub.SubmissionFilePath, 
            Sub.Status, 
            Sub.Feedback, 
            Sub.Grade,
            S.StudentName, 
            S.StudentZID, 
            S.StudentEmail,
            A.AssignmentName, 
            A.CourseID, 
            A.IsAutoMarked, 
            A.Weighting, 
            A.AssignmentStart, 
            A.AssignmentEnd
        FROM 
            Submissions Sub
        JOIN 
            Students S ON Sub.StudentID = S.StudentID
        JOIN 
            Assignments A ON Sub.AssignmentID = A.AssignmentID
        JOIN 
            StudentClasses SC ON SC.StudentID = S.StudentID
        JOIN 
            Classes C ON SC.ClassID = C.ClassID
        JOIN 
            TutorClasses TC ON TC.ClassID = C.ClassID
        JOIN 
            Tutors T ON TC.TutorID = T.TutorID
        WHERE 
            C.ClassID = %s AND A.AssignmentID = %s AND T.TutorZID = %s
        """, (class_id, assignment_id, tutorZid))

        submissions = cur.fetchall()

        if not submissions:
            print(f"No submissions found for ClassID {class_id}, AssignmentID {assignment_id}, TutorZID {tutorZid}")
        else:
            print(f"Submissions found: {submissions}")

        # Format the results into a structured list of dictionaries
        formatted_submissions = []
        for row in submissions:
            submission_info = {
                "SubmissionID": row[0],
                "StudentID": row[1],
                "AssignmentID": row[2],
                "SubmissionDate": row[3],
                "SubmissionFilePath": row[4],
                "Status": row[5],
                "Feedback": row[6],
                "Grade": row[7],
                "Student": {
                    "StudentName": row[8],
                    "StudentZID": row[9],
                    "StudentEmail": row[10]
                },
                "Assignment": {
                    "AssignmentName": row[11],
                    "CourseID": row[12],
                    "IsAutoMarked": row[13],
                    "Weighting": row[14],
                    "AssignmentStart": row[15],
                    "AssignmentEnd": row[16]
                }
            }
            formatted_submissions.append(submission_info)

        return formatted_submissions

    except Exception as e:
        print(f"Error fetching submissions: {e}")
        return []

    finally:
        cur.close()
        conn.close()
