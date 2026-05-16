from database.db_connection import get_conn
import logging
import psycopg2 
import os
import shutil
from fastapi import HTTPException
from datetime import date
from psycopg2.extras import RealDictCursor
from core.assignments import get_course_assignments
from core.submissions import initialise_submissions_for_student
# Site Admin fuctions
# returns list of all courses for a teaching period
def get_courses_term(term_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT CourseID
            FROM Courses
            WHERE TermID = %s
        """, (term_id,))
        courses = cur.fetchall()
        return courses
    finally:
        conn.close()

# returns details of a course from its course ID
# Function to get detailed course information
def get_course_info(course_id):
    try: 
        conn = get_conn()
        cur = conn.cursor()

        # Fetch course details (course number, course name, term info)
        cur.execute("""
                SELECT c.CourseNumber, c.CourseName, t.TermName, t.TermYear
                FROM Courses c
                JOIN Terms t ON c.TermID = t.TermID
                WHERE c.CourseID = %s
        """, (course_id,))
        course_info = cur.fetchone()

        if not course_info:
            raise HTTPException(status_code=404, detail="Course not found")

        # Fetch lecturers (course admins)
        cur.execute("""
                SELECT ca.CourseAdminName, ca.CourseAdminZID
                FROM CourseAdmin ca
                JOIN CourseAdminCourses cac ON ca.CourseAdminID = cac.CourseAdminID
                WHERE cac.CourseID = %s
        """, (course_id,))
        lecturers = cur.fetchall()

        # Fetch tutors
        cur.execute("""
                SELECT t.TutorName, t.TutorZID
                FROM Tutors t
                JOIN TutorClasses tc ON t.TutorID = tc.TutorID
                JOIN Classes cl ON tc.ClassID = cl.ClassID
                WHERE cl.CourseID = %s
        """, (course_id,))
        tutors = cur.fetchall()

        # Fetch students
        cur.execute("""
                SELECT s.StudentName, s.StudentZID
                FROM Students s
                JOIN StudentClasses sc ON s.StudentID = sc.StudentID
                JOIN Classes cl ON sc.ClassID = cl.ClassID
                WHERE cl.CourseID = %s
        """, (course_id,))
        students = cur.fetchall()

        # Return all course data
        return {
                "CourseNumber": course_info[0],
                "CourseName": course_info[1],
                "TermName": course_info[2],
                "TermYear": course_info[3],
                "Lecturers": [{"name": l[0], "zid": l[1]} for l in lecturers],
                "Tutors": [{"name": t[0], "zid": t[1]} for t in tutors],
                "Students": [{"name": s[0], "zid": s[1]} for s in students]
        }
    finally:
        conn.close()

# creates a new course given a name, course code, teaching period (term_id)
# returns course_id
def add_course(name, course_code, term_id):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Check if a course with the same name exists in the same term
        cur.execute("SELECT * FROM Courses WHERE CourseName = %s AND TermID = %s", (name, term_id))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Error: Course name already in use for this term.")

        # Check if a course with the same course code exists in the same term
        cur.execute("SELECT * FROM Courses WHERE CourseNumber = %s AND TermID = %s", (course_code, term_id))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Error: Course code already in use for this term.")

        # Generate a new CourseID by selecting the maximum current CourseID
        cur.execute("SELECT MAX(CourseID) FROM Courses")
        max_course_id = cur.fetchone()[0]
        new_course_id = (max_course_id + 1) if max_course_id else 1  # Start from 1 if no courses exist

        # Insert the new course with the generated course_id
        cur.execute("""
            INSERT INTO Courses (CourseID, CourseName, CourseNumber, TermID)
            VALUES (%s, %s, %s, %s)
        """, (new_course_id, name, course_code, term_id))

        conn.commit()
        return new_course_id
    
    except Exception as e:
        conn.rollback()  # Rollback in case of error
        raise HTTPException(status_code=500, detail=f"Failed to create course: {str(e)}")
    
    finally:
        conn.close()


def delete_course_from_db(course_id):
    try: 
        conn = get_conn()
        cur = conn.cursor()

        cur.execute("""
            SELECT DISTINCT SUBSTRING(SubmissionFilePath, 1, LENGTH(SubmissionFilePath) - POSITION('/' IN REVERSE(SubmissionFilePath))) AS parent_directory
            FROM Submissions
            WHERE AssignmentID IN (
                SELECT AssignmentID FROM Assignments WHERE CourseID = %s
            )
        """, (course_id,))
        submission_directories = [row[0] for row in cur.fetchall()]

        # Get all test case directories
        testcase_directories = []
        for directory in submission_directories:
            if directory:
                testcase_dir_parts = directory.split('/')
                if len(testcase_dir_parts) > 2:
                    testcase_dir_parts[1] = 'assignments'
                    testcase_directories.append(os.path.join(testcase_dir_parts[0], testcase_dir_parts[1], testcase_dir_parts[2]))

        # Step 1: Delete submissions related to the course's assignments
        cur.execute("""
            DELETE FROM StudentTestCaseOutput Where AssignmentID IN (
                SELECT AssignmentID FROM Assignments WHERE CourseID = %s
            )
        """, (course_id,))

        cur.execute("""
            DELETE FROM AssignmentTestCases Where AssignmentID IN (
                SELECT AssignmentID FROM Assignments WHERE CourseID = %s
            )
        """, (course_id,))


        cur.execute("""
            DELETE FROM SubmissionFiles WHERE SubmissionID IN (
                SELECT SubmissionID FROM Submissions WHERE AssignmentID IN (
                    SELECT AssignmentID FROM Assignments WHERE CourseID = %s
                )
            )
        """, (course_id,))


        cur.execute("""
            DELETE FROM Submissions WHERE AssignmentID IN (
                SELECT AssignmentID FROM Assignments WHERE CourseID = %s
            )
        """, (course_id,))
        
        # Step 2: Delete dryruns related to the course's assignments
        cur.execute("""
            DELETE FROM Dryruns WHERE AssignmentID IN (
                SELECT AssignmentID FROM Assignments WHERE CourseID = %s
            )
        """, (course_id,))

        # Step 3: Delete automarker records related to the course's assignments
        cur.execute("""
            DELETE FROM AutoMarkers WHERE AssignmentID IN (
                SELECT AssignmentID FROM Assignments WHERE CourseID = %s
            )
        """, (course_id,))

        # Step 4: Delete the assignments themselves
        cur.execute("DELETE FROM Assignments WHERE CourseID = %s", (course_id,))

        # Step 5: Delete student enrollments in the course's classes
        cur.execute("""
            DELETE FROM StudentClasses WHERE ClassID IN (
                SELECT ClassID FROM Classes WHERE CourseID = %s
            )
        """, (course_id,))

        # Step 6: Delete tutor assignments to the course's classes
        cur.execute("""
            DELETE FROM TutorClasses WHERE ClassID IN (
                SELECT ClassID FROM Classes WHERE CourseID = %s
            )
        """, (course_id,))

        # Step 7: Delete classes related to the course
        cur.execute("DELETE FROM Classes WHERE CourseID = %s", (course_id,))

        # Step 8: Delete course admin links to the course
        cur.execute("DELETE FROM CourseAdminCourses WHERE CourseID = %s", (course_id,))

        # Step 9: Delete the course itself
        cur.execute("DELETE FROM Courses WHERE CourseID = %s", (course_id,))

        # Commit the transaction
        conn.commit()

        print(f"Successfully deleted course {course_id} and its related records.")

        # Step 3: Delete directories
        for directory in set(submission_directories):
            if directory and os.path.exists(directory):
                shutil.rmtree(directory)
                print(f"Successfully deleted submission directory: {directory}")
            else:
                print(f"Submission directory {directory} does not exist or was not found.")

        for directory in set(testcase_directories):
            if directory and os.path.exists(directory):
                shutil.rmtree(directory)
                print(f"Successfully deleted testcase directory: {directory}")
            else:
                print(f"Testcase directory {directory} does not exist or was not found.")


        return {"message": f"Course {course_id} and its related data deleted successfully."}
    
    except Exception as e:
        conn.rollback()  # Rollback the transaction in case of an error
        raise HTTPException(status_code=500, detail=f"Failed to delete course {course_id}: {str(e)}")
    
    finally:
        conn.close()

    

# returns a list of lecturer IDs that are course admins
# returns a list of lecturer IDs (zids) that are course admins
def get_course_admin(course_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        
        # Modify the query to join the correct tables and fetch the 'zid'
        cur.execute("""
            SELECT ca.CourseAdminZid
            FROM CourseAdminCourses cac
            JOIN CourseAdmin ca ON cac.CourseAdminID = ca.CourseAdminID
            WHERE cac.CourseID = %s
        """, (course_id,))
        
        admin = cur.fetchall()
        return admin
    finally:
        conn.close()


# added a course admin to a course
def add_course_admin(course_id, zid):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Fetch the CourseAdminID based on the provided zid
        cur.execute("""
            SELECT CourseAdminID FROM CourseAdmin WHERE CourseAdminZID = %s
        """, (zid,))
        
        result = cur.fetchone()

        if not result:
            raise HTTPException(status_code=404, detail="Course admin with given zid not found")

        course_admin_id = result[0]  # Extract CourseAdminID from the result

        # Insert into the CourseAdminCourses table using CourseAdminID
        cur.execute("""
            INSERT INTO CourseAdminCourses (CourseAdminID, CourseID)
            VALUES (%s, %s)
        """, (course_admin_id, course_id))

        conn.commit()
        return {"message": "Course admin added successfully"}
    finally:
        conn.close()


# Remove course admin from a course
def remove_course_admin_from_course(course_id, zid):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute("""
            DELETE FROM CourseAdminCourses
            WHERE CourseID = %s AND CourseAdminID = (
                SELECT CourseAdminID FROM CourseAdmin WHERE CourseAdminZID = %s
            )
        """, (course_id, zid))

        conn.commit()
        return {"message": "Course admin removed successfully"}
    finally:
        conn.close()


def get_courses_by_course_admin(courseAdminZid):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT c.CourseID, c.CourseName, c.CourseNumber, t.TermName, t.TermStart, t.TermEnd
            FROM CourseAdmin ca
            JOIN CourseAdminCourses cac ON ca.CourseAdminID = cac.CourseAdminID
            JOIN Courses c ON cac.CourseID = c.CourseID
            JOIN Terms t ON c.TermID = t.TermID
            WHERE ca.CourseAdminZID = %s
        """, (courseAdminZid,))

        data = cur.fetchall()
        print(data)
        return data
    finally:
        conn.close()


