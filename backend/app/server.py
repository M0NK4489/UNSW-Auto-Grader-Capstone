import shutil
from fastapi import FastAPI, Request, Response, HTTPException, UploadFile, File, Form # using cookie instead of requests cuz it's hard to test without frontend
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from contextlib import asynccontextmanager
from pydantic import BaseModel
from typing import Optional
import zipfile
import tempfile
import os
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
# from fastapi import FastAPI, Depends, HTTPException
# from passlib.context import CryptContext
import mimetypes
from core.courses import *
from core.terms import *
#from backend.login import verify_credentials, create_access_token, decode_cookie
from core.login import *
from core.assignments import *
from core.tutor import *
from core.student import *
from core.submissions import *
from core.classes import *
from core.getPageInfo import get_dashboard
from core.grades import *
from core.CSV import *
from core.scheduled import *
from database.db_connection import *
from pathlib import Path

class Course(BaseModel):
    name: str
    course_code: str
    term_id: int
    course_admin_id: int | None = None

class Term(BaseModel):
    name: str
    start: str
    end: str
    year: int

class Token(BaseModel):
    access_token: str
    token_type: str
    roles: dict

class LoginForm(BaseModel):
    zid: str
    password: str

class PasswordResetRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    email: str
    password: str

class TestcaseRequest(BaseModel):
    assignmentID: int
    assignmentName: str
    testcaseName: str

class TestcaseUpdateRequest(BaseModel):
    assignmentName: str
    assignmentID: int
    testcase_name: str
    command: str
    inputs: dict  # Dictionary with filenames as keys and content as values
    outputs: dict  # Dictionary with filenames as keys and content as values


app = FastAPI()

logging.getLogger('apscheduler').setLevel(logging.WARNING)

@asynccontextmanager
async def lifespan(app: FastAPI):
    scheduler = AsyncIOScheduler()
    scheduler.start()

    # Add the periodic task to check assignment statuses
    scheduler.add_job(
        check_assignment_start,  # Replace with your actual function
        trigger=IntervalTrigger(seconds=10),  # Runs every 10 seconds
        id="check_assignment_start",  # Unique ID for the job
        replace_existing=True
    )

    scheduler.add_job(
        check_assignment_end,
        trigger=IntervalTrigger(seconds=30),  # Every 60 seconds
        id="check_assignment_end",
        replace_existing=True
    )

    print("Scheduler started and tasks added.")
    yield  # Keep the application running

    print("Shutting down scheduler...")
    scheduler.shutdown()

app = FastAPI(lifespan=lifespan)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def read_root():
    return {"message": "Hello, World!"}

@app.get("/items/{item_id}")
async def read_item(item_id: int, q: str = None):
    return {"item_id": item_id, "q": q}

######################### Site Admin Courses #########################

# get all courses in a teaching period
@app.get("/admin/courses/{term_id}")
async def load_term_courses(term_id: int):
    courses = get_courses_term(term_id)
    return courses

# get info of a specific course
@app.get("/admin/course/{course_id}")
async def load_course_info(course_id: int):
    info = get_course_info(course_id)
    return info

# create a new course
@app.post("/admin/courses")
async def create_course(course: Course):
    course_id = add_course(course.name, course.course_code, course.term_id)
    if course.course_admin_id:
        add_course_admin(course_id, course.course_admin_id)
    return course_id

# delete course
@app.delete("/admin/courses/{course_id}")
async def delete_course(course_id: int):
    return delete_course_from_db(course_id)


########## SITE ADMIN USER AUTHORITIES ##############


# list course admin for a specified course
@app.get("/admin/course/{course_id}/staff")
async def load_admin(course_id: int):
    course_admin = get_course_admin(course_id)
    return course_admin

# add new course admin for a course
@app.post("/admin/course/{course_id}/staff")
async def add_admin(course_id: int, body: dict):
    for user in body.get("course_admin_id"):
        print(user)
        if not user:
            raise HTTPException(status_code=422, detail="Missing course admin ID")

        add_course_admin(course_id, user)
    return {"message": "Admin added successfully"}

# Remove a course admin (lecturer) from a course
@app.delete("/admin/course/{course_id}/staff/{zid}")
async def remove_course_admin(course_id: int, zid: str):
    return remove_course_admin_from_course(course_id, zid)

# get classes from a course
@app.get("/admin/course/{course_id}/classes")
async def get_classes(course_id: int):
    try:
        classes = get_classes_for_course(course_id)
        return classes
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# create class for course
@app.post("/admin/course/{course_id}/classes")
async def create_class(course_id: int, body: dict):
    class_name = body.get("class_name")
    if not class_name:
        raise HTTPException(status_code=422, detail="Class name is required")
    
    try:
        message = add_class_to_course(course_id, class_name)
        return message
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# delete class
@app.delete("/admin/course/class/{class_id}")
async def delete_class(class_id: int):
    try:
        message = remove_class_from_course(class_id)
        return message
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Get tutors for a class
@app.get("/admin/class/{class_id}/tutors")
def fetch_class_tutors(class_id: int):
    return get_tutors_for_class(class_id)

