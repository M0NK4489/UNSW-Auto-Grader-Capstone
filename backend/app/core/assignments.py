from database.db_connection import get_conn
from core.student import *
from datetime import date
from psycopg2.extras import RealDictCursor
import pandas as pd
import os
import shutil
import math
import subprocess
import csv


def get_course_assignments(courseID):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute("""
            SELECT 
                asm.AssignmentName,
                asm.AssignmentID,
                asm.CourseID,
                asm.Weighting,
                asm.AssignmentStart,
                asm.AssignmentEnd,
                asm.isVisible,
                asm.CanSubmit,
                asm.FeedbackVisible,
                asm.SubmissionCloseDate,
                asm.MarksAvailable,
                asm.Penalty,
                asm.IsAutoMarked
            FROM Assignments asm
            JOIN Courses crs ON crs.CourseID = asm.CourseID
            WHERE crs.CourseID = %s
        """, (courseID,))
        
        assignments = cur.fetchall()
        print(assignments)

        # Format the results into a structured dictionary
        formatted_assignments = []
        for row in assignments:
            assignment_info = {
                "AssignmentName": row[0],
                "AssignmentID": row[1],
                "CourseID": row[2],
                "Weighting": row[3],
                "AssignmentStart": row[4],
                "AssignmentEnd": row[5],
                "isVisible": row[6],
                "CanSubmit": row[7],
                "FeedbackVisible": row[8],
                "SubmissionCloseDate": row[9],
                "MarksAvailable": row[10],
                "Penalty": row[11],
                "IsAutoMarked": row[12]
            }
            formatted_assignments.append(assignment_info)

        return formatted_assignments

    except Exception as e:
        print(f"Error fetching assignments for CourseID {courseID}: {str(e)}")
        return []
    finally:
        cur.close()
        conn.close()

def get_assignment(assignmentId):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
        SELECT *
        FROM Assignments
        WHERE Assignments.AssignmentID = %s
        """, (assignmentId,))
        assignment = cur.fetchall()
        return assignment
    finally:
        conn.close()

def insert_assignment(assignmentID, assignmentName, courseID, weighting, start, end, lateSubmissionDate, marksAvailable, penalty, isautomarked):
    conn = None 
    try:
        conn = get_conn()
        cur = conn.cursor()
        # Insert the assignment if validation passes
        cur.execute("""
            INSERT INTO Assignments (AssignmentID, AssignmentName, CourseID, IsAutoMarked, Weighting, AssignmentStart, AssignmentEnd, SubmissionCloseDate, MarksAvailable, isVisible, Penalty, FeedbackVisible, CanSubmit, NumberOfTestcases)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, FALSE, %s, FALSE, FALSE, 0)
        """, (assignmentID, assignmentName, courseID, isautomarked, weighting, start, end, lateSubmissionDate, marksAvailable, penalty))
        
        conn.commit()
        return {"status": "success", "message": "Assignment added successfully"}

    finally:
        if conn:  # Only attempt to close if conn was successfully assigned
            conn.close()



def update_assignment(assignmentID, assignmentName, weighting, start, end, submission_date_close, marks_available, penalty, isautomarked):
    conn = None 
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            UPDATE Assignments
            SET AssignmentName = %s, Weighting = %s, AssignmentStart = %s, AssignmentEnd = %s,
                SubmissionCloseDate = %s, MarksAvailable = %s, Penalty = %s, IsAutoMarked = %s
            WHERE AssignmentID = %s
        """, (assignmentName, weighting, start, end, submission_date_close, marks_available, penalty, isautomarked, assignmentID))
        
        # Update the Submissions table due dates
        cur.execute("""
            UPDATE Submissions
            SET DueDate = %s, SubmissionCloseDate = %s
            WHERE AssignmentID = %s
        """, (end, submission_date_close, assignmentID))

        conn.commit()
        return {"status": "success", "message": "Assignment updated successfully"}

    finally:
        conn.close()


def get_total_course_weighting(courseID):
    """
    Calculate the total weighting of all assignments for a specific course.
    """
    try:
        conn = get_conn()
        cur = conn.cursor()
        
        cur.execute("""
            SELECT COALESCE(SUM(Weighting), 0)
            FROM Assignments
            WHERE CourseID = %s
        """, (courseID,))
        total_weighting = cur.fetchone()[0]
        
        return total_weighting
    finally:
        conn.close()

