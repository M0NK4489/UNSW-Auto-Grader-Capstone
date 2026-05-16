FROM ubuntu:latest AS baseimage

ENV DEBIAN_FRONTEND=noninteractive

# Install required dependencies
RUN apt-get update && \
    apt-get install -y \
    python3 python3-pip \
    g++ \
    libpq-dev \
    build-essential \
    && apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Install pandas
RUN apt-get update && apt-get install -y python3-pandas
RUN pip3 install psycopg2-binary --break-system-packages

WORKDIR /app

# Stage 2: Assignment-specific setup
FROM baseimage as assignment_setup

WORKDIR /app

ARG assignmentid

# Copy assignment-specific files
COPY assignments/${assignmentid} /app/assignment/
COPY docker_script.py /app/

# Stage 3: Create isolated container to process a submission
FROM assignment_setup as isolatedimage

WORKDIR /app

ARG zip_name
ARG studentZID
ARG assignmentid

# Copy the specific submission ZIP file into the container
COPY submissions/${assignmentid}/${studentZID}/${zip_name} /app/submissions/${assignmentid}/${studentZID}/

# Set environment variables for assignment ID, ZIP file, and ZID
ENV ASSIGNMENT_ID=${assignmentid}
ENV SUBMISSION_ZIP=submissions/${assignmentid}/${studentZID}/${zip_name}
ENV ZID=${studentZID}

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