# Get students for a class
@app.get("/admin/class/{class_id}/students")
def fetch_class_students(class_id: int):
    return get_students_for_class(class_id)

# Add tutor to a class

# get classes from a course
@app.get("/admin/course/{course_id}/classes")
async def get_classes(course_id: int):
    try:
        classes = get_classes_for_course(course_id)
        return classes
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# create class for course
@app.post("/admin/course/{course_id}/classes")
async def create_class(course_id: int, body: dict):
    class_name = body.get("class_name")
    if not class_name:
        raise HTTPException(status_code=422, detail="Class name is required")
    
    try:
        message = add_class_to_course(course_id, class_name)
        return message
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# delete class
@app.delete("/admin/course/class/{class_id}")
async def delete_class(class_id: int):
    try:
        message = remove_class_from_course(class_id)
        return message
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Get tutors for a class
@app.get("/admin/class/{class_id}/tutors")
def fetch_class_tutors(class_id: int):
    return get_tutors_for_class(class_id)

# Get students for a class
@app.get("/admin/class/{class_id}/students")
def fetch_class_students(class_id: int):
    return get_students_for_class(class_id)

# Add tutor to a class
# @app.post("/admin/class/{class_id}/tutors")
# def add_tutor(class_id: int, body: dict):
#     tutor_zid = body.get("zid")
#     if not tutor_zid:
#         raise HTTPException(status_code=422, detail="Missing tutor ZID")
#     return add_tutor_to_class(class_id, tutor_zid)

# Add student to a class
@app.post("/admin/class/{class_id}/students")
def add_student(class_id: int, body: dict):
    for user in body.get("zid"):
        print(user)
        if not user:
            raise HTTPException(status_code=422, detail="Missing course admin ID")

        add_student_to_class(class_id, user)
    return {"message": "Admin added successfully"}

@app.post("/admin/class/{class_id}/tutors")
def add_tutor(class_id: int, body: dict):
    for user in body.get("zid"):
        print(user)
        if not user:
            raise HTTPException(status_code=422, detail="Missing course admin ID")

        add_tutor_to_class(class_id, user)
    return {"message": "Admin added successfully"}


# Remove tutor from class
@app.delete("/admin/class/{class_id}/tutors/{tutor_zid}")
def delete_tutor(class_id: int, tutor_zid: str):
    return remove_tutor_from_class(class_id, tutor_zid)

# Remove student from class
@app.delete("/admin/class/{class_id}/students/{student_zid}")
def delete_student(class_id: int, student_zid: str):
    return remove_student_from_class(class_id, student_zid)

@app.get("/admin/course/{course_id}/class/{class_id}")
async def get_class_info(course_id: int, class_id: int):
    class_info = get_class_by_id(course_id, class_id)  # Replace with your function to fetch class info
    if class_info is None:
        raise HTTPException(status_code=404, detail="Class not found")
    return class_info


######################### Site Admin Terms #########################

# returns all teaching periods
@app.get("/admin/terms")
async def load_terms():
    terms = get_all_terms()
    return terms

# returns the current active teaching periods
@app.get("/admin/terms/current")
async def load_current_terms():
    terms = get_current_terms()
    return terms

# creates a new teaching period
@app.post("/admin/terms")
async def create_term(term: Term):
    term_id = create_new_term(term.name, term.start, term.end, term.year)
    return term_id

# deletes a teaching period
@app.delete("/admin/terms/{term_id}")
async def delete_term(term_id: int):
    courses = get_courses_term(term_id)
    for course in courses:
        delete_course_from_db(course[0])
    delete_term_from_db(term_id)

# Get courses by term
@app.get("/admin/courses_by_term")
async def load_courses_by_term():
    courses_by_term = get_courses_grouped_by_terms()
    return courses_by_term

@app.get("/admin/current/courses")
async def load_current_term_courses():
    current_term_courses = get_current_term_courses()
    return current_term_courses

@app.get("/admin/upcoming/courses")
async def load_upcoming_couurses():
    upcoming_courses = get_upcoming_term_courses()
    return upcoming_courses

@app.post("/admin/course/import-classes")
async def add_CSV_classes(request: Request):
    data = await request.json()
    return insert_CSV_classes(data['classes'], data['courseId'], data['courseAdmins'])


@app.post("/admin/term/import-courses")
async def add_CSV_courses(request: Request):
    data = await request.json()
    return insert_CSV_courses(data)


@app.get("/courseadmin/export_course_submissions")
async def export_course_submissions(assignmentID: int):
    course_submission_data = get_course_submissions_export_data(assignmentID)
    return course_submission_data

######################### Course Admin #########################

