# This runs within the container to compare files
import os
import zipfile
import subprocess
import pandas as pd
import shutil
import csv
import difflib
import sys # for testing using arguments



'''
/
├── app
│   ├── automark_run.py            # Autograding script
│   ├── submission.zip            # Code needed to run the assignment
│   └── docker_script.py          # Script to execute inside the container
├   └── assignment
│       └── <assignment_files>         # Assignment-specific files, e.g., test cases, configs
|   └── submission_container           # Directory for specific submission ZIP or files
|       └── <unzipped files>           # Copied submission for this run

/app/
├── assignment/
│   ├── input/
│   ├── output/
│   └── testcase_run.csv
├── submissions/
│   └── TESTER1234-49/
│       └── z5312496/
│           └── wdqw.zip
├── docker_script.py


'''

def run():
    # Retrieve environment variables
    assignment_id = os.environ.get('ASSIGNMENT_ID')  # e.g., TESTER1234-49
    zip_name = os.environ.get('SUBMISSION_ZIP')  # e.g., submissions/TESTER1234-49/z5312496/wdqw.zip
    zid = os.environ.get('ZID')  # e.g., z5312496

    if not assignment_id or not zip_name or not zid:
        raise ValueError("Environment variables ASSIGNMENT_ID, SUBMISSION_ZIP, and ZID must be set.")

    # Paths
    zip_location = f"/app/{zip_name}"  # Full path to the ZIP file
    submission_container = "/app/submission_container/"
    assignment_folder = "/app/assignment/"
    student_directory = f"/app/submissions/{assignment_id}/{zid}"
    output_path = os.path.join(student_directory, "automark/")  # Save results and outputs here

    print(f"Processing submission: {zip_location}")
    print(f"Saving outputs to: {output_path}")

    # Validate paths
    if not os.path.exists(zip_location):
        raise FileNotFoundError(f"Submission zip file not found: {zip_location}")
    if not os.path.exists(assignment_folder):
        raise FileNotFoundError(f"Assignment folder not found: {assignment_folder}")

    # Unzip student submission
    unzip(zip_location, output_path)

    # Ensure the output directory exists
    os.makedirs(output_path, exist_ok=True)

    # Load test cases
    testcase_command_path = os.path.join(assignment_folder, "testcase_run.csv")
    if not os.path.exists(testcase_command_path):
        raise FileNotFoundError(f"Testcase command file not found: {testcase_command_path}")
    df = pd.read_csv(testcase_command_path)

    # Process test cases
    pass_fail_tracker = {}
    automark_score = 0
    testcase_inputs_folder = os.path.join(assignment_folder, "input")
    testcase_outputs_folder = os.path.join(assignment_folder, "output")

    for testcase in os.listdir(testcase_inputs_folder):
        specific_testcase_files = os.path.join(testcase_inputs_folder, testcase)
        copy_files(specific_testcase_files, output_path)

        command = df[df['testcase_name'] == testcase]['run_using'].values[0]
        run_commandline(command, output_path)

        expected_output = os.path.join(testcase_outputs_folder, testcase)
        student_testcase_output = os.path.join(output_path, testcase)

        if compare_files(expected_output, output_path, student_testcase_output):
            pass_fail_tracker[testcase] = "pass"
            automark_score += 1
        else:
            pass_fail_tracker[testcase] = "fail"

    # Save the results
    pass_fail_tracker["final_mark"] = automark_score
    save_pass_fail_tracker(pass_fail_tracker, output_path)

    print(f"Finished processing {zip_location}. Results saved to {output_path}/results.csv")

# Unzips submission into new 'submission_container' directory
def unzip(zip_location, target_location):
    os.makedirs(target_location, exist_ok=True)
    
    with zipfile.ZipFile(zip_location, 'r') as zip_ref:
        zip_ref.extractall(target_location)
    
    # possibly unessacary if file.zip/submissionfile(s) is standard across all submissions
    determine_or_move_source(target_location)
    print('Sucessful unzip')

# Handle cases where the zip extracts to either file.zip/submissionfile(s) or 
# file.zip/foldername/submissionfile(s). If file.zip/foldername/submissionfile(s), 
# move submissionfile(s) up one level.
def determine_or_move_source(target_location):
    extracted_items = os.listdir(target_location)
    if len(extracted_items) == 1:
        inside_folder = os.path.join(target_location, extracted_items[0])
        
        if os.path.isdir(inside_folder):
            for file in os.listdir(inside_folder):
                shutil.move(os.path.join(inside_folder, file), target_location) # do this recursively
                
            os.rmdir(inside_folder) # Remove the now-empty directory

# copies files within source_directory into target_directory
def copy_files(source_directory, target_directory) :
    if os.path.isdir(source_directory):
        for file in os.listdir(source_directory) :
            # do this recursively
            shutil.copy(os.path.join(source_directory, file), os.path.join(target_directory, file))

        

# Removes 'submission_container' directory and its contents
def remove_unzipped(target_location):
    if os.path.exists(target_location):
        shutil.rmtree(target_location)

# Executes a command line instruction and saves the terminal output
def run_commandline(command, submission_container_path):
    global assignment_id
    print(f"Running command: {command}")
    try:
        # Run the command and capture the output
        result = subprocess.run(command, shell=True, check=True, text=True, capture_output=True, cwd=submission_container_path) 
        print(f"Command output: {result.stdout}")
        
        # Save the terminal output to the specified file
        save_terminal(submission_container_path, result.stdout)

    except subprocess.CalledProcessError as e:
        # Capture and save any error output from the command
        print(f"Command failed with error: {e.stderr}")
        save_terminal(submission_container_path, f"Error details: {e.stderr}")
        return

# Saves any terminal results to terminal_output.txt
def save_terminal(output_path, output):
    os.makedirs(output_path, exist_ok=True)  # Ensure the directory exists
    save_output_path = os.path.join(output_path, 'terminal.txt')

    # Write output to terminal.txt
    with open(save_output_path, 'w') as f:
        f.write(output)
    
    # Debugging confirmation

# saves any type of file generated by student submission into permanent storage
def save_file(output_path, file):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    if os.path.exists(output_path):
        os.remove(output_path)

    if os.path.exists(file):
        shutil.move(file, output_path)

# currently ignores whitespace
# compares terminal output with input
def compare_files(expected_outputs_path, submission_container_path, output_path):
    for output_file in os.listdir(expected_outputs_path) :
        expected_output = os.path.join(expected_outputs_path, output_file)
        equivalent_file = os.path.join(submission_container_path, output_file)
        save_path = os.path.join(output_path, output_file)
        if not os.path.exists(expected_output) : print("wrong path or no output behaviour defined")
        if not os.path.exists(equivalent_file) : print("wrong path or no file of that name generated:", output_file)
        if os.path.exists(expected_output) and os.path.exists(equivalent_file):
            # compare
            with open(expected_output, 'r') as file1, open(equivalent_file, 'r') as file2:
                expected_output_lines = [line.strip() for line in file1]
                student_output_lines = [line.strip() for line in file2]

            # save output
            save_file(save_path, equivalent_file)

            if expected_output_lines == student_output_lines:
                continue
        print(f"failed at : {expected_output}")
        return False
    return True

assignment_id = os.getenv('ASSIGNMENT_ID')
zip_name = os.getenv('SUBMISSION_ZIP')

def save_pass_fail_tracker(pass_fail_tracker, output_path):    
    csv_path = os.path.join(output_path, "results.csv")
    with open(csv_path, 'w') as csv_file:
        writer = csv.writer(csv_file)
        for key, value in pass_fail_tracker.items():
            writer.writerow([key, value])

run()