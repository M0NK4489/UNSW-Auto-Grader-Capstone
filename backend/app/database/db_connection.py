import psycopg2
import asyncpg

def get_conn():
    try:
        conn = psycopg2.connect(
            host="db",
            database="test",
            user="test",
            password="test"
        )
        # print("Successful connection to PostgreSQL Database")
        return conn
    except Exception as e:
        print(f"Error connecting to database: {e}")
        return None
    
async def get_async_conn():
    try:
        conn = await asyncpg.connect(
            host="db",
            database="test",
            user="test",
            password="test"
        )
        return conn
    except Exception as e:
        print(f"Error connecting to database: {e}")
        return None



# # Establish connection once at the beginning
# def connect_to_db():
#     global conn
#     try:
#         conn = psycopg2.connect(
#             host="localhost",
#             database="test",  # Or whatever database you're trying to connect to
#             user="test",
#             password="test"  # Ensure this matches the password set in Docker
#         )    
#         print("Successful connection to PostgreSQL Database")

#     except Exception as e:
#             print(f"Error: {e}")  

# def get_conn():
#      global conn
#      if conn:
#           return conn
#      else:
#           return None

# # Create the cursor once and reuse it
# cur = conn.cursor()

# # 1. Insert a new student
# def insert_student():
#     cur.execute("SELECT * FROM Students")
#     student_id = len(cur.fetchall()) + 1
#     student_name = input("Enter student name: ")
#     student_zid = input("Enter student ZID (e.g., z1234567): ")
#     student_password = input("Enter student password: ")

#     cur.execute("""
#         INSERT INTO Students (StudentID, StudentName, StudentZID, StudentPassword)
#         VALUES (%s, %s, %s, %s)
#     """, (student_id, student_name, student_zid, student_password))
#     conn.commit()
#     print(f"Student {student_name} inserted successfully.")

# # 2. Fetch all students
# def fetch_all_students():
#     cur.execute("SELECT * FROM Students")
#     students = cur.fetchall()

#     for student in students:
#         print(student)

# # 3. Get all students and their classes
# def fetch_students_and_classes():
#     cur.execute("""
#         SELECT s.StudentName, s.StudentZID, c.ClassName
#         FROM Students s
#         JOIN StudentClasses sc ON s.StudentID = sc.StudentID
#         JOIN Classes c ON sc.ClassID = c.ClassID
#     """)

#     students_and_classes = cur.fetchall()

#     for record in students_and_classes:
#         print(record)

# # 4. Get tutors for each class and course
# def fetch_tutors_and_classes():
#     cur.execute("""
#         SELECT t.TutorName, t.TutorZID, cl.ClassName, co.CourseName
#         FROM Tutors t
#         JOIN TutorClasses tc ON t.TutorID = tc.TutorID
#         JOIN Classes cl ON tc.ClassID = cl.ClassID
#         JOIN Courses co ON cl.CourseID = co.CourseID
#     """)

#     tutors_and_classes = cur.fetchall()

#     for record in tutors_and_classes:
#         print(record)

# # 5. Count of students in each class
# def count_students_in_classes():
#     cur.execute("""
#         SELECT cl.ClassName, COUNT(sc.StudentID) as StudentCount
#         FROM Classes cl
#         JOIN StudentClasses sc ON cl.ClassID = sc.ClassID
#         GROUP BY cl.ClassName
#     """)

#     class_counts = cur.fetchall()

#     for record in class_counts:
#         print(record)

# # 6. Find students in classes taught by Tutor X
# def fetch_students_of_tutor():
#     tutor_name = input("Enter tutor name: ")
#     cur.execute("""
#         SELECT s.StudentName, s.StudentZID
#         FROM Students s
#         WHERE s.StudentID IN (
#             SELECT sc.StudentID
#             FROM StudentClasses sc
#             JOIN TutorClasses tc ON sc.ClassID = tc.ClassID
#             JOIN Tutors t ON tc.TutorID = t.TutorID
#             WHERE t.TutorName = %s
#         )
#     """, (tutor_name,))

#     students_of_tutor = cur.fetchall()

#     for student in students_of_tutor:
#         print(student)

# # 7. Insert data into multiple tables using a transaction
# def insert_class_and_student():
#     cur.execute("SELECT * FROM Classes")
#     class_id = len(cur.fetchall()) + 1
#     class_name = input("Enter class name: ")
#     cur.execute("SELECT * FROM Courses")
#     course_id = int(input("Enter course ID: "))
#     student_id = int(input("Enter student ID to add to class: "))

#     try:
#         # Start a transaction
#         cur.execute("BEGIN")

#         # Insert new class
#         cur.execute("""
#             INSERT INTO Classes (ClassID, ClassName, CourseID)
#             VALUES (%s, %s, %s)
#         """, (class_id, class_name, course_id))

