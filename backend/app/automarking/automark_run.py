import os
import subprocess
import sys # for testing using arguments
import shutil
from core.submissions import *

def run():
    global assignment_name
    submission_box_path = f'automarking/submissions/{assignment_name}'
    save_path = f'automarking/submissions/{assignment_name}'
    #subprocess.run(["ls"], check=True) # figure out which directory file is running from

    # if previous submission output exists, remove and reinitialise
    # check to ensure you have a save path correctly set up before creating and deleting folders
    # if os.path.exists(f'automarking/temporary_submission_output/'):
    #     if os.path.exists(save_path):
    #         shutil.rmtree(save_path)
    #     os.makedirs(save_path, exist_ok=True)

    print(os.listdir(submission_box_path))

    for studentZID in os.listdir(submission_box_path):

        current_student_path = os.path.join(save_path, studentZID)
        print(current_student_path)

        latest_submission_path = get_latest_submission_file(current_student_path)

        if not latest_submission_path:
            continue

        latest_submission = file_name = os.path.basename(latest_submission_path)

        if current_student_path.endswith('csv'):
            continue


        # for latest_submission in os.listdir(current_student_path):

            # ensure submission is in a zip file
        if not latest_submission.endswith('.zip') or len(os.listdir(current_student_path)) == 0:
            continue
        # if (latest_submission != 'sub_1.zip') : return # used for testing particular file
        submission_save_path = os.path.join(current_student_path, latest_submission)

        print(submission_save_path)
        print(latest_submission)
        # build isolated environment for submission
        buildContainer(assignment_name, latest_submission, studentZID)
        runContainer()
        if os.path.exists(current_student_path):
            saveContainerOutput(assignment_name,studentZID)
        closeContainer()

# builds isolated container where submissions are unzipped and run
def buildContainer(assignment_name, zip_name, studentZID):
    command = [
        "docker", "build",
        "--build-arg", f"assignmentid={assignment_name}",
        "--build-arg", f"zip_name={zip_name}",
        "--build-arg", f"studentZID={studentZID}",
        "-t", "isolated_container",
        "./automarking"
    ]

    try:
        subprocess.run(command, check=True)
        print("Docker image built successfully.")
    except subprocess.CalledProcessError as e:
        print(f"An error occurred: {e}")

def runContainer():
    command = [
        "docker", "run",
        "--name", "isolated_container",
        "isolated_container"
    ]
    try:
        subprocess.run(command, check=True)
        print("Docker run successfully.")
    except subprocess.CalledProcessError as e:
        print(f"An error occurred: {e}")

def saveContainerOutput(assignemtID, studentZID): # this command may be wrong depending on OS used
# Define the source path in the container and destination on the host
    container_output_path = f"/app/submissions/{assignemtID}/{studentZID}/automark/"
    save_path = os.path.join(os.getcwd(), f"automarking/submissions/{assignemtID}/{studentZID}/automark/")
    
    print(f"Copying container output from: {container_output_path} to {save_path}")

    # Ensure the destination directory exists
    os.makedirs(save_path, exist_ok=True)

    # Use docker cp to copy the results
    command = [
        "docker", "cp",
        f"isolated_container:{container_output_path}.", save_path
    ]
    try:
        subprocess.run(command, check=True)
        print(f"Output has been saved to {save_path}.")
    except subprocess.CalledProcessError as e:
        print(f"An error occurred while copying container output: {e}")

def closeContainer():
    command = [
        "docker", "rm",
        "isolated_container"
    ]
    try:
        subprocess.run(command, check=True)
        print("Docker has been closed.")
    except subprocess.CalledProcessError as e:
        print(f"An error occurred: {e}")

assignment_name = sys.argv[1]
run()
