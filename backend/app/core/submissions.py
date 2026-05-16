import aiofiles
import os
import zipfile
from datetime import datetime
from database.db_connection import get_conn
from core.student import *

#  Saves the uploaded zip file, records the zip file's metadata in the database,
#  and updates the latest file path and submission date in the Submissions table.
# Async function to update submission, save the file, and record metadata in the database
async def update_submission(file, submission_info):
    submission_id = get_or_create_submission_id(submission_info)
    submission_path = os.path.join(
        "automarking", "submissions",
        f"{submission_info['AssignmentName'].replace(' ', '')}-{submission_info['AssignmentID']}",
        f"{submission_info['StudentzID']}",
        f"{file.filename}"
    )

    os.makedirs(os.path.dirname(submission_path), exist_ok=True)

    async with aiofiles.open(submission_path, "wb") as buffer:
        contents = await file.read()
        await buffer.write(contents)

    update_submission_in_database(submission_id, submission_info)
    add_file_to_database(submission_id, file.filename, submission_path, submission_info["SubmissionDateTime"])

    return submission_id


# Adds a file record to the SubmissionFiles table.
def add_file_to_database(SubmissionID, file_name, file_path, submission_date):
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO SubmissionFiles (SubmissionID, FileName, FilePath, SubmissionDate)
        VALUES (%s, %s, %s, %s)
    """, (SubmissionID, file_name, file_path, submission_date))

    conn.commit()
    cur.close()
    conn.close()

# Async File Operations
async def save_submission(file, SubmissionID, submissionFilePath):
    """
    Saves a file to the specified submission path and logs it in the database.
    """
    try:
        full_file_path = os.path.join(submissionFilePath, file.filename)
        async with aiofiles.open(full_file_path, "wb") as f:
            contents = await file.read()
            await f.write(contents)

         # Get current time as the submission date if no specific date is provided
        submission_date = datetime.now()
        
        add_file_to_database(SubmissionID, file.filename, full_file_path, submission_date)
        return True
    except Exception as e:
        print(f"Failed to save the file: {e}")
        return False

# Inserts a new record into the Submissions table.
def add_submission_to_database(sub_info, path, due_date, submission_close_date, initial_status='pending release', can_submit=False):
    conn = get_conn()
    cur = conn.cursor()
    submission_date = sub_info.get("SubmissionDateTime", None)
    status = initial_status
    feedback = None
    grade = None
    print(can_submit)

    try:
        # Check if a submission already exists for this student and assignment
        cur.execute("""
            SELECT SubmissionID FROM Submissions
            WHERE StudentID = %s AND AssignmentID = %s
        """, (sub_info["StudentID"], sub_info["AssignmentID"]))
        existing_submission = cur.fetchone()

        if existing_submission:
            # If a submission exists, update the existing record instead of creating a new one
            submission_id = existing_submission[0]
            cur.execute("""
                UPDATE Submissions
                SET SubmissionDate = %s, DueDate = %s, SubmissionCloseDate = %s,
                    SubmissionFilePath = %s, Status = %s, Feedback = %s, Grade = %s
                WHERE SubmissionID = %s
            """, (submission_date, due_date, submission_close_date, path, status, feedback, grade, submission_id))
            print(f"Updated existing submission with ID {submission_id} for student {sub_info['StudentID']} and assignment {sub_info['AssignmentID']}")
        else:
            # If no submission exists, insert a new one
            cur.execute("""
                INSERT INTO Submissions (StudentID, AssignmentID, SubmissionDate, DueDate, SubmissionCloseDate, ELS, CanSubmit, SubmissionFilePath, Status, Feedback, Grade, TestcasesPassed)
                VALUES (%s, %s, %s, %s, %s, FALSE, %s, %s, %s, %s, %s, NULL)
                RETURNING SubmissionID
            """, (sub_info["StudentID"], sub_info["AssignmentID"], submission_date, due_date, submission_close_date, can_submit, path, status, feedback, grade))
            submission_id = cur.fetchone()[0]
            print(f"Inserted new submission with ID {submission_id} for student {sub_info['StudentID']} and assignment {sub_info['AssignmentID']}")

        # Commit the transaction
        conn.commit()
        return submission_id  # Return the submission ID
    except Exception as e:
        print(f"Error inserting or updating submission: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()




# Initializes submission records for each student.
def initialise_submissions_objects(student_paths, assignmentID, due_date, submission_close_date):
    for student_path in student_paths:
        print(student_path)
        sub_info = {
            'StudentID': student_path['studentId'],
            'AssignmentID': assignmentID,
            'DueDate': due_date,
            'SubmissionCloseDate': submission_close_date,
            "SubmissionFilePath": student_path['studentPath']
        }
        submission_id = get_or_create_submission_id(sub_info)
        if submission_id:
            print(f"Submission created or found for student {sub_info['StudentID']} and assignment {assignmentID}")
        else:
            print(f"Failed to create submission for student {sub_info['StudentID']} and assignment {assignmentID}")



def initialise_submissions_for_student(student, assignments, courseID):
    for assignment in assignments:
        try:
            assignmentName = assignment['AssignmentName']
            assignmentID = assignment['AssignmentID']
            due_date = assignment['AssignmentEnd']
            submission_close_date = assignment['SubmissionCloseDate']
            status = 'pending release'
            can_submit = False
            if assignment['CanSubmit']:
                status = 'no submission'
                can_submit = assignment['CanSubmit']

            # Create submission directory
            submission_info = create_submission_box_for_student(assignmentName, assignmentID, courseID, student)
            
            # Initialize submission record in the database
            add_submission_to_database(
                sub_info={'StudentID': student['student_id'], 'AssignmentID': assignmentID},
                path=submission_info['studentPath'],
                due_date=due_date,
                submission_close_date=submission_close_date,
                initial_status=status,
                can_submit=can_submit
            )
            print(f"Initialized submission for assignment {assignmentID} for student {student['student_id']}")
        
        except Exception as e:
            print(f"Failed to initialize submission for assignment {assignmentID} and student {student['student_id']}: {e}")



def create_submission_box_for_student(assignmentName, assignmentID, courseID, student):
    """
    Creates a submission directory for a single student for a specific assignment.
    
    :param assignmentName: Name of the assignment.
    :param assignmentID: ID of the assignment.
    :param courseID: ID of the course.
    :param student: A tuple or dictionary containing student details.
    :return: Path to the student's submission directory.
    """
    base_path = os.path.join('automarking', 'submissions', f"{assignmentName.replace(' ', '')}-{assignmentID}")

    if isinstance(student, tuple):
        student_zid = student[1]
        student_id = student[0]
    elif isinstance(student, dict):
        student_zid = student['zid']
        student_id = student['student_id']
    else:
        raise TypeError("Student must be a tuple or a dictionary")

    student_path = os.path.join(base_path, student_zid)

    if not os.path.exists(base_path):
        os.makedirs(base_path)
        print(f"Created base path: {base_path}")

    if not os.path.exists(student_path):
        os.makedirs(student_path)
        print(f"Created submission directory for student {student_zid} at {student_path}")
    else:
        print(f"Submission directory already exists for student {student_zid} at {student_path}")

    return {'studentId': student_id, 'studentPath': student_path}


# Updates the submission date for a specific student and assignment.
def edit_submission_date(studentID, assignmentID, new_submission_date):
    conn = get_conn()
    cur = conn.cursor()
    try:
        if isinstance(new_submission_date, str):
            new_submission_date = datetime.strptime(new_submission_date, "%Y-%m-%d %H:%M:%S")
        
        cur.execute("""
            UPDATE Submissions
            SET SubmissionDate = %s, Status = 'submitted'
            WHERE StudentID = %s AND AssignmentID = %s
        """, (new_submission_date, studentID, assignmentID))
        conn.commit()
    except Exception as e:
        print(f"Error updating submission date: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()

# Retrieves the existing SubmissionID for the student and assignment combination or creates a new one.
def get_or_create_submission_id(sub_info):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            SELECT SubmissionID FROM Submissions
            WHERE StudentID = %s AND AssignmentID = %s
        """, (sub_info["StudentID"], sub_info["AssignmentID"]))
        existing_submission = cur.fetchone()

        if existing_submission:
            print(f"Submission already exists for student {sub_info['StudentID']} and assignment {sub_info['AssignmentID']}")
            return existing_submission[0]

        # Insert a new submission with default values for ELS and CanSubmit
        print("Inserting submission row")
        print(sub_info)
        cur.execute("""
            INSERT INTO Submissions (StudentID, AssignmentID, DueDate, SubmissionCloseDate, ELS, CanSubmit, SubmissionFilePath, Status)
            VALUES (%s, %s, %s, %s, FALSE, FALSE,%s, %s)
            RETURNING SubmissionID
        """, (
            sub_info["StudentID"],
            sub_info["AssignmentID"],
            sub_info["DueDate"],
            sub_info["SubmissionCloseDate"],
            sub_info["SubmissionFilePath"],
            'pending release'
        ))
        print("inserted submissions row")

        submission_id = cur.fetchone()[0]
        conn.commit()
        print(f"Inserted new submission with ID {submission_id} for student {sub_info['StudentID']} and assignment {sub_info['AssignmentID']}")
        return submission_id

    except Exception as e:
        print(f"Error inserting or updating submission: {e}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()



# Updates the Submissions table with the latest submission date and file path.
def update_submission_in_database(submission_id, submission_info):
    conn = get_conn()
    cur = conn.cursor()
    submission_date = submission_info["SubmissionDateTime"]
    
    cur.execute("""
        UPDATE Submissions
        SET SubmissionDate = %s, Status = 'submitted'
        WHERE SubmissionID = %s
    """, (submission_date, submission_id))
    conn.commit()
    cur.close()
    conn.close()

# Deletes a specific file from SubmissionFiles and updates the Submissions table
# with the latest remaining submission, if any. Sets SubmissionDate to NULL if no files remain.
def delete_submission_file(file_path):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Retrieve SubmissionID from file path
        cur.execute("""
            SELECT SubmissionID FROM SubmissionFiles
            WHERE FilePath = %s
        """, (file_path,))
        result = cur.fetchone()
        if not result:
            cur.close()
            conn.close()
            return f"No record found for file '{file_path}'."

        submission_id = result[0]
        print(submission_id)

        # Delete the specific file from SubmissionFiles
        cur.execute("""
            DELETE FROM SubmissionFiles
            WHERE SubmissionID = %s AND FilePath = %s
        """, (submission_id, file_path))
        conn.commit()

        # Check for remaining files for the SubmissionID
        cur.execute("""
            SELECT FilePath, SubmissionDate
            FROM SubmissionFiles
            WHERE SubmissionID = %s
            ORDER BY SubmissionDate DESC
            LIMIT 1
        """, (submission_id,))
        latest_file = cur.fetchone()


        if latest_file:
            # Update Submissions table with the latest submission file's info
            latest_file_path, latest_submission_date = latest_file
            cur.execute("""
                UPDATE Submissions
                SET SubmissionDate = %s
                WHERE SubmissionID = %s
            """, (latest_submission_date, submission_id))
            conn.commit()
            message = f"File '{file_path}' successfully deleted. Submissions table updated with the latest file."
            print(message)
        else:
            # No remaining files; set SubmissionDate to NULL and update SubmissionFilePath
            # Use the directory path from the file_path
            submission_folder_path = os.path.dirname(file_path)

            # Normalize the path to use forward slashes (optional)
            submission_folder_path = submission_folder_path.replace('\\', '/')

            # Remove any trailing slashes
            submission_folder_path = submission_folder_path.rstrip('/')

            print('LATEST FILE')
            print(latest_file)

            # Update Submissions table
            cur.execute("""
                UPDATE Submissions
                SET SubmissionDate = NULL, Status = 'no submission'
                WHERE SubmissionID = %s
            """, (submission_id,))
            conn.commit()
            message = f"File '{file_path}' successfully deleted. No remaining files. SubmissionDate set to NULL, SubmissionFilePath updated to submission folder."
            print(message)

    except Exception as e:
        conn.rollback()
        print(f"An error occurred: {e}")
        return f"An error occurred: {e}"

    finally:
        cur.close()
        conn.close()
    return message

def get_all_assignment_submissions(assignmentID):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Execute query to get the necessary columns without tutor information
        cur.execute("""
        SELECT DISTINCT
        Sub.SubmissionID, Sub.StudentID, Sub.AssignmentID, Sub.SubmissionDate, Sub.SubmissionFilePath, Sub.Status, 
        Sub.Feedback, Sub.Grade, 
        A.AssignmentName, A.CourseID, A.IsAutoMarked, A.Weighting, A.AssignmentStart, A.AssignmentEnd,
        S.StudentName, S.StudentZID, S.StudentEmail,
        C.ClassID, C.ClassName, Sub.ELS, A.isVisible, A.CanSubmit, A.FeedbackVisible, A.IsAutoMarked, A.MarksAvailable
        FROM Submissions Sub
        JOIN Assignments A ON A.AssignmentID = Sub.AssignmentID
        JOIN Students S ON S.StudentID = Sub.StudentID
        JOIN StudentClasses SC ON SC.StudentID = S.StudentID
        JOIN Classes C ON C.ClassID = SC.ClassID
        JOIN Courses Co ON Co.CourseID = C.CourseID
        WHERE A.AssignmentID = %s AND Co.CourseID = A.CourseID
        """, (assignmentID,))

        data = cur.fetchall()


        submissions_by_class = {}
        for row in data:
            if len(row) >= 19:  # Adjusting to expect 19 columns
                class_id = row[17] 
                class_name = row[18]
                

                submission = {
                    "SubmissionID": row[0],
                    "StudentID": row[1],
                    "AssignmentID": row[2],
                    "SubmissionDate": row[3],
                    "SubmissionFilePath": row[4],
                    "Status": row[5],
                    "Feedback": row[6],
                    "Grade": row[7],
                    "Assignment": {
                        "AssignmentName": row[8],
                        "CourseID": row[9],
                        "IsAutoMarked": row[10],
                        "Weighting": row[11],
                        "AssignmentStart": row[12],
                        "AssignmentEnd": row[13],
                    },
                    "Student": {
                        "StudentName": row[14],
                        "StudentZID": row[15],
                        "StudentEmail": row[16],
                        "ELS": row[19]
                    },
                }

                if class_id not in submissions_by_class:
                    submissions_by_class[class_id] = {
                        "ClassName": class_name,
                        "Submissions": [],
                    }

                submissions_by_class[class_id]["Submissions"].append(submission)
            else:
                print(f"Row with insufficient columns: {row}")
        
        response = [submissions_by_class, {"AssVisible": row[20], "CanSubmit": row[21], "FeedbackVisible": row[22], "IsAutoMarked": row[23], "MarksAvailable": row[24]} ]

        return response
    except Exception as e:
        print(f"Could not retrieve assignment submissions: {str(e)}")
        conn.rollback()
        return {}
    finally:
        cur.close()
        conn.close()

def get_submission_for_student(assignmentID: int, studentID: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Log the IDs being used in the query for debugging purposes
        print(f"Fetching submission for assignmentID: {assignmentID}, studentID: {studentID}")

        # SQL query to fetch the student's submission for the given assignment, including weighting and penalty
        cur.execute("""
            SELECT 
                A.AssignmentName, Sub.DueDate, A.Weighting, A.MarksAvailable, A.Penalty,  -- Include weighting, marks available, and penalty
                S.StudentName, S.StudentZID, 
                Sub.SubmissionID, Sub.SubmissionDate, Sub.Status, Sub.Grade, Sub.Feedback, Sub.SubmissionFilePath, Co.CourseNumber,
                Sub.ELS, Sub.SubmissionCloseDate, Sub.CanSubmit
            FROM Submissions Sub
            JOIN Assignments A ON A.AssignmentID = Sub.AssignmentID
            JOIN Students S ON S.StudentID = Sub.StudentID
            JOIN Courses Co ON Co.CourseID = A.CourseID
            WHERE Sub.AssignmentID = %s AND Sub.StudentID = %s
        """, (assignmentID, studentID))

        data = cur.fetchone()

        # Check if data is found
        if data:
            print(f"Submission data found: {data}")

            # Calculate days late if there is a submission date and due date
            days_late = 0
            late_penalty = 0
            if data[1] and data[8]:  # DueDate and SubmissionDate
                days_late = max(0, (data[8] - data[1]).days)
                late_penalty = (days_late * data[4] / 100) * data[3] if days_late > 0 else 0

            # Build the submission data response
            submission_data = {
                "AssignmentName": data[0],
                "DueDate": data[1].strftime('%Y-%m-%d %H:%M:%S') if data[1] else None,
                "Weighting": data[2],  # Capture the weighting value here
                "MarksAvailable": data[3],
                "Penalty": data[4],
                "StudentName": data[5],
                "StudentZID": data[6],
                "SubmissionID": data[7],
                "SubmissionDate": data[8].strftime('%Y-%m-%d %H:%M:%S') if data[8] else None,
                "Status": data[9],
                "Grade": data[10],
                "Feedback": data[11],
                "SubmissionFiles": [{"FileName": os.path.basename(data[12])}] if data[12] else [],
                "CourseNumber": data[13],
                "ELS": data[14],
                "SubmissionCloseDate": data[15],
                "CanSubmit": data[16],
                "DaysLate": days_late,
                "LatePenalty": late_penalty
            }
            return submission_data
        else:
            print("No submission found for this student and assignment.")
            return None

    except Exception as e:
        print(f"Error fetching submission: {e}")
        return None

    finally:
        cur.close()
        conn.close()



def get_submission_for_marking(assignmentID: int, studentID: int):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Log the IDs being used in the query for debugging purposes
        print(f"Fetching submission for assignmentID: {assignmentID}, studentID: {studentID}")

        # SQL query to fetch the student's submission for the given assignment, including weighting and penalty
        cur.execute("""
        SELECT Sub.DueDate, A.MarksAvailable, A.Penalty,Sub.SubmissionDate, 
        Sub.Status, Sub.Grade, Sub.Feedback, Sub.SubmissionFilePath, 
        Sub.ELS, Sub.SubmissionCloseDate, Sub.CanSubmit
        FROM Submissions Sub
        JOIN Assignments A ON A.AssignmentID = Sub.AssignmentID
        WHERE Sub.AssignmentID = %s AND Sub.StudentID = %s
        """, (assignmentID, studentID))

        data = cur.fetchone()

        cur.execute("""
         SELECT 
            SubF.FilePath, SubF.FileID, SubF.FileName, SubF.SubmissionID
            FROM SubmissionFiles SubF
            JOIN Submissions Sub ON Sub.SubmissionID = SubF.SubmissionID
            WHERE Sub.AssignmentID = %s AND Sub.StudentID = %s
            ORDER BY SubF.SubmissionDate DESC
            LIMIT 1
        """, (assignmentID, studentID))


        latest_submission = cur.fetchone()

        print(latest_submission)

        # Check if data is found
        if data:

            # Calculate days late if there is a submission date and due date
            days_late = 0
            late_penalty = 0
            if data[1] and data[8]:  # DueDate and SubmissionDate
                days_late = max(0, (data[8] - data[1]).days)
                late_penalty = (days_late * data[4] / 100) * data[3] if days_late > 0 else 0

            # Build the submission data response
            submission_data = {
                "DueDate": data[0].strftime('%Y-%m-%d %H:%M:%S') if data[0] else None,
                "MarksAvailable": data[1],
                "Penalty": data[2],
                "SubmissionDate": data[3].strftime('%Y-%m-%d %H:%M:%S') if data[3] else None,
                "Status": data[4],
                "Marks": data[5],
                "Feedback": data[6],
                "SubmissionFilePath": data[7],
                "ELS": data[8],
                "SubmissionCloseDate": data[9].strftime('%Y-%m-%d %H:%M:%S') if data[9] else None,
                "CanSubmit": data[10],
                "FilePath": latest_submission[0] if latest_submission else None,
                "fileId": latest_submission[1] if latest_submission else None,
                "FileName": latest_submission[2] if latest_submission else None,
                "SubmissionID": latest_submission[3] if latest_submission else None,
                "DaysLate": days_late,
                "LatePenalty": late_penalty
            }
            return submission_data
        else:
            print("No submission found for this student and assignment.")
            return None

    except Exception as e:
        print(f"Error fetching submission: {e}")
        return None

    finally:
        cur.close()
        conn.close()

# def add_submission_to_database(sub_info, path, due_date, submission_close_date):
#     conn = get_conn()
#     cur = conn.cursor()
#     submission_date = sub_info.get("SubmissionDateTime", None)
#     status = 'pending release'
#     feedback = None
#     grade = None

#     try:
#         cur.execute("""
#             SELECT SubmissionID FROM Submissions
#             WHERE StudentID = %s AND AssignmentID = %s
#         """, (sub_info["StudentID"], sub_info["AssignmentID"]))
#         existing_submission = cur.fetchone()

#         if existing_submission:
#             submission_id = existing_submission[0]
#             cur.execute("""
#                 UPDATE Submissions
#                 SET SubmissionDate = %s, DueDate = %s, SubmissionCloseDate = %s,
#                     SubmissionFilePath = %s, Status = %s, Feedback = %s, Grade = %s
#                 WHERE SubmissionID = %s
#             """, (submission_date, due_date, submission_close_date, path, status, feedback, grade, submission_id))
#             print(f"Updated existing submission with ID {submission_id}")
#         else:
#             cur.execute("""
#                 INSERT INTO Submissions (StudentID, AssignmentID, SubmissionDate, DueDate, SubmissionCloseDate, ELS, CanSubmit, SubmissionFilePath, Status, Feedback, Grade, TestcasesPassed)
#                 VALUES (%s, %s, %s, %s, %s, FALSE, FALSE, %s, %s, %s, %s, NULL)
#                 RETURNING SubmissionID
#             """, (sub_info["StudentID"], sub_info["AssignmentID"], submission_date, due_date, submission_close_date, path, status, feedback, grade))
#             submission_id = cur.fetchone()[0]
#             print(f"Inserted new submission with ID {submission_id}")

#         conn.commit()
#         return submission_id
#     except Exception as e:
#         print(f"Error inserting or updating submission: {e}")
#         conn.rollback()
#     finally:
#         cur.close()
#         conn.close()



def update_submission_marks_and_feedback(assignmentID: int, studentID: int, marks: float, feedback: str):
    conn = get_conn()  # Establish a database connection
    cur = conn.cursor()

    try:
        # Update the Grade and Feedback for the student's submission
        cur.execute("""
            UPDATE Submissions
            SET Grade = %s, Feedback = %s
            WHERE AssignmentID = %s AND StudentID = %s
        """, (marks, feedback, assignmentID, studentID))

        # Commit the changes
        conn.commit()
        print(f"Submission for studentID {studentID} and assignmentID {assignmentID} updated with marks {marks} and feedback.")
    except Exception as e:
        print(f"Error updating submission: {e}")
        conn.rollback()  # Rollback if there's any error
        raise e
    finally:
        cur.close()  # Close the cursor
        conn.close()  # Close the connection


def update_submission_status_in_db(assignmentID: int, studentID: int, status: str):
    conn = get_conn()
    cur = conn.cursor()

    try:
        print(f"Updating status to '{status}' for studentID: {studentID}, assignmentID: {assignmentID}")  # Debugging info
        cur.execute("""
            UPDATE Submissions
            SET Status = %s
            WHERE AssignmentID = %s AND StudentID = %s
        """, (status, assignmentID, studentID))

        conn.commit()
        print(f"Submission status updated to {status} for studentID {studentID} and assignmentID {assignmentID}")
    except Exception as e:
        print(f"Error while updating status: {e}")  # Debugging info
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()
        

def change_els_status(assignmentID, studentID, isELS):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            UPDATE Submissions
            SET ELS = %s
            WHERE AssignmentID = %s AND StudentID = %s
        """, (isELS, assignmentID, studentID))

        conn.commit()

    except Exception as e:
        print(f"Error while updating ELS: {e}")  # Debugging info
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()

def change_submission_cansubmit(assignmentID, studentID, canSubmit):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            UPDATE Submissions
            SET CanSubmit = %s
            WHERE AssignmentID = %s AND StudentID = %s
        """, (canSubmit, assignmentID, studentID))

        conn.commit()

    except Exception as e:
        print(f"Error while updating Submission Can Submit: {e}")  # Debugging info
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()


def change_submission_due_date(assignmentID, studentID, due_date):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            UPDATE Submissions
            SET DueDate = %s
            WHERE AssignmentID = %s AND StudentID = %s
        """, (due_date, assignmentID, studentID))

        conn.commit()

    except Exception as e:
        print(f"Error while updating Due Date: {e}")  # Debugging info
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()

def change_submission_close_data(assignmentID, studentID, close_date):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            UPDATE Submissions
            SET SubmissionCloseDate = %s
            WHERE AssignmentID = %s AND StudentID = %s
        """, (close_date, assignmentID, studentID))

        conn.commit()

    except Exception as e:
        print(f"Error while updating Close Date: {e}")  # Debugging info
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()


