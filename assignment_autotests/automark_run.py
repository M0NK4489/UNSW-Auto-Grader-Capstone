import os
import subprocess
import sys # for testing using arguments
import shutil

def run():
    global assignment_id
    submission_box_path = f'./temporary_submission_box/{assignment_id}_submissions'
    save_path = f'./temporary_submission_output/{assignment_id}'

    # if previous submission output exists, remove and reinitialise
    # check to ensure you have a save path correctly set up before creating and deleting folders
    if os.path.exists(f'./temporary_submission_output/'):
        if os.path.exists(save_path):
            shutil.rmtree(save_path)
        os.makedirs(save_path, exist_ok=True)

    for latest_submission in os.listdir(submission_box_path):
        # if (latest_submission != 'a2_sub1.zip') : return // used for testing particular file
        # ensure submission is in a zip file
        if not latest_submission.endswith('.zip'):
            continue
        submission_save_path = os.path.join(save_path, latest_submission)
        
        # build isolated environment for submission
        buildContainer(assignment_id, latest_submission)
        runContainer()
        if os.path.exists(save_path):
            saveContainerOutput(submission_save_path)
        closeContainer()

# builds isolated container where submissions are unzipped and run
def buildContainer(assignment_id, zip_name):
    command = [
        "docker", "build",
        "--build-arg", f"assignmentid={assignment_id}",
        "--build-arg", f"zip_name={zip_name}",
        "-t", "isolated_container",
        "."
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

def saveContainerOutput(save_path): # this command may be wrong depending on OS used
    save_path = os.path.join(os.getcwd(), save_path)
    print("save path:", save_path)
    command = [
        "docker", "cp",
        "isolated_container:/app/output/.", save_path
    ]
    try:
        subprocess.run(command, check=True)
        print(f"Output has been saved to {save_path}.")
    except subprocess.CalledProcessError as e:
        print(f"An error occurred: {e}")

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

assignment_id = sys.argv[1]
run()