def get_courses_grouped_by_terms():
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT
                t.TermID, t.TermName, t.TermStart, t.TermEnd, t.TermYear, 
                c.CourseID,  -- Use the actual CourseID, don't coalesce to 0
                c.CourseNumber,
                c.CourseName, 
                COUNT(sc.StudentID) AS enrolled_students
            FROM
                Terms t
            LEFT JOIN 
                Courses c ON t.TermID = c.TermID
            LEFT JOIN
                Classes cls ON cls.CourseID = c.CourseID
            LEFT JOIN 
                StudentClasses sc ON cls.ClassID = sc.ClassID
            GROUP BY 
                t.TermID, t.TermName, t.TermStart, t.TermEnd, t.TermYear, 
                c.CourseID, c.CourseNumber, c.CourseName
            ORDER BY 
                t.TermYear DESC, t.TermStart DESC;
            """)
        data = cur.fetchall()

        term_courses = {}

        for row in data:
            term_id, term_name, term_start, term_end, term_year, course_id, course_number, course_name, enrolled_students = row

            term_key = f'{term_year} {term_name}'

            if term_key not in term_courses:
                term_courses[term_key] = {
                    'TermID': term_id,
                    'TermName': term_name,
                    'TermStart': term_start,
                    'TermEnd': term_end,
                    'TermYear': term_year,
                    'Courses': []
                }

            # Only append a course if course_id is not None (i.e., there's a real course)
            if course_id is not None:
                term_courses[term_key]['Courses'].append({
                    'CourseID': course_id,
                    'CourseNumber': course_number,
                    'CourseName': course_name,
                    'EnrolledStudents': enrolled_students
                })

        print(term_courses['2024 24T3']['Courses'][0]['EnrolledStudents'])

        return term_courses
    finally:
        conn.close()

# get classes for course
def get_classes_for_course(course_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        # Fetch all classes associated with the given course_id
        cur.execute("""
            SELECT ClassID, ClassName
            FROM Classes
            WHERE CourseID = %s
        """, (course_id,))
        classes = cur.fetchall()
        # Format the result as a list of dictionaries
        result = [{"ClassID": class_row[0], "ClassName": class_row[1]} for class_row in classes]
        return result
    finally:
        conn.close()


def add_class_to_course(course_id, class_name):
    try:
        conn = get_conn()
        cur = conn.cursor()
        # Generate a new ClassID
        cur.execute("SELECT MAX(ClassID) FROM Classes")
        max_class_id = cur.fetchone()[0]
        new_class_id = max_class_id + 1 if max_class_id else 1  # If no classes, start from 1
        
        # Insert the new class into the Classes table
        cur.execute("""
            INSERT INTO Classes (ClassID, ClassName, CourseID)
            VALUES (%s, %s, %s)
        """, (new_class_id, class_name, course_id))
        
        conn.commit()
        
        return {"message": f"Class '{class_name}' added to course {course_id}"}
    
    except Exception as e:
        conn.rollback()
        print(f"Error adding class '{class_name}' to course {course_id}: {e}")
        raise
    
    finally:
        conn.close()

def remove_class_from_course(class_id):
    conn = get_conn()
    cur = conn.cursor()
    try:
        # Step 1: Delete student enrollments in the class
        cur.execute("""
            DELETE FROM StudentClasses WHERE ClassID = %s
        """, (class_id,))
        
        # Step 2: Delete tutor assignments to the class
        cur.execute("""
            DELETE FROM TutorClasses WHERE ClassID = %s
        """, (class_id,))
        
        # Step 3: delete the class itself
        cur.execute("""
            DELETE FROM Classes WHERE ClassID = %s
        """, (class_id,))
        
        conn.commit()
        
        return {"message": f"Class {class_id} and its related data deleted successfully"}
    
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete class {class_id}: {str(e)}")
    
    finally:
        conn.close()

#########################
#########################

# get all tutors for a class
def get_tutors_for_class(class_id):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        SELECT t.TutorID, t.TutorName, t.TutorZID
        FROM Tutors t
        JOIN TutorClasses tc ON t.TutorID = tc.TutorID
        WHERE tc.ClassID = %s
    """, (class_id,))

    tutors = cur.fetchall()
    return [{"TutorID": tutor[0], "TutorName": tutor[1], "TutorZID": tutor[2]} for tutor in tutors]


