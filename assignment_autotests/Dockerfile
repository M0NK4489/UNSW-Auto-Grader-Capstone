# Stage 1: Build the base environment with all required languages
FROM ubuntu:latest AS baseimage

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && \
    apt-get install -y \
    python3 python3-pip \
    #default-jdk \
    #nodejs npm \
    #gcc \
    g++ && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

RUN apt-get update && apt-get install -y python3-pandas

WORKDIR /app

# Stage 2: Assignment-specific setup
FROM baseimage as assignment_setup

WORKDIR /app

ARG assignmentid

# Copy assignment files and setup for autograding
COPY ${assignmentid} assignment/
COPY docker_script.py /app/


# Stage 3 : Create isolated container to run each submission
FROM assignment_setup as isolatedimage
WORKDIR /app

ARG zip_name
COPY temporary_submission_box/${assignmentid}_submissions/${zip_name} /app/

ENV ASSIGNMENT_ID=${assignmentid}
ENV SUBMISSION_ZIP=${zip_name}

CMD ["python3", "docker_script.py"]
#CMD ["ls", "-R", "/app"]





# ├── app
# │   ├── automark_run.py            # Autograding script
# │   ├── submission.zip            # Code needed to run the assignment
# │   └── docker_script.py          # Script to execute inside the container
# ├   └── assignment
# │       └── <assignment_files>         # Assignment-specific files, e.g., test cases, configs
# |   └── submission_container           # Directory for specific submission ZIP or files
# |       └── <unzipped files>           # Copied submission for this run