@app.get("/courseadmin/courses_by_course_admin")
async def load_courses_by_course_admin(courseAdminZid: str):
    courses_by_course_admin = get_courses_by_course_admin(courseAdminZid)
    return courses_by_course_admin

@app.get("/courseadmin/assignments")
async def load_course_assignments(courseID: int):
    course_assignments = get_course_assignments(courseID)
    return course_assignments

@app.get("/courseadmin/latest_assignment_id")
async def get_latest_assignment_id():
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT COALESCE(MAX(AssignmentID), 0) FROM Assignments")
    latest_id = cur.fetchone()[0]
    conn.close()
    return {"latestID": latest_id}

@app.post("/courseadmin/add_assignment")
async def create_assignment(assignmentID: int, assignmentName: str, courseID: int, weighting: int, start: datetime, end: datetime, marksAvailable: int, lateSubmissionDate: datetime, penalty: int, isautomarked: bool):
    # Insert the assignment and check the result
    insert_result = insert_assignment(assignmentID, assignmentName, courseID, weighting, start, end, lateSubmissionDate, marksAvailable, penalty, isautomarked)
    print("Insert result:", insert_result)
    
    if insert_result["status"] == "error":
        return {"status": "error", "message": insert_result["message"]}

    # Ensure assignment exists in the database
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT AssignmentID FROM Assignments WHERE AssignmentID = %s", (assignmentID,))
    if not cur.fetchone():
        return {"status": "error", "message": f"AssignmentID {assignmentID} was not created successfully."}
    
    # Continue with directory and submissions initialization
    student_paths = create_assignment_directory(assignmentName, assignmentID, courseID)
    initialise_submissions_objects(student_paths, assignmentID, end, lateSubmissionDate)
    return {"status": "success", "message": "Assignment and submissions initialized successfully"}


@app.post("/courseadmin/edit_assignment")
async def edit_assignment(assignmentID: int, assignmentName: str, weighting: int, start: datetime, end: datetime, marksAvailable: int, lateSubmissionDate: datetime, penalty: int, isautomarked: bool):
    update_assignment(assignmentID, assignmentName, weighting, start, end, lateSubmissionDate, marksAvailable, penalty, isautomarked)
    return
    
@app.get("/courseadmin/total_course_weighting")
async def total_course_weighting(courseID: int):
    try:
        total_weighting = get_total_course_weighting(courseID)
        return {"totalWeighting": total_weighting}
    except Exception as e:
        print(f"Error calculating total weighting: {e}")
        raise HTTPException(status_code=500, detail="Error calculating total weighting")

@app.get("/courseadmin/assignments/count")
async def load_assignment_count():
    ass_count = get_assignment_count()
    return ass_count

@app.get("/courseadmin/course/{courseID}/students")
async def load_course_students(courseID: int):
    course_students = stu_get_course_members(courseID)
    return course_students


@app.get("/courseadmin/all/assignment/submissions")
async def load_all_assignment_submissions(assignmentID: int):
    assignment_submissions = get_all_assignment_submissions(assignmentID)
    return assignment_submissions



@app.delete("/courseadmin/delete/assignment")
async def delete_assignment(assignmentID: int):
    delete_assignment_and_submissions(assignmentID)
    return

@app.get("/courseadmin/classes")
async def load_current_term_classes(courseAdminZID: str):
    current_term_classes = ca_get_classes(courseAdminZID)
    return current_term_classes

@app.get("/courseadmin/all_assignments")
async def load_course_assignments(courseAdminZID: str):
    courseAdmin_assignments = ca_get_all_assignments(courseAdminZID)
    return courseAdmin_assignments
# Returns the avergae grade for an assignment
@app.get("/courseadmin/assignment/average")
async def load_assignment_average(assignment_id: int):
    return average_grade(assignment_id)

@app.post('/courseadmin/classcsv')
async def add_CSV_class_members(request: Request):
    data = await request.json()
    return insert_CSV_class_members(data['class_members'], data['classId'])

# returns all testcases associated with assignment as list
@app.get('/courseadmin/get_all_testcases')
async def view_testcase_names(assignmentID: int):
    return get_all_testcase_names_from_database(assignmentID)

# add a testcase to an assignment and create nessacary files
@app.post('/courseadmin/create_testcases')
async def create_new_testcase(request: TestcaseRequest):
    return create_testcase(request.assignmentID, request.assignmentName, request.testcaseName)

# retrieve input/output/commands associated with testcase
@app.get('/courseadmin/get_testcase_data')
async def get_testcase_data(assignmentID: int, assignmentName: str, testcaseName: str):
    print(assignmentID, assignmentName, testcaseName)
    result = await get_testcase_files(assignmentID, assignmentName, testcaseName)
    return result