# Get all students for a class
def get_students_for_class(class_id):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        SELECT s.StudentID, s.StudentName, s.StudentZID
        FROM Students s
        JOIN StudentClasses sc ON s.StudentID = sc.StudentID
        WHERE sc.ClassID = %s
    """, (class_id,))

    students = cur.fetchall()
    return [{"StudentID": student[0], "StudentName": student[1], "StudentZID": student[2]} for student in students]

# Add tutor to a class
def add_tutor_to_class(class_id, tutor_zid):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        SELECT TutorID FROM Tutors WHERE TutorZID = %s
    """, (tutor_zid,))

    tutor = cur.fetchone()
    if not tutor:
        raise HTTPException(status_code=404, detail="Tutor not found")
    tutor_id = tutor[0]

    # Add the tutor to the class
    cur.execute("""
        INSERT INTO TutorClasses (TutorID, ClassID) VALUES (%s, %s)
    """, (tutor_id, class_id))

    conn.commit()
    return {"message": f"Tutor {tutor_id} added to class {class_id}"}

def course_from_classid(class_id):
    try:
        conn = get_conn()
        cur = conn.cursor(cursor_factory=RealDictCursor)

        cur.execute("""
            SELECT 
                c.courseId as "courseID"     
            FROM Courses c
            JOIN Classes cl ON cl.courseID = c.courseID
            WHERE cl.classID = %s
        """, (class_id,))

        course = cur.fetchone()
        # Return only the courseID as number, or None if not found
        return course["courseID"] if course else None
    
        # Handle exceptions and provide feedback
    except Exception as e:
        print(f"Error adding finding course from classid: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
    finally:
        conn.close()
        
# Add student to a class
def add_student_to_class(class_id, student_zid):
    try:
        conn = get_conn()
        cur = conn.cursor()
        conn.autocommit = False
        # Check if a zid is a student
        cur.execute("""
            SELECT StudentID, StudentZID FROM Students WHERE StudentZID = %s
        """, (student_zid,))
        student = cur.fetchone()
        if not student:
            raise HTTPException(status_code=404, detail="Student not found")
        student_id, fetched_zid = student

        # Check if the student is already enrolled in the class to avoid duplicates
        cur.execute("""
            SELECT 1 FROM StudentClasses WHERE StudentID = %s AND ClassID = %s
        """, (student_id, class_id))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Student is already enrolled in this class")
        
        # Add the student to the class
        cur.execute("""
            INSERT INTO StudentClasses (StudentID, ClassID) VALUES (%s, %s)
        """, (student_id, class_id))
        conn.commit()
        print(f"Added student {student_id} (zID: {fetched_zid}) to class {class_id}.")
        
        
        #  Find the Course given the classId
        courseID = course_from_classid(class_id) 
        if not courseID:
            raise HTTPException(status_code=404, detail="Course not found for the given class ID")

        # get all assignments from the course
        assignments = get_course_assignments(courseID)
        if not assignments:
            print(f"No existing assignments for course {courseID}. Skipping submission initialization.")
            return {"message": "Student added to course. No existing assignments to initialize submissions."}
        
        student_info = {
            'student_id': student_id,
            'zid': fetched_zid
        }
        # Initialize submissions for the student across all assignments
        initialise_submissions_for_student(student_info, assignments, courseID)
        print(f"Initialized submissions for student {student_id} in course {courseID}.")

        return {"message": f"Student {student_id} added to class {class_id}, course {courseID} with submissions initialized."}
    
    except HTTPException as http_exc:
        # Re-raise HTTPExceptions to be handled by FastAPI
        raise http_exc
    except Exception as e:
        # Rollback in case of any other exceptions
        conn.rollback()
        print(f"Error adding student to class: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    finally:
        cur.close()
        conn.close()

# Remove tutor from class
def remove_tutor_from_class(class_id, tutor_zid):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        DELETE FROM TutorClasses
        WHERE ClassID = %s AND TutorID = (
            SELECT TutorID FROM Tutors WHERE TutorZID = %s
        )
    """, (class_id, tutor_zid))
    conn.commit()
    return {"message": f"Tutor with ZID {tutor_zid} removed from class {class_id}"}

# Remove student from class
def remove_student_from_class(class_id, student_zid):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        DELETE FROM StudentClasses
        WHERE ClassID = %s AND StudentID = (
            SELECT StudentID FROM Students WHERE StudentZID = %s
        )
    """, (class_id, student_zid))
    conn.commit()
    return {"message": f"Student with ZID {student_zid} removed from class {class_id}"}

# class info
def get_class_by_id(course_id, class_id):
    conn = get_conn()
    cur = conn.cursor()
    # Query to get the class information based on course_id and class_id
    cur.execute("""
        SELECT c.CourseID, c.CourseNumber, c.CourseName, cl.ClassID, cl.ClassName
        FROM Courses c
        JOIN Classes cl ON c.CourseID = cl.CourseID
        WHERE c.CourseID = %s AND cl.ClassID = %s
    """, (course_id, class_id))

    class_info = cur.fetchone()
    if not class_info:
        return None

    return {
        "CourseID": class_info[0],
        "CourseNumber": class_info[1],
        "CourseName": class_info[2],
        "ClassID": class_info[3],
        "ClassName": class_info[4],
    }

def get_current_term_courses():
    try:
        conn = get_conn()
        cur = conn.cursor()
        today = date.today()

        cur.execute("""
        SELECT crs.CourseID, crs.CourseNumber, crs.CourseName, t.TermName
        FROM Courses crs
        JOIN Terms t on t.TermID = crs.TermID
        WHERE t.TermStart <= %s
        AND TermEnd >= %s
        """, (today, today))

        current_term_courses = cur.fetchall()
        return current_term_courses
    finally:
        conn.close()

def get_upcoming_term_courses():
    try:
        conn = get_conn()
        cur = conn.cursor()
        today = date.today()

        cur.execute("""
        SELECT crs.CourseID, crs.CourseNumber, crs.CourseName, t.TermName
        FROM Courses crs
        JOIN Terms t on t.TermID = crs.TermID
        WHERE t.TermStart > %s
        """, (today,))

        upcoming_term_courses = cur.fetchall()
        return upcoming_term_courses
    finally:
        conn.close()