def update_submission_grade(mark, studentZID, assignmentID):
    conn = get_conn()
    cur = conn.cursor()
    studentID = stu_get_id(studentZID)
    print('UPDATING GRADE IN SUBMISSIONS TABLE\n\n\n\n')

    try:
        cur.execute("""
            UPDATE Submissions
            SET Grade = %s
            WHERE AssignmentID = %s AND StudentID = %s
        """, (mark, assignmentID, studentID))

        conn.commit()

    except Exception as e:
        print(f"Error while updating Grade: {e}")  # Debugging info
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()


def get_course_submissions_export_data(assignmentID):
    conn = get_conn()
    if conn is None:
        print("Failed to connect to the database.")
        return {"status": "error", "message": "Database connection failed"}

    try:
        cur = conn.cursor()

        # Execute the updated SQL query
        cur.execute("""
        SELECT 
            Sub.SubmissionID,
            Sub.AssignmentID,
            A.AssignmentName,
            S.StudentID,
            S.StudentName,
            Sub.SubmissionDate,
            Sub.Status,
            Sub.Grade,
            Sub.Feedback,
            Sub.TestcasesPassed
        FROM 
            Submissions Sub
        LEFT JOIN Assignments A ON Sub.AssignmentID = A.AssignmentID
        LEFT JOIN Students S ON Sub.StudentID = S.StudentID
        WHERE 
            Sub.AssignmentID = %s
        ORDER BY 
            Sub.SubmissionID;
        """, (assignmentID,))

        data = cur.fetchall()

        # Format the response
        submissions_data = []
        for row in data:
            submissions_data.append({
                "SubmissionID": row[0],
                "AssignmentID": row[1],
                "AssignmentName": row[2],
                "StudentID": row[3],
                "StudentName": row[4],
                "SubmissionDate": row[5].strftime('%Y-%m-%d %H:%M:%S') if row[5] else "no submission",
                "Status": row[6] if row[6] else "no submission",
                "Grade": row[7] if row[7] else "",
                "Feedback": row[8] if row[8] else "",
                "TestcasesPassed": row[9] if row[9] is not None else 0,
            })

        return submissions_data

    except Exception as e:
        print(f"Error in get_course_submissions_export_data: {e}")
        return {"status": "error", "message": str(e)}

    finally:
        if 'cur' in locals():
            cur.close()
        if conn:
            conn.close()