# update files in testcase
@app.post('/courseadmin/update_testcase')
async def update_testcase_files(request: TestcaseUpdateRequest):
    # Update command in CSV file
    update_command(request.assignmentName, request.assignmentID, request.testcase_name, request.command)
    
    # Update input and output files
    update_testcase_inputs(request.assignmentName, request.assignmentID, request.testcase_name, request.inputs)
    update_testcase_outputs(request.assignmentName, request.assignmentID, request.testcase_name, request.outputs)
    print(request)

    return 

@app.post('/courseadmin/assignment/visibility')
async def change_assignment_visiblility(visible: bool, assignmentID: int):
    update_assignment_visibility(visible, assignmentID)

@app.post('/courseadmin/assignment/update/submitting')
async def change_assignment_cansubmit(canSubmit: bool, assignmentID: int):
    update_assignment_cansubmit(canSubmit, assignmentID)

@app.post('/courseadmin/assignment/update/feedbackvisibility')
async def change_assignment_cansubmit(feedbackVisible: bool, assignmentID: int):
    update_assignment_feedbackvisible(feedbackVisible, assignmentID)


@app.get('/courseadmin/run_autotest')
async def autotest(assignmentID: int, assignmentName: str):
    # Update command in CSV file
    run_autotests(assignmentName, assignmentID)

######################### Tutors #########################

@app.get("/tutor/classes")
async def load_tutors_classes(tutorZid: str):
    tutor_classes = get_tutor_classes(tutorZid)
    return tutor_classes

@app.get("/tutor/students")
async def load_class_students(classID: int):
    class_students = stu_get_class_members(classID)
    return class_students

@app.get("/tutor/class/{class_id}/assignments/{assignment_id}/submissions")
async def get_tutor_class_submissions(class_id: int, assignment_id: int, tutorZid: str):
    submissions = get_class_submissions_for_tutor(class_id, assignment_id, tutorZid)
    return submissions


######################### Students #########################
# get terms
# returns all teaching periods
@app.get("/student/terms")
async def student_terms():
    terms = get_all_terms_detail()
    # print(f"{terms}")
    return terms

# get current term
# returns active term
@app.get("/student/currentterm")
async def student_current_terms():
    current_term = get_current_term_detail()
    return current_term