def get_all_assingments():
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT *
            FROM Assignments
        """)
        data = cur.fetchall()
        return data
    finally:
        conn.close()

def get_assignment_count():
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT COUNT(*)
            FROM Assignments
        """)
        data = cur.fetchall()
        print(data)
        return data
    finally:
        conn.close()

def ca_get_all_assignments(courseAdminZID):
    try:
        conn = get_conn()
        cur = conn.cursor()

        cur.execute("""
        SELECT 
            asm.AssignmentID,
            asm.AssignmentName,
            asm.CourseID,
            asm.AssignmentStart,
            asm.AssignmentEnd,
            asm.Weighting,
            crs.CourseName,
            crs.CourseNumber,
            trm.TermName,
            asm.isVisible,
            asm.CanSubmit,
            asm.FeedbackVisible
        FROM CourseAdmin ca
        JOIN CourseAdminCourses cac ON ca.CourseAdminID = cac.CourseAdminID
        JOIN Courses crs ON cac.CourseID = crs.CourseID
        JOIN Assignments asm ON crs.CourseID = asm.CourseID
        JOIN Terms trm ON crs.TermID = trm.TermID
        WHERE ca.CourseAdminZID = %s;
            """, (courseAdminZID,))
            
        upcoming_assignments = cur.fetchall()


        # Format the results into a structured dictionary
        formatted_assignments = []
        for row in upcoming_assignments:
            assignment_info = {
                "AssignmentID": row[0],
                "AssignmentName": row[1],
                "CourseID": row[2],
                "AssignmentStart": row[3],
                "AssignmentEnd": row[4],
                "Weighting": row[5],
                "CourseName": row[6],
                "CourseNumber": row[7],
                "TermName": row[8],
                "isVisible": row[9],
                "CanSubmit": row[10],
                "FeedbackVisible": row[11]
            }
            formatted_assignments.append(assignment_info)

        return formatted_assignments

    except Exception as e:
        print(f"Error fetching upcoming assignments for CourseAdmin: {str(e)}")
        return []
    finally:
        cur.close()
        conn.close()

def create_assignment_directory(assignmentName, assignmentID, courseID):
    #base_path = os.path.join('assignments', f"{assignmentName}-{assignmentID}")
    base_path = os.path.join('automarking','assignments', f"{assignmentName.replace(' ', '')}-{assignmentID}")
    

    if os.path.exists(base_path):
        print(f'Path already exists: {base_path}')
        # If the path exists, still call `create_submission_box` to fetch student paths
        return create_submission_box(assignmentName, assignmentID, courseID)

    os.makedirs(base_path)
    
    # Initialize directories necessary for storing / running test cases
    os.makedirs(os.path.join(base_path, "input"))
    os.makedirs(os.path.join(base_path, "output"))
    open(os.path.join(base_path, "testcase_run.csv"), 'w').close()

    # Return the created student paths from `create_submission_box`
    return create_submission_box(assignmentName, assignmentID, courseID)


# create submission box for assignment - storing all submissions a student makes
def create_submission_box(assignmentName, assignmentID, courseID):
    base_path = os.path.join('automarking', 'submissions', f"{assignmentName.replace(' ', '')}-{assignmentID}")

    # If the path already exists, proceed to fetch or create student paths
    if not os.path.exists(base_path):
        os.makedirs(base_path)
        print(f'Created base path: {base_path}')
    else:
        print(f'Path already exists: {base_path}')

    # Retrieve course members
    course_members = stu_get_course_members(courseID)
    student_paths = []

    # Create directories for each student in the course
    for student in course_members:
        student_path = os.path.join(base_path, student[1])  # student[1] is the zid of the student
        student_paths.append({'studentId': student[0], 'studentPath': student_path})

        if not os.path.exists(student_path):
            os.makedirs(student_path)
            print(f'Created submission directory for student {student[1]} at {student_path}')
        else:
            print(f'Submission directory already exists for student {student[1]} at {student_path}')

    return student_paths


# initialise csv file that stores the path of the latest submission
def create_latest_submission_tracker(base_path):
    csv_path = os.path.join(base_path, "latest_submission_tracker.csv")

    if os.path.exists(csv_path):
        print(f'Path already exists: {csv_path}')
        return
    open(csv_path, 'w').close()
    return


