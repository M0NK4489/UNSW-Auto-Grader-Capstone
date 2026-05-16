Overview : The assignment_autotests folder is currently being used to mock autotesting


File structure :
When course admins create a new assignment in a course - a folder is created in assignment_autotests
with the assignment-id as title. Within it contains testcase_run.csv which contains two columns; the first column is the name of the testcase, and the second is command associated with the testcase used to run it.

I have included the spec file to explain the goal of the mock assignment - including what the general expected method of input is and what the program should produce as output.

Within the assignment folder, is also the testcases folder. A new folder with the unique testcase name is automatically created in the inputs and outputs folders when the admin creates a testcase. For every testcase_name folder in the input, there will be a corresponding testcase_name folder in the output.

assignment_folder/
├── testcases/
│   ├── input/
│   │   ├── testcase_name_1/
│   │   │   └── (Optional) input_files_for_testcase_1.txt
│   │   ├── testcase_name_2/
│   │   │   └── (Optional) input_files_for_testcase_2.txt
│   │   └── ... (more test cases)
│   └── output/
│       ├── testcase_name_1/
│       │   └── terminal_output.txt  # expected output for testcase 1
│       ├── testcase_name_2/
│       │   └── terminal_output.txt  # expected output for testcase 2
│       └── ... (more test cases)
└── other_assignment_files/

Assumptions:
    - only one commandline is used to run the program
    - result of a submission outputs to either a file or the terminal
    - all students have their code stored in a file with similar names - eg. main.py
    - it is possible that programs may output to either the terminal or multiple files which we have to compare outputs with

To use:
    change directory to  capstone-project-2024-t3-3900f15acomprats\assignment_autotests
    and run python3 ./automark_run.py {assignment_id}
    so far assignment_ids that are recognised are
    - assignment_2_terminal_output
    - assignment_3_files

How it works :
    Given a folder of submissions - for each submission unzip the file and run the commandline from testcase_run.csv in the directory of the unzipped file. While running submissions against testcases, a score is kept for all files that are the same as the expected output. The terminal output is stored in another folder (currently temporary_submission_output), so that tutors can view the students outputs. These output files are also used to compare against the expected outputs defined in the assignments folder so a mark can be given out

Done:
    - Generalised automark_run.py to work for every file
    - Accepts terminal arguments as input, or useage of files as input
    - Currently compares terminal output, alongside any file outputs produced by the program
    - Creating an actual container or virtual environment to run the submission in

Future goals :
    - linking to frontend/backend and staring marks
    - runtime limits and autotests