# get list of courses from specific term 
# request.cookies.get("token") instead of "value"
# because there are adminer keys present, check Application tab on inspect element
@app.get("/student/{term_id}/courses")
async def load_select_term(request: Request, term_id: int):
    try: 
        cookie_value = request.cookies.get("token")
        # print(f"Cookie value : {cookie_value}")
        if cookie_value is None:
            # fallback for testing or error handling
            raise HTTPException(status_code=401, detail="Authentication cookie missing")
        zid, _ = decode_cookie(cookie_value)
        # print(f"{decode_cookie(cookie_value)}")
        return stu_course_from_term(zid, term_id)
    
    except Exception as e:
        print(f"Exception in /student/{term_id}/courses: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.get("/student/courses_by_student")
async def load_courses_by_student(studentZID: str):
    student_courses = stu_get_courses(studentZID)
    return student_courses

@app.get("/student/assignments")
async def get_all_student_assignments(studentZID: str, termId: int = None):
    student_assignments = get_student_assignments(studentZID, termId)
    print(f"{student_assignments}")
    return student_assignments

@app.get("/student/course/assignments")
async def load_stu_course_assignments(courseID: int, studentZID: str):
    course_assignments = stu_assignments_from_course(studentZID, courseID)
    return course_assignments

# Get all submissions of a student, not attached to an assignmentId
# Partly because if a student submits multiple to one assignment
# It does not show all submission for that assignment
# Just one submission (the latest) on the submissions table
@app.get("/student/submissions")
async def get_all_student_submissions(studentZID: str):
    submissions = stu_get_submissions_dashboard(studentZID)
    return submissions


# load particular assignment
@app.get("/student/get_assignment")
async def load_student_assignment(courseID: str, assignment_id: int, zid: str):
    assignment = stu_get_assignment(courseID, assignment_id, zid)
    print(assignment)
    if assignment:
        return {"assignment_id": assignment[0], "assignment_name": assignment[1], "assignment_end": assignment[2],
                "CourseNumber": assignment[3], "CourseName": assignment[4], "MarksAvailable":assignment[5]}
    return {"error": "Assignment not found or not visible"}, 404

# load all submissions for assignment
# i.e. If there are 3 submissions for 1 assignment, load them all
@app.get("/student/get_submission")
async def load_all_submissions(assignment_id: int, zid: str):
    submissions = stu_get_submission_content(assignment_id, zid)
    return {
        "submissions": submissions, 
    }
@app.get("/student/get_tutor_details")
async def get_tutor_details(zid: str, submission_id: int, assignment_id: int):
    tutor_details = stu_get_tutor_details_from_submission(zid, submission_id, assignment_id)
    return tutor_details

@app.get("/download/submission_file/")
async def download_submission_file(file_path: str):
    base_path = Path("/app")  # Set the base path to the container's app directory
    full_path = base_path / file_path  # Construct the full path to the file

    if full_path.exists():
        return FileResponse(str(full_path), media_type='application/octet-stream', filename=full_path.name)
    else:
        # Log the attempted path to help diagnose issues
        print(f"Attempted to access: {full_path}")
        raise HTTPException(status_code=404, detail="File not found")
    
@app.get("/courseadmin/assignment/{assignmentID}/student/{studentID}/submission_files")
async def fetch_submission_files(assignmentID: int, studentID: int):
    # Assuming you have a way to get the submission ID from assignment ID and student ID
    submission_id = get_submission_id(assignmentID, studentID)
    if not submission_id:
        raise HTTPException(status_code=404, detail="Submission not found")
    
    files = get_submission_files(submission_id)
    if files:
        print("Fetched file paths:", files)  # Log the fetched file paths for debugging
        return files
    else:
        raise HTTPException(status_code=404, detail="No files found for this submission")

# TODO: store submitted file
@app.post("/student/upload_submission/")
async def upload_file(
    AssignmentID: int = Form(...),
    AssignmentName: str = Form(...),
    StudentzID: str = Form(...),
    SubmissionDateTime: str = Form(...),
    file: UploadFile = File(...)
):
    # Convert submission date
    SubmissionDateTime = datetime.strptime(SubmissionDateTime, "%Y-%m-%d %H:%M:%S")

    # Retrieve StudentID using StudentZID
    StudentID = stu_get_id(StudentzID)
    if StudentID is None:
        raise HTTPException(status_code=404, detail="Student ID not found")

    # Define submission info dictionary for database record
    submission_info = {
        "StudentID": StudentID,
        "AssignmentID": AssignmentID,
        "AssignmentName": AssignmentName,
        "StudentzID": StudentzID,
        "SubmissionDateTime": SubmissionDateTime,
    }

    # Use the update_submission function to handle the submission
    submission_ref = await update_submission(file, submission_info)

    if submission_ref == "Duplicate file name":
        raise HTTPException(status_code=500, detail="File name already exists, please input another name or delete the current one")

    return {"submission_num": submission_ref}

# Deletes a specific file and updates the Submissions table.
@app.delete("/student/delete_submission")
async def delete_submission(file_path: str):
    try:
        # Check if the file exists
        if os.path.isfile(file_path):
            # Remove the file from the filesystem
            os.remove(file_path)
            
            # Use delete_submission_file function to handle database updates
            message = delete_submission_file(file_path)
            return {"message": message}
        else:
            return {"error": f"File '{file_path}' not found."}
    except Exception as e:
        return {"error": f"Failed to delete file: {str(e)}"}

# @app.delete("/student/delete_submission")
# async def delete_submission_file(file_path: str):
#     try:
#         # Check if the file exists
#         if os.path.isfile(file_path):
#             # Delete the file
#             os.remove(file_path)

#             # Get the directory path
#             directory = os.path.dirname(file_path)

#             # Check if the directory is empty
#             if not os.listdir(directory):
#                 # If the directory is empty, set SubmissionDate to NULL in the database
#                 print("Removing submission date")
#                 conn = get_conn()
#                 cur = conn.cursor()
#                 cur.execute("""
#                     UPDATE Submissions
#                     SET SubmissionDate = NULL
#                     WHERE SubmissionFilePath = %s
#                 """, (directory,))
#                 conn.commit()
#                 cur.close()
#                 conn.close()

#                 return {"message": f"File '{file_path}' successfully deleted. Submission date set to NULL as directory is empty."}
            
#             return {"message": f"File '{file_path}' successfully deleted. Directory still contains other files."}
#         else:
#             return {"error": f"File '{file_path}' not found."}
#     except Exception as e:
#         return {"error": f"Failed to delete file: {str(e)}"}

############### Autotests ################ 
# returns all testcases associated with assignment as list
@app.get('/student/get_all_testcases')
async def student_get_testcases_details(assignmentID: int):
    return get_testcase_details_from_database(assignmentID)

@app.get('/student/get_autotest_result')
async def student_get_autotest_details(assignmentName: str, assignmentID: int, studentZID: str):
    return get_autotest_results(assignmentName, assignmentID, studentZID)


##### MARKING SUBMISSIONS #################

from fastapi import HTTPException

@app.get("/courseadmin/assignment/{assignmentID}/student/{studentID}/submission")
async def get_student_submission(assignmentID: int, studentID: int):
    try:
        submission_data = get_submission_for_student(assignmentID, studentID)
        print(submission_data)
        if submission_data:
            return {
                "CourseNumber": submission_data["CourseNumber"],
                "AssignmentName": submission_data["AssignmentName"],
                "DueDate": submission_data["DueDate"],
                "Weighting": submission_data["Weighting"],  # Return the weighting here
                "MarksAvailable": submission_data["MarksAvailable"],
                "Penalty": submission_data["Penalty"],
                "DaysLate": submission_data["DaysLate"],
                "LatePenalty": submission_data["LatePenalty"],
                "SubmissionLog": submission_data.get("SubmissionLog", []),
                "SubmissionFiles": submission_data["SubmissionFiles"],
                "SubmissionDate": submission_data["SubmissionDate"],
                "Status": submission_data["Status"],
                "Marks": submission_data["Grade"],
                "Feedback": submission_data["Feedback"],
                "SubmissionCloseDate": submission_data["SubmissionCloseDate"],
                "CanSubmit": submission_data['CanSubmit'],
                "Student": {
                    "StudentName": submission_data["StudentName"],
                    "StudentZID": submission_data["StudentZID"],
                    "ELS": submission_data["ELS"],
                }
            }
        else:
            raise HTTPException(status_code=404, detail="Submission not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    

@app.get("/courseadmin/assignment/{assignmentID}/student/{studentID}/submission_marking")
async def get_student_submission(assignmentID: int, studentID: int):
    try:
        submission_data = get_submission_for_marking(assignmentID, studentID)
        if submission_data:
            print(submission_data)
            return submission_data
            # return {
            #     "DueDate": submission_data["DueDate"],
            #     "MarksAvailable": submission_data["MarksAvailable"],
            #     "Penalty": submission_data["Penalty"],
            #     "DaysLate": submission_data["DaysLate"],
            #     "LatePenalty": submission_data["LatePenalty"],
            #     "SubmissionLog": submission_data.get("SubmissionLog", []),
            #     "SubmissionFiles": submission_data["SubmissionFiles"],
            #     "SubmissionDate": submission_data["SubmissionDate"],
            #     "Status": submission_data["Status"],
            #     "Marks": submission_data["Grade"],
            #     "Feedback": submission_data["Feedback"],
            #     "SubmissionCloseDate": submission_data["SubmissionCloseDate"],
            #     "fileId": submission_data["FileID"]

            # }
        else:
            raise HTTPException(status_code=404, detail="Submission not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

from core.submissions import update_submission_marks_and_feedback  # Import from submissions.py

@app.post("/courseadmin/assignment/{assignmentID}/student/{studentID}/finalize")
async def finalize_submission(assignmentID: int, studentID: int, body: dict):
    try:
        # Extract marks and feedback from the request body
        marks = body.get("marks")
        feedback = body.get("feedback")

        if marks is None or feedback is None:
            raise HTTPException(status_code=400, detail="Marks and feedback are required")

        # Call the function from submissions.py to update the database
        update_submission_marks_and_feedback(assignmentID, studentID, marks, feedback)

        return {"message": "Marks and feedback updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
@app.put("/courseadmin/assignment/{assignmentID}/student/{studentID}/els")
async def update_els_bool(assignmentID: int, studentID: int, body: dict):
    try:
        change_els_status(assignmentID, studentID, body.get('els'))
        return {"message": "Submission ELS updated successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
@app.put("/courseadmin/assignment/{assignmentID}/student/{studentID}/cansubmit")
async def update_cansubmit_submission_bool(assignmentID: int, studentID: int, body: dict):
    try:
        print(body.get('canSubmit'))
        change_submission_cansubmit(assignmentID, studentID, body.get('canSubmit'))
        return {"message": "Submission CanSubmit updated successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
    
@app.put("/courseadmin/assignment/{assignmentID}/student/{studentID}/duedate")
async def update_submission_due_date(assignmentID: int, studentID: int, body: dict):
    try:
        change_submission_due_date(assignmentID, studentID, body.get('newDate'))
        return {"message": "Submission Due Date updated successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    
@app.put("/courseadmin/assignment/{assignmentID}/student/{studentID}/closedate")
async def update_submission_close_date(assignmentID: int, studentID: int, body: dict):
    try:
        change_submission_close_data(assignmentID, studentID, body.get('newDate'))
        return {"message": "Submission Close Date updated successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

    

@app.put("/courseadmin/assignment/{assignmentID}/student/{studentID}/status")
async def update_submission_status(assignmentID: int, studentID: int, body: dict):
    try:
        # Extract the status from the request body
        new_status = body.get("status")
        if not new_status:
            raise HTTPException(status_code=400, detail="Status is required")

        # Call the function to update the submission status in the database
        update_submission_status_in_db(assignmentID, studentID, new_status)

        return {"message": "Submission status updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
    



# Returns a student grade for an assignment
@app.get("/student/assignment/grade")
async def load_student_assignment_grade(zid: str, assignment_id: int):
    return student_grade_assignment(zid, assignment_id)

# Returns a student feedback for an assignment
@app.get("/student/assignment/feedback")
async def load_student_assignment_feedback(zid: str, assignment_id: int):
    return student_feedback_assignment(zid, assignment_id)

# Returns all grades of a student in a course
@app.get("/student/course/grades")
async def load_student_course_grades(student_id: str, course_id: int):
    return student_grades_course(student_id, course_id)

# Returns a students total grade for a course
@app.get("/student/course/total")
async def load_student_course_total(student_id: str, course_id: int):
    return student_total_course(student_id, course_id)

######################### Login, Logout, Password #########################

# response: Response is part of fastapi http only implementation
@app.post("/login")
async def login(response: Response, form_data: LoginForm):
    # print(form_data) # for debugging purposes
    username = form_data.zid
    password = form_data.password
    # Retrieves the zid, role, email, name, stores in result
    result = verify_credentials(username, password)
    print(f"{result}")
    if result == None:
        raise HTTPException(status_code=400, detail="Invalid username or password")

    access_token = create_access_token(data={"sub": username, "role": result})
    # HttpOnly cookie to store token, safer practice
    # IMPORTANT!!
    # Local development, set Secure=False, (always), Samesite="Lax"
    # if not set as such, token will not be sent through the requests, but appear in browser
    # check Application tab on inspect element, "token" exists, but NOT on Network
    # make sure all authentication routes that uses cookies
    # use withCredentials: true !!

    # HTTPS, over different domains: Secure=True, Samesite="None"
    response.set_cookie(key="token", value=access_token, httponly=True, secure=False, samesite="Lax")
    return result

# Handles password reset requests by verifying the user's email and 
# sending a password reset code if the account exists
@app.post("/password-reset")
async def password_reset(request: PasswordResetRequest):
    account_exists = verify_email(request.email)
    if account_exists:
        get_code_send_email(request.email)

# Checks if there is a matching email and reset code pair in the database
# Returns boolean (True if there is, False if there isn't)
@app.get("/check-password-reset-code")
async def check_password_reset_code(email: str, code : str):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT * FROM ResetCodes 
            WHERE Email = %s AND Code = %s
        """, (email, code))
        row = cur.fetchone()
        if row:
            return True
        else:
            return False
    finally:
        conn.close()

@app.post("/reset-password")
async def reset_password(request: ResetPasswordRequest):
    reset_password_query(request.email, request.password)

@app.post("/logout")
async def logout(response: Response):
    response.delete_cookie("token")
    return {"message": "Successfully logged out"}


@app.get("/count")
async def counting(zid: str, assignid: int):
    count = stu_count_submissions(zid, assignid)
    return count

@app.post("/student/{studentZID}/assignments/{assignmentID}/upload")
async def upload_assignment(studentZID: str, assignmentID: int, zip: UploadFile = File(...)):
    assignment_dir = get_student_ass_path(studentZID, assignmentID)
    
    if not os.path.exists(assignment_dir):
        print(f'Path not found: {assignment_dir}')
        return

    
    # Create a new folder for the submission in the assignment directory
    submission = "sub_" + str(stu_count_submissions(studentZID, assignmentID)) + ".zip"
    submission_path = os.path.join(assignment_dir, submission)


    print(f'{assignment_dir}/{studentZID}/{zip}\n\n\n\n\n')

    try:
        with open(submission_path, 'wb') as location:
            shutil.copyfileobj(zip.file, location)

        submission_id = stu_add_submission(studentZID, assignmentID, str(submission_path))
        return submission_id
    
    except zipfile.BadZipFile:
        raise HTTPException(status_code=400, detail="Invalid ZIP file")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Server error: {str(e)}")
    
# Returns a list of files inside of the zipped submission file
@app.get("/student/assignments/submissions/{file_id}")
async def load_student_submission(file_id: int):
    file_path = stu_get_submission_file_path(file_id)
    if file_path and zipfile.is_zipfile(file_path):
        with zipfile.ZipFile(file_path, 'r') as zip_ref:
            file_list = zip_ref.namelist()
        return JSONResponse({"files": file_list})
    else:
        return JSONResponse({"error": "File not found"}, status_code=404)

# Returns the content of a specific file inside the zip submission

@app.get("/student/assignments/submissions/{file_id}/{filename}")
async def load_submission_file(file_id: int, filename: str):
    file_path = stu_get_submission_file_path(file_id)
    if file_path and zipfile.is_zipfile(file_path):
        with zipfile.ZipFile(file_path, 'r') as zip_ref:
            try:
                with zip_ref.open(filename) as file:
                    file_content = file.read()
                    
                    # Determine the content type based on the file extension
                    content_type, _ = mimetypes.guess_type(filename)
                    if content_type is None:
                        content_type = 'application/octet-stream'
                    
                    return Response(content=file_content, media_type=content_type)
            except KeyError:
                return JSONResponse({"error": "File not found in zip"}, status_code=404)
    else:
        return JSONResponse({"error": "File not found"}, status_code=404)

# Get detailed submission data with files for a specific assignment
@app.get("/student/{student_zid}/assignments/{assignment_id}/detailed_submissions")
async def get_detailed_student_submission(student_zid: str, assignment_id: int):
    submissions = stu_get_detailed_submission(student_zid, assignment_id)
    return submissions

@app.get("/student/{student_zid}/assignments/{assignment_id}/can_submit")
async def get_student_submissin_permissions(student_zid: str, assignment_id: int):
    can_submit = stu_get_submissin_permissions(student_zid, assignment_id)
    return can_submit 

@app.get("/student/assignments/{assignment_id}/feedback_visible")
async def get_ass_feedback_permissions(assignment_id: int):
    feedback_visible = stu_get_ass_feedback_perm(assignment_id)
    return feedback_visible 




@app.get("/student/assignments/submissions/{submission_id}/{filename}")
async def load_submission_file(submission_id: int, filename: str):
    # Get directory path of the zip file
    dir_path = stu_get_submission_path(submission_id)
    if not dir_path or not os.path.isfile(dir_path):
        return JSONResponse({"error": "Zip file not found"}, status_code=404)

    # Try to open the zip file and retrieve the specified file content
    try:
        with zipfile.ZipFile(dir_path, 'r') as zip_ref:
            # Log contents of the zip file to confirm the correct file path
            zip_contents = zip_ref.namelist()
            print(f"Contents of the zip file: {zip_contents}")
            
            if filename not in zip_contents:
                return JSONResponse({"error": f"File '{filename}' not found in zip"}, status_code=404)

            # Retrieve the file content
            with zip_ref.open(filename) as file:
                file_content = file.read().decode("utf-8")
                return JSONResponse({"content": file_content})
    except zipfile.BadZipFile:
        return JSONResponse({"error": "Invalid zip file format"}, status_code=400)
    except Exception as e:
        return JSONResponse({"error": f"An error occurred: {str(e)}"}, status_code=500)

# get_db() = Dependency injection method, 
# centralized db connection method
# but needs to update every endpoints to pass in db=Depends(get_db)
# and also pass db in the function call
# eg. 

# @app.get("/student/{term_id}/courses")
# async def load_select_term(request: Request, term_id: int, db=Depends(get_db)):
# ...
# return stu_course_from_term(db, zid, term_id)

# also on the db query functions
# def stu_course_from_term(db, zid, term_id):
#   try:
#     cur = db.cursor()

###########################Dependency Injection#####################
# def get_db():
#     conn = get_conn()
#     if conn is None:
#         raise HTTPException(status_code=500, detail="Database connection error")
#     try:
#         yield conn
#     finally:
#         conn.close()
######################################################################

# @app.exception_handler(Exception)
# async def general_exception_handler(request, exc):
#     return JSONResponse(
#         status_code=500,
#         content={"detail": "Internal Server Error"},
#         headers={"Access-Control-Allow-Origin": "http://localhost:3000"}
#     )

# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     connect_to_db()
#     yield
#     close_connection()




#######
# # Returns a list of files inside of the zipped submission file
# @app.get("/student/assignments/submissions/{submission_id}")
# async def load_student_submission(submission_id: int):
#     path = stu_get_submission_path(submission_id)
#     print(f"path: {path}")
#     with zipfile.ZipFile(path, 'r') as zip_ref:
#         file_list = zip_ref.namelist()
#     return JSONResponse({"files": file_list})

# @app.get("/student/assignments/submissions/{submission_id}/{filename}")
# async def load_submission_file(submission_id: int, filename: str):
#     dir_path = stu_get_submission_path(submission_id)
#     file_path = os.path.join(dir_path, filename)
#     with zipfile.ZipFile(dir_path, 'r') as zip_ref:
#         with zip_ref.open(filename) as file:
#             return file.read().decode("utf-8")
        
@app.get("/admin/get-all-course-admin")
async def get_all_course_admin():
    #return get_course_admin_zid_name()
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT CourseAdminZID AS zid, CourseAdminName AS name
            FROM CourseAdmin;
        """)
        rows = cur.fetchall()
        users = [{"zid": row[0], "name": row[1]} for row in rows]
        cur.close()
        return users
    finally:
        conn.close()


@app.get("/admin/get-all-students")
async def get_all_students():
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT StudentZID AS zid, StudentName AS name
            FROM Students;
        """)
        rows = cur.fetchall()
        users = [{"zid": row[0], "name": row[1]} for row in rows]
        cur.close()
        return users
    finally:
        conn.close()

@app.get("/admin/get-all-tutors")
async def get_all_students():
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT TutorZID AS zid, TutorName AS name
            FROM Tutors;
        """)
        rows = cur.fetchall()
        users = [{"zid": row[0], "name": row[1]} for row in rows]
        cur.close()
        return users
    finally:
        conn.close()

@app.get("/studentid_from_zid/{zid}")
async def studentid_from_zid(zid: str):
    return {"studentId": stu_get_id(zid)}