def get_student_ass_path(studentZid, assignmentId):
    assignment_name = get_assignment(assignmentId)[0][1] # gets the assignment name for path
    print(assignment_name)



    student_path = os.path.join('submissions', f"{assignment_name.replace(' ', '')}-{assignmentId}", f"{studentZid}")
    print(student_path)
    print('\n\n\n\n\n\n\n')
    return student_path

import os
import shutil

def delete_assignment_and_submissions(assignmentID):
    conn = get_conn()
    cur = conn.cursor()

    try:
        # Delete related entries in AutoMarkers, Dryruns, and SubmissionFiles before deleting the assignment
        cur.execute("""
            DELETE FROM AutoMarkers
            WHERE AssignmentID = %s
        """, (assignmentID,))

        cur.execute("""
            DELETE FROM Dryruns
            WHERE AssignmentID = %s
        """, (assignmentID,))

        cur.execute("""
            DELETE FROM SubmissionFiles
            WHERE SubmissionID IN (SELECT SubmissionID FROM Submissions WHERE AssignmentID = %s)
        """, (assignmentID,))

        # Get the parent directory for the submissions before deleting from the database
        cur.execute("""
            SELECT DISTINCT SUBSTRING(SubmissionFilePath, 1, LENGTH(SubmissionFilePath) - POSITION('/' IN REVERSE(SubmissionFilePath))) AS parent_directory
            FROM Submissions
            WHERE AssignmentID = %s
        """, (assignmentID,))
        
        # Fetch the parent directory path
        result = cur.fetchone()
        parent_directory = result[0] if result else None

        testcase_directory = parent_directory.split('/')
        testcase_directory[1] = 'assignments'
        testcase_directory = os.path.join(testcase_directory[0], testcase_directory[1], testcase_directory[2])
        
        cur.execute("""
            DELETE FROM StudentTestCaseOutput
            WHERE AssignmentID = %s
        """, (assignmentID,))

        # Delete all submissions related to the given assignmentID
        cur.execute("""
            DELETE FROM Submissions
            WHERE AssignmentID = %s
        """, (assignmentID,))

        cur.execute("""
            DELETE FROM AssignmentTestCases
            WHERE AssignmentID = %s
        """, (assignmentID,))

        
        # Delete the assignment with the given assignmentID
        cur.execute("""
            DELETE FROM Assignments
            WHERE AssignmentID = %s
        """, (assignmentID,))

        # Commit the transaction
        conn.commit()
        print(f"Successfully deleted assignment {assignmentID} and its related submissions, dryruns, and automarkers.")

        # Delete the parent directory if it exists\
        print(parent_directory)
        if parent_directory and os.path.exists(parent_directory):
            shutil.rmtree(parent_directory)
            print(f"Successfully deleted submission directory: {parent_directory}")
        else:
            print(f"Submission directory {parent_directory} does not exist or was not found.")

        if testcase_directory and os.path.exists(testcase_directory):
            shutil.rmtree(testcase_directory)
            print(f"Successfully deleted testcase directory: {testcase_directory}")
        else:
            print(f"Testcase directory {testcase_directory} does not exist or was not found.")

    except Exception as e:
        print(f"Could not delete assignment and/or submissions: {str(e)}")
        conn.rollback()
    finally:
        cur.close()
        conn.close()


def update_assignment_visibility(visible, assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            UPDATE Assignments
            SET isVisible = %s
            WHERE AssignmentID = %s
        """, (visible, assignmentID))
        conn.commit()
        return
    finally:
        conn.close()


def update_assignment_cansubmit(canSubmit, assignmentID, ELS=False):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            UPDATE Assignments
            SET CanSubmit = %s
            WHERE AssignmentID = %s
        """, (canSubmit, assignmentID))

        conn.commit()

        # Accounts for ELS Students

        if ELS:
            cur.execute("""
            UPDATE Submissions
            SET CanSubmit = %s, Status = 'marking'
            WHERE AssignmentID = %s AND SubmissionCloseDate <= NOW() AND Status = 'submitted'
            """, (canSubmit, assignmentID))

            print('SET TO MARKING')

        else:
            cur.execute("""
                UPDATE Submissions
                SET CanSubmit = %s
                WHERE AssignmentID = %s
            """, (canSubmit, assignmentID))

        conn.commit()

        cur.execute("""
            UPDATE Submissions
            SET Status = 'no submission'
            WHERE AssignmentID = %s AND Status = 'pending release'
        """, (assignmentID,))



        # Commit the transaction to save both updates
        conn.commit()

        return {"status": "success", "message": "CanSubmit updated successfully for assignment and all associated submissions."}

    except Exception as e:
        conn.rollback()  # Rollback in case of error
        print(f"Error updating CanSubmit: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()
        

def update_assignment_feedbackvisible(feedbackVisible, assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            UPDATE Assignments
            SET FeedbackVisible = %s
            WHERE AssignmentID = %s
        """, (feedbackVisible, assignmentID))

        conn.commit()

        return {"status": "success", "message": "CanSubmit updated successfully for assignment and all associated submissions."}

    except Exception as e:
        conn.rollback()  # Rollback in case of error
        print(f"Error updating CanSubmit: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()

def update_assignment_NumberOfTestcases(toAdd, assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Update the NumberOfTestcases by incrementing the current value by toAdd
        cur.execute("""
            UPDATE Assignments
            SET NumberOfTestcases = NumberOfTestcases + %s
            WHERE AssignmentID = %s
        """, (toAdd, assignmentID))

        conn.commit()

        return {"status": "success", "message": "NumberOfTestcases updated successfully for assignment and all associated submissions."}

    except Exception as e:
        conn.rollback()  # Rollback in case of error
        print(f"Error updating NumberOfTestcases: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()

#### flora's for testcases ###

# # get testcase names from assignment-testcases from file directory 
# def get_all_testcase_names(assignmentID, assignmentName):
#     # check folders exist and navigate through
#     assignments_dir = "./automarking/assignments"

#     if not os.path.isdir(assignments_dir):
#         print(f"The 'assignments' folder does not exist.")
#         return []
    
#     assignment_path = os.path.join(assignments_dir, f"{assignmentName}-{assignmentID}")

#     if not os.path.isdir(assignment_path):
#         print(f"The assignment folder {assignmentName}-{assignmentID} was not found in 'assignments'.")
#         return []

#     # get the names of all testcases (aka. foldernames) in assignments/assignment_name/inputs
#     input_path = os.path.join(assignment_path, "input")

#     if not os.path.isdir(input_path):
#         print(f"No testcases in folder {assignmentName}-{assignmentID}/inputs")
#         return []
    
#     testcase_names = [name for name in os.listdir(input_path) if os.path.isdir(os.path.join(input_path, name))]
#     return testcase_names

# same as get testcase names except it's from the database instead of file directory
def get_all_testcase_names_from_database(assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Query to get all testcase names for the specified assignment
        cur.execute("""
            SELECT TestcaseName
            FROM AssignmentTestcases
            WHERE AssignmentID = %s;
        """, (assignmentID,))
        
        # Fetch all results and extract the testcase names
        testcase_names = [row[0] for row in cur.fetchall()]
        return testcase_names

    except Exception as e:
        print(f"Error fetching testcases: {str(e)}")
        return []
    
    finally:
        cur.close()
        conn.close()

# Get tetscase details, name, input path, and output path
def get_testcase_details_from_database(assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor(cursor_factory=RealDictCursor)

        # Query to get all testcase details for the specified assignment
        cur.execute("""
            SELECT 
                TestcaseName as "testcaseName",
                TestcaseInputPath as "inputPath",
                TestcaseOutputPath as "outputPath"
            FROM AssignmentTestcases
            WHERE AssignmentID = %s;
        """, (assignmentID,))
        
        testcases = cur.fetchall()
        return testcases

    except Exception as e:
        print(f"Error fetching testcases: {str(e)}")
        return []
    
    finally:
        cur.close()
        conn.close()

def create_testcase(assignmentID, assignmentName, testcaseName):
    # assume ./assignments/{assignmentName}-{assignmentID} folders exist 
    assignments_dir = f"./automarking/assignments/{assignmentName.replace(' ', '')}-{assignmentID}"

    # create folder for testcase in input and output - return null if conflict 
    input_path = os.path.join(assignments_dir, "input", testcaseName)
    output_path = os.path.join(assignments_dir, "output", testcaseName)

    insert_testcase_to_database(assignmentID, testcaseName, input_path, output_path)

    if os.path.isdir(input_path):
        print(f"The testcase with name already exists")
        return []
    
    os.makedirs(input_path)
    os.makedirs(output_path)
    # automatically generate file for teminal in output_path
    open(os.path.join(output_path, "terminal.txt"), 'w').close()

    csv_path = os.path.join(assignments_dir, "testcase_run.csv")
    update_command_in_csv(csv_path, testcaseName, "")
    
    testcase_names = [name for name in os.listdir(input_path) if os.path.isdir(os.path.join(input_path, name))]
    return testcase_names

def insert_testcase_to_database(assignmentID, testcaseName, input_path, output_path):
    try:    
        conn = get_conn()
        cur = conn.cursor()

        # Check if a testcase with the same name already exists for the assignment
        cur.execute("""
            SELECT COUNT(*)
            FROM AssignmentTestcases
            WHERE AssignmentID = %s AND TestcaseName = %s
        """, (assignmentID, testcaseName))
        
        # If a matching testcase exists, skip insertion
        if cur.fetchone()[0] > 0:
            print("Testcase with the same name already exists for this assignment.")
            return {"status": "error", "message": "Testcase name conflict"}

        # Generate a new TestcaseID
        testcaseID = generate_TestcaseID(assignmentID)

        # Insert the new testcase
        cur.execute("""
            INSERT INTO AssignmentTestcases (AssignmentID, TestcaseID, TestcaseName, TestcaseInputPath, TestcaseOutputPath)
            VALUES (%s, %s, %s, %s, %s)
        """, (assignmentID, testcaseID, testcaseName, input_path, output_path))
        
        # Commit the transaction
        conn.commit()

        # Update the number of test cases in the assignment
        update_assignment_NumberOfTestcases(1, assignmentID)
        return {"status": "success", "message": "Testcase inserted successfully"}

    except Exception as e:
        conn.rollback()  # Rollback in case of error
        print(f"Error inserting testcase: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()

def generate_TestcaseID(assignmentID):
    try:
        # Establish a connection to the database
        conn = get_conn()
        cur = conn.cursor()

        # Retrieve the maximum TestcaseID for the specified AssignmentID
        cur.execute("""
            SELECT COALESCE(MAX(TestcaseID), 0) + 1 FROM AssignmentTestcases
            WHERE AssignmentID = %s
        """, (assignmentID,))
        
        # Fetch the next TestcaseID
        next_testcase_id = cur.fetchone()[0]
        return next_testcase_id

    except Exception as e:
        print("Error generating TestcaseID:", e)
        return None

    finally:
        conn.close()


# this will not affect student submission scores after autotests have been run
def delete_testcase_from_database(assignmentID, testcaseID):
    # TODO : delete all files in testcase 
    # delete testcase from database
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            DELETE FROM AssignmentTestcases
            WHERE AssignmentID = %s && TestcaseID = %s
        """, (assignmentID, testcaseID, ))
        update_assignment_NumberOfTestcases(-1, assignmentID)
    finally:
        cur.close()
        conn.close()


# updates command to run test in testcase_run.csv
def update_command_in_csv(csv_path, testcase_name, command):
    try:
        # Try to load the CSV into a DataFrame
        df = pd.read_csv(csv_path)
    except (FileNotFoundError, pd.errors.EmptyDataError):
        # If CSV doesn't exist or is empty, create a new DataFrame with columns
        df = pd.DataFrame(columns=['testcase_name', 'run_using'])
    
    # Check if the testcase_name exists
    if testcase_name in df['testcase_name'].values:
        # Update command for existing testcase_name
        df.loc[df['testcase_name'] == testcase_name, 'run_using'] = command
    else:
        # Append a new row if testcase_name does not exist
        new_row = pd.DataFrame([[testcase_name, command]], columns=['testcase_name', 'run_using'])
        df = pd.concat([df, new_row], ignore_index=True)

    # Write the updated DataFrame back to the CSV
    df.to_csv(csv_path, index=False)

# given testcase name, get command to run testcase
def get_csv_command(csv_path, testcase_name):
    df = pd.read_csv(csv_path)
    command = df[df['testcase_name'] == testcase_name]['run_using'].values[0]
    return command

def get_files_in_directory(directory):
    if not os.path.exists(directory):
        return {}
    file_contents = {}
    for file in os.listdir(directory):
        file_path = os.path.join(directory, file)
        if os.path.isfile(file_path):  # Ensure it’s a file, not a directory
            with open(file_path, 'r') as f:
                file_contents[file] = f.read()  # Read entire file content as a string
    return file_contents


# returns all inputs and outputs associated with running the testcase
async def get_testcase_files(assignmentID, assignmentName, testcaseName):
    assignments_dir = f"./automarking/assignments/{assignmentName.replace(' ', '')}-{assignmentID}"
    input_files = get_files_in_directory(os.path.join(assignments_dir, "input", testcaseName))
    output_files = get_files_in_directory(os.path.join(assignments_dir, "output", testcaseName))
    command = get_csv_command(os.path.join(assignments_dir, "testcase_run.csv"), testcaseName)
    if isinstance(command, float) and math.isnan(command):
        command = None  # or use "" or another placeholder
    print(input_files)
    print(output_files)
    print(command)
    return {
        "inputs": input_files,
        "outputs": output_files,
        "command": command
    }

# create file path of csv file to call update_command_in_csv with
def update_command(assignmentName,assignmentID, testcase_name, command):

    assignments_dir = f"./automarking/assignments/{assignmentName.replace(' ', '')}-{assignmentID}"
    csv_path = os.path.join(assignments_dir, "testcase_run.csv")
    update_command_in_csv(csv_path, testcase_name, command)

# Update files in the specified directory. Removes any files in the directory not mentioned in 'files'.
def update_testcase_files(base_dir, testcase_name, files):
    target_dir = os.path.join(base_dir, testcase_name)

    # Ensure the directory exists
    if not os.path.exists(target_dir):
        print(f'Path does not exist: {target_dir}')
        return

    existing_files = set(os.listdir(target_dir))
    specified_files = set(files.keys())

    # Remove files that are not specified in 'files'
    for file in existing_files - specified_files:
        os.remove(os.path.join(target_dir, file))
        print(f"Removed file: {file}")

    # Update or create the specified files
    for filename, content in files.items():
        target_file = os.path.join(target_dir, filename)
        if not os.path.exists(target_file):
            print(f"Creating file: {filename}")
        
        with open(target_file, 'w') as f:
            f.write(content)
        print(f"Updated or created file: {filename}")

# update any changes made to input files
def update_testcase_inputs(assignmentName, assignmentID, testcase_name, inputs):
    inputs_dir = f"./automarking/assignments/{assignmentName.replace(' ', '')}-{assignmentID}/input"
    update_testcase_files(inputs_dir, testcase_name, inputs)

# update any changes made to input files
def update_testcase_outputs(assignmentName, assignmentID, testcase_name, outputs):
    outputs_dir = f"./automarking/assignments/{assignmentName.replace(' ', '')}-{assignmentID}/output"
    update_testcase_files(outputs_dir, testcase_name, outputs)

def run_autotests(assignmentName, assignmentID):
    print("\n\n!!!!!!!!!!!!!!!!!!!!!START OF AUTOTEST!!!!!!!!!!!!!!!!!!!!!!!!!!\n\n")
    env = os.environ.copy()

    # Add the root directory (/app) to PYTHONPATH
    env["PYTHONPATH"] = "/app"
    subprocess.run(["python3","automarking/automark_run.py",f"{assignmentName.replace(' ', '')}-{assignmentID}"], env=env)
    #subprocess.run(["python3","automarking/automark_run.py", "assignment_3_files"])
    # save mark to database
    process_all_autotest_results(assignmentName, assignmentID)
    print("!!!!!!!!!!!!!!!!!!!!!END OF AUTOTEST!!!!!!!!!!!!!!!!!!!!!!!!!!")

def get_assignment_marks_available(assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Update the NumberOfTestcases by incrementing the current value by toAdd
        cur.execute("""
            SELECT MarksAvailable 
            FROM Assignments
            WHERE AssignmentID = %s
        """, (assignmentID,))

        marks_availabe = cur.fetchone()[0]

        return marks_availabe

    except Exception as e:
        print(f"Error {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()

def get_assignment_penalty(assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor()

                # Update the NumberOfTestcases by incrementing the current value by toAdd
        cur.execute("""
            SELECT Penalty 
            FROM Assignments
            WHERE AssignmentID = %s
        """, (assignmentID,))

        penalty = cur.fetchone()[0]

        return penalty

    except Exception as e:
        print(f"Error {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()


def process_all_autotest_results(assignmentName, assignmentID):
    base_path = f"./automarking/submissions/{assignmentName.replace(' ', '')}-{assignmentID}"
    marks_available = get_assignment_marks_available(assignmentID)
    penalty = get_assignment_penalty(assignmentID)

    # Iterate over each directory in the base path
    for dir_name in os.listdir(base_path):
        dir_path = os.path.join(base_path, dir_name, 'automark')

        
        # Ensure it’s a directory
        if os.path.isdir(dir_path):
            submission_path = f"automarking/submissions/{assignmentName.replace(' ', '')}-{assignmentID}/{dir_name}"
            
            # Path to results.csv within each directory
            results_csv_path = os.path.join(dir_path, "results.csv")
            
            # Open and read results.csv
            with open(results_csv_path, mode='r') as file:
                csv_reader = csv.reader(file)
                total_tests = 0
                # Iterate through each testcase result in results.csv
                for testcase_name, pass_or_fail in csv_reader:
                    submissionID = getSubmissionIDFromPath(submission_path)
                    testcaseID = getTestcaseIDFromDatabase(testcase_name, assignmentID)
                    student_output_path = os.path.join(base_path, dir_name)
                    print(f'Submission Path: {submission_path}')
                    print(f'SubmissionID: {submissionID}')
                    
                    # Check if it's not "final_mark"
                    if testcase_name != "final_mark":
                        if pass_or_fail == "pass":
                            pass_or_fail = True
                        else:
                            pass_or_fail = False

                        print('Attemping to insert into database')
                        insert_database_autotest_results(submissionID, assignmentID, testcaseID, pass_or_fail, student_output_path)
                        total_tests +=1
                    else:
                        update_autotests_passed(submissionID, marks_available, pass_or_fail, total_tests, penalty) # pass_or_fail is more like tests passed in this instance

# Get the results of the autotest, marks, actual output
def get_autotest_results(assignmentName, assignmentID, studentZID):
    base_path = f"automarking/submissions/{assignmentName.replace(' ', '')}-{assignmentID}/{studentZID}"
    results = []
    automark_path = os.path.join(base_path, 'automark')

    # Iterate over each directory (submission) in the base path
    for dir_name in os.listdir(automark_path):
        dir_path = os.path.join(automark_path, dir_name)
        print(base_path)
        if os.path.isdir(dir_path):
            submission_result = {
                "submissionID": getSubmissionIDFromPath(f"{base_path}"),
                "testcases": [],
                "final_mark": None
            }
            
            results_csv_path = os.path.join(automark_path, "results.csv")
            if os.path.exists(results_csv_path):
                with open(results_csv_path, mode='r') as file:
                    csv_reader = csv.reader(file)
                    
                    for testcase_name, pass_or_fail in csv_reader:
                        if testcase_name == "final_mark":
                            # Set the final mark
                            submission_result["final_mark"] = int(pass_or_fail)
                        else:
                            # Determine pass/fail status
                            status = True if pass_or_fail == "pass" else False
                            
                            # Set path to the terminal.txt specific to each testcase directory
                            testcase_dir_path = os.path.join(automark_path, testcase_name)
                            terminal_txt_path = os.path.join(testcase_dir_path, "terminal.txt")
                            if os.path.exists(terminal_txt_path):
                                with open(terminal_txt_path, 'r') as terminal_file:
                                    actual_output = terminal_file.read().strip()
                            else:
                                actual_output = "No output available"

                            # Append testcase results
                            submission_result["testcases"].append({
                                "testcase_name": testcase_name,
                                "status": status,
                                "actual_output": actual_output
                            })

            results.append(submission_result)

    return results


def calc_submission_pen(submissionID):
    conn = get_conn()
    cur = conn.cursor()

    try:
        cur.execute("""
            SELECT
            SubmissionDate, DueDate
            FROM Submissions
            WHERE SubmissionID = %s
        """, (submissionID,))

        result = cur.fetchone()

        if not result or result[0] is None or result[1] is None:
            # Return None if SubmissionDate or DueDate is missing
            return None

        submission_date = result[0]  # Assuming this is a datetime object
        due_date = result[1]  # Assuming this is also a datetime object

        # Check if the submission is late
        if submission_date > due_date:
            days_late = (submission_date - due_date).days
            return days_late

        # If not late, return None
        return False

    except Exception as e:
        print(f'Error calculating pen for submission: {e}')

    finally:
        cur.close()
        conn.close()

def update_autotests_passed(submissionID, marksavailable, testcasesPassed, total_tests, penalty):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Update the TestcasesPassed for the specified submission

        grade = (int(testcasesPassed)/total_tests)*marksavailable

        days_late = calc_submission_pen(submissionID)

        if days_late:
            if days_late > 5:
                grade = 0
            grade = grade*(100-penalty*days_late)/100
            print('Hello')

        cur.execute("""
            UPDATE Submissions
            SET TestcasesPassed = %s, Grade = %s, Status = 'marking'
            WHERE SubmissionID = %s
        """, (testcasesPassed, grade, submissionID))

        conn.commit()
        print('GRADE\n\n\n\n\n')
        print(grade)

        return {"status": "success", "message": "TestcasesPassed updated successfully for the submission."}

    except Exception as e:
        conn.rollback()  # Rollback in case of an error
        print(f"Error updating TestcasesPassed: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()

def getSubmissionIDFromPath(submission_path):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Query to get the latest SubmissionID for the specified submission path
        cur.execute("""
            SELECT SubmissionID
            FROM Submissions
            WHERE SubmissionFilePath = %s
            ORDER BY SubmissionDate DESC
            LIMIT 1;
        """, (submission_path,))
        
        # Fetch the result, if any
        result = cur.fetchone()
        print(submission_path)
        print(result)
        SubmissionID = result[0] if result else None

        return SubmissionID

    except Exception as e:
        print(f"Error fetching submissionID to save testcase: {str(e)}")
        return None
    
    finally:
        cur.close()
        conn.close()

def getTestcaseIDFromDatabase(testcase_name, assignmentID):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Query to get the TestcaseID for the specified TestcaseName and AssignmentID
        cur.execute("""
            SELECT TestcaseID
            FROM AssignmentTestcases
            WHERE TestcaseName = %s AND AssignmentID = %s;
        """, (testcase_name, assignmentID))
        
        # Fetch the result, if any
        result = cur.fetchone()
        testcaseID = result[0] if result else None
        return testcaseID

    except Exception as e:
        print(f"Error fetching testcaseID: {str(e)}")
        return None
    
    finally:
        cur.close()
        conn.close()


# i get the submissionID from the path of the submission and latesttimesubmitted
# i can get the asisgnmentID from parameters
# i can get the testcaseID from the database using the name in the csv file and assignmentID
# i can get the hasPassed csv path
# i can get the StudentOutputPath by generating it 

# saves testcase results to database or rewrites entry if an autorun has already been performed on SubmissionID
def insert_database_autotest_results(SubmissionID, AssignmentID, TestcaseID, hasPassed, StudentOutputPath):
    try:    
        conn = get_conn()
        cur = conn.cursor()
        
        # Insert or update the record if a conflict occurs on the primary key
        cur.execute("""
            INSERT INTO StudentTestcaseOutput (SubmissionID, AssignmentID, TestcaseID, hasPassed, StudentOutputPath)
            VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT (SubmissionID, AssignmentID, TestcaseID) 
            DO UPDATE SET hasPassed = EXCLUDED.hasPassed, StudentOutputPath = EXCLUDED.StudentOutputPath
        """, (SubmissionID, AssignmentID, TestcaseID, hasPassed, StudentOutputPath))


        cur
        
        # Commit the transaction
        conn.commit()
        return {"status": "success", "message": "Autotest result inserted or updated successfully"}
    
    except Exception as e:
        conn.rollback()  # Rollback in case of an error
        print(f"Error inserting or updating autotest result: {str(e)}")
        return {"status": "error", "message": str(e)}

    finally:
        cur.close()
        conn.close()