#         # Insert new student into the new class
#         cur.execute("""
#             INSERT INTO StudentClasses (StudentID, ClassID)
#             VALUES (%s, %s)
#         """, (student_id, class_id))

#         # Commit the transaction
#         conn.commit()
#         print(f"Class {class_name} and student {student_id} inserted successfully.")

#     except Exception as e:
#         print(f"Error: {e}")
#         conn.rollback()  # Rollback if there is any error

# # 8. Delete a student
# def delete_student():
#     student_id = int(input("Enter student ID to delete: "))
#     cur.execute("""
#         DELETE FROM Students
#         WHERE StudentID = %s
#     """, (student_id,))

#     conn.commit()
#     print(f"Student {student_id} deleted successfully.")

# # 9. Update a student’s password
# def update_student_password():
#     student_id = int(input("Enter student ID: "))
#     new_password = input("Enter new password: ")

#     cur.execute("""
#         UPDATE Students
#         SET StudentPassword = %s
#         WHERE StudentID = %s
#     """, (new_password, student_id))

#     conn.commit()
#     print(f"Password for student {student_id} updated successfully.")

# # 10. Retrieve and save AutoMarker file
# def fetch_and_save_automarker():
#     automarker_id = int(input("Enter AutoMarker ID: "))
#     output_file = input("Enter output file name: ")

#     cur.execute("SELECT AutoMarkerFile FROM AutoMarkers WHERE AutoMarkerID = %s", (automarker_id,))
#     file_data = cur.fetchone()[0]

#     with open(output_file, 'wb') as file:
#         file.write(file_data)

#     print(f"AutoMarker file saved as {output_file}.")

# # 11. Find students who have received an ‘A’ grade
# def fetch_students_with_A():
#     cur.execute("""
#         SELECT s.StudentName, s.StudentZID
#         FROM Students s
#         WHERE s.StudentID IN (
#             SELECT g.StudentID
#             FROM Grades g
#             WHERE g.Grade = 'A'
#         )
#     """)

#     students_with_A = cur.fetchall()

#     for student in students_with_A:
#         print(student)

# # 12. Get average grade per assignment
# def fetch_average_grade_per_assignment():
#     cur.execute("""
#         SELECT a.AssignmentName, AVG(g.Grade) as AverageGrade
#         FROM Assignments a
#         LEFT JOIN Grades g ON a.AssignmentID = g.AssignmentID
#         GROUP BY a.AssignmentName
#     """)

#     assignment_averages = cur.fetchall()

#     for assignment in assignment_averages:
#         print(f"Assignment: {assignment[0]}, Average Grade: {assignment[1]:.2f}")

# # 13. Fetch all courses for a selected term
# def fetch_courses_for_term():
#     term_input = input("Enter TermID or TermName: ")

#     # Check if the input is numeric (for TermID) or a string (for TermName)
#     if term_input.isdigit():
#         cur.execute("""
#             SELECT CourseID, CourseName, CourseNumber
#             FROM Courses
#             WHERE TermID = %s
#         """, (term_input,))
#     else:
#         cur.execute("""
#             SELECT c.CourseID, c.CourseName, c.CourseNumber
#             FROM Courses c
#             JOIN Terms t ON c.TermID = t.TermID
#             WHERE t.TermName = %s
#         """, (term_input,))

#     courses = cur.fetchall()

#     if courses:
#         print(f"Courses for Term {term_input}:")
#         for course in courses:
#             print(f"Course ID: {course[0]}, Course Name: {course[1]}, Course Number: {course[2]}")
#     else:
#         print(f"No courses found for Term {term_input}.")


# Close the connection at the end
def close_connection():
    # cur.close()
    global conn
    if conn != None:
        conn.close()
        print("Database connection closed")
    else:
        print("No active database connection to close.")
         

# # CLI function map
# functions = {
#     1: insert_student,
#     2: fetch_all_students,
#     3: fetch_students_and_classes,
#     4: fetch_tutors_and_classes,
#     5: count_students_in_classes,
#     6: fetch_students_of_tutor,
#     7: insert_class_and_student,
#     8: delete_student,
#     9: update_student_password,
#     10: fetch_and_save_automarker,
#     11: fetch_students_with_A,
#     12: fetch_average_grade_per_assignment,
#     13: fetch_courses_for_term
# }

# # Command Line Interface (CLI)
# def cli():
#     while True:
#         print("\n--- Available Functions ---")
#         for number, function in functions.items():
#             print(f"{number}. {function.__name__.replace('_', ' ').capitalize()}")
#         print("0. Exit")

#         choice = input("\nEnter the number of the function you want to run: ")

#         if choice.isdigit():
#             choice = int(choice)
#             if choice == 0:
#                 print("Exiting...")
#                 break
#             elif choice in functions:
#                 functions[choice]()
#             else:
#                 print("Invalid choice. Please try again.")
#         else:
#             print("Please enter a valid number.")

#     close_connection()

# # Run the CLI
# if __name__ == "__main__":
#     cli()