def get_submission_files(submission_id: int):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT filepath
            FROM SubmissionFiles
            WHERE submissionid = %s
        """, (submission_id,))
        files = [f[0] for f in cur.fetchall()]  # Extract file paths
        print("File paths from DB:", files)  # Additional debugging information
        return files
    finally:
        cur.close()
        conn.close()


def get_submission_id(assignment_id: int, student_id: int):
    try:
        conn = get_conn()  # Ensure you have a function to handle DB connections
        cur = conn.cursor()
        # Query to select the submission ID
        cur.execute("""
            SELECT submissionid
            FROM Submissions
            WHERE assignmentid = %s AND studentid = %s
            ORDER BY submissiondate DESC
            LIMIT 1
        """, (assignment_id, student_id))
        result = cur.fetchone()
        return result[0] if result else None
    finally:
        cur.close()
        conn.close()


def get_latest_submission_file(student_submission_path):
    try:

        conn = get_conn()  # Ensure you have a function to handle DB connections
        cur = conn.cursor()
        print(student_submission_path)

        cur.execute("""
            SELECT SubmissionID
            FROM Submissions
            WHERE SubmissionFilePath = %s
        """, (student_submission_path,))

        submission_id = cur.fetchone()[0]
        print(submission_id)

        cur.execute("""
            SELECT FilePath
            FROM SubmissionFiles
            WHERE SubmissionID = %s
            ORDER BY SubmissionDate DESC
            LIMIT 1
        """, (submission_id,))

        latest_file = cur.fetchone()
        if latest_file == None:
            return False
        print(latest_file)


        return latest_file[0]
    finally:
        cur.close()
        conn.close()