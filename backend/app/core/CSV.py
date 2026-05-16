from database.db_connection import get_conn
from psycopg2.extras import execute_values

def insert_CSV_class_members(class_members, classId):
    # Establish a database connection
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Get TutorIDs based on TutorZIDs
        tutor_zids = [tutor['TutorZID'] for tutor in class_members.get('tutors', [])]
        cur.execute(
            "SELECT TutorID, TutorZID FROM Tutors WHERE TutorZID IN %s", (tuple(tutor_zids),)
        )
        tutor_id_map = {row[1]: row[0] for row in cur.fetchall()}  # Map TutorZID to TutorID
        
        tutors_data = [(tutor_id_map[tutor['TutorZID']], classId) for tutor in class_members.get('tutors', []) if tutor['TutorZID'] in tutor_id_map]

        # Get StudentIDs based on StudentZIDs
        student_zids = [student['StudentZID'] for student in class_members.get('students', [])]
        cur.execute(
            "SELECT StudentID, StudentZID FROM Students WHERE StudentZID IN %s", (tuple(student_zids),)
        )
        student_id_map = {row[1]: row[0] for row in cur.fetchall()}  # Map StudentZID to StudentID
        
        students_data = [(student_id_map[student['StudentZID']], classId) for student in class_members.get('students', []) if student['StudentZID'] in student_id_map]

        # Insert tutors into TutorClasses

        if tutors_data:
            execute_values(
                cur,
                """
                INSERT INTO TutorClasses (TutorID, ClassID) 
                VALUES %s
                ON CONFLICT DO NOTHING;  -- Avoid duplicate entries
                """,
                tutors_data
            )

        # Insert students into StudentClasses
        if students_data:
            execute_values(
                cur,
                """
                INSERT INTO StudentClasses (StudentID, ClassID) 
                VALUES %s
                ON CONFLICT DO NOTHING;  -- Avoid duplicate entries
                """,
                students_data
            )

        # Commit the changes to the database
        conn.commit()
        return {"status": "success", "message": "CSV data imported successfully."}

    except Exception as e:
        conn.rollback()
        return {"status": "error", "message": str(e)}

    finally:
        # Close the cursor and connection
        cur.close()
        conn.close()

def insert_CSV_classes(classes, courseId, course_admin_zids=None):
    conn = get_conn()
    cur = conn.cursor()


    try:
        # If course_admin_zid is provided, associate it with the course
        if course_admin_zids:
            for course_admin_zid in course_admin_zids:
                cur.execute("SELECT CourseAdminID FROM CourseAdmin WHERE CourseAdminZID = %s", (course_admin_zid,))
                course_admin = cur.fetchone()
                if course_admin:
                    course_admin_id = course_admin[0]
                    # Insert association if it doesn't already exist
                    cur.execute(
                        """
                        INSERT INTO CourseAdminCourses (CourseAdminID, CourseID)
                        VALUES (%s, %s) ON CONFLICT DO NOTHING
                        """,
                        (course_admin_id, courseId)
                    )
            conn.commit()

        # Get the current number of classes to start generating ClassIDs
        cur.execute("SELECT ClassName FROM Classes WHERE CourseID = %s", (courseId,))
        existing_classes = {row[0] for row in cur.fetchall()}  # Set of existing class names

        # Filter out any classes that already exist in the course
        classes_to_add = {name: members for name, members in classes.items() if name not in existing_classes}

        # Get the current number of classes to start generating ClassIDs
        cur.execute("SELECT COALESCE(MAX(ClassID), 0) FROM Classes")
        start_class_id = cur.fetchone()[0] + 1  # Start ID for new classes

        # Insert each class and its members
        class_ids = {}
        for index, (class_name, members) in enumerate(classes_to_add.items()):
            if not class_name:
                continue

            # Manually set ClassID
            class_id = start_class_id + index

            # Insert the class with the manually set ClassID
            cur.execute(
                """
                INSERT INTO Classes (ClassID, ClassName, CourseID)
                VALUES (%s, %s, %s)
                """,
                (class_id, class_name, courseId)
            )
            class_ids[class_name] = class_id

        # Commit all changes to ensure classes are in the database
        conn.commit()

        # Insert members for each class
        for class_name, members in classes_to_add.items():
            class_id = class_ids[class_name]  # Retrieve the class ID for the current class
            if members.get('tutors') or members.get('students'):
                insert_CSV_class_members(members, class_id)  # Add tutors and students to the class if present

        conn.commit()
        return {"status": "success", "message": "Classes and members imported successfully."}

    except Exception as e:
        conn.rollback()
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()


def insert_CSV_courses(data):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Loop through each term in the data
        for term_name, courses in data['coursesData'].items():
            # Check if the term already exists, if not, insert it
            cur.execute("SELECT TermID FROM Terms WHERE TermName = %s", (term_name,))
            term = cur.fetchone()

            if term:
                term_id = term[0]
            else:
                # Insert the term and commit to get the term_id
                cur.execute(
                    "INSERT INTO Terms (TermName, TermStart, TermEnd, TermYear) VALUES (%s, NOW(), NOW(), %s) RETURNING TermID",
                    (term_name, term_name[:4])  # Assuming term year is the first 4 characters of term name
                )
                term_id = cur.fetchone()[0]
                conn.commit()

            # Loop through each course in the term
            for course_code, course_data in courses.items():
                course_name = course_data['CourseName']
                course_admin_zids = course_data.get('CourseAdminZIDs', [])  # Retrieve list of course admins
                print(course_admin_zids)

                # Check if the course already exists in this term
                cur.execute(
                    "SELECT CourseID FROM Courses WHERE CourseNumber = %s AND TermID = %s",
                    (course_code, term_id)
                )
                course = cur.fetchone()

                if course:
                    course_id = course[0]
                else:
                    # Insert the course and commit to get the course_id
                    cur.execute(
                        """
                        INSERT INTO Courses (CourseNumber, CourseName, TermID)
                        VALUES (%s, %s, %s)
                        RETURNING CourseID
                        """,
                        (course_code, course_name, term_id)
                    )
                    course_id = cur.fetchone()[0]
                    conn.commit()

                # Use insert_CSV_classes to add classes and associate course admins for the course
                insert_CSV_classes(course_data['classes'], course_id, course_admin_zids=course_admin_zids)

        return {"status": "success", "message": "Terms, courses, classes, and members imported successfully."}

    except Exception as e:
        conn.rollback()
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()


