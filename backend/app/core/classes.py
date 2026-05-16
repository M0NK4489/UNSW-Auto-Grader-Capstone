from database.db_connection import get_conn
from datetime import date, datetime


def ca_get_classes(courseAdminZID):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute("""
        SELECT cls.ClassName, crs.CourseName, crs.CourseNumber, trm.TermName, STRING_AGG(tut.TutorName, ', ') AS TutorName, cls.ClassID, crs.CourseID
        FROM Classes cls
        JOIN Courses crs ON crs.CourseID = cls.CourseID
        JOIN Terms trm ON trm.TermID = crs.TermID
        JOIN TutorClasses tc ON tc.ClassID = cls.ClassID
        JOIN Tutors tut ON tut.TutorID = tc.TutorID
        JOIN CourseAdminCourses cac ON cac.CourseID = crs.CourseID
        JOIN CourseAdmin ca ON ca.CourseAdminID = cac.CourseAdminID
        WHERE ca.CourseAdminZID = %s
        GROUP BY cls.ClassName, crs.CourseName, crs.CourseNumber, trm.TermName, cls.ClassID, crs.CourseID
        """, (courseAdminZID,))

        current_term_courses = cur.fetchall()

        # Format the results into a dictionary
        formatted_courses = []
        for row in current_term_courses:
            class_info = {
                "ClassName": row[0],
                "CourseName": row[1],
                "CourseNumber": row[2],
                "TermName": row[3],
                "TutorName": row[4],
                "ClassID": row[5],
                "CourseID": row[6]
            }
            formatted_courses.append(class_info)

        return formatted_courses

    except Exception as e:
        print(f"Error fetching current term classes: {str(e)}")
        return []
    finally:
        cur.close()
        conn.close()

