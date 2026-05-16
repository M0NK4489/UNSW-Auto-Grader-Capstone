from database.db_connection import get_conn
from fastapi import HTTPException
import secrets
from jose import jwt # JWTError, 
from datetime import timedelta, datetime
import smtplib
import string

SECRET_KEY = "comprats"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# LOGIN FUNCTIONS

'''
Verifies the login credentials for an account.

Returns:
    None, if zID and password pair does not exist
    dict: A dictionary containing user data with the following keys:
    - zid (int): The user's zID
    - role (str): The user's role
    - roles (dict of bool): All of the user's roles
    - name (str): The user's full name
    - email (str): The user's email
'''
def verify_credentials(username, password):
    try:
        conn = get_conn()
        cur = conn.cursor()
        print(username)
        print(password)
        query = """
            SELECT SiteAdminZID AS username, 'Site Admin' AS role, SiteAdminName AS name, SiteAdminEmail AS email, SiteAdminID as id FROM SiteAdmin
            WHERE SiteAdminZID = %s AND SiteAdminPassword = %s
            UNION ALL
            SELECT CourseAdminZID AS username, 'Course Admin' AS role, CourseAdminName AS name, CourseAdminEmail AS email, CourseAdminID as id FROM CourseAdmin
            WHERE CourseAdminZID = %s AND CourseAdminPassword = %s
            UNION ALL
            SELECT TutorZID AS username, 'Tutor' AS role, TutorName AS name, TutorEmail AS email, TutorID as id FROM Tutors
            WHERE TutorZID = %s AND TutorPassword = %s
            UNION ALL
            SELECT StudentZID AS username, 'Student' AS role, StudentName AS name, StudentEmail AS email, StudentID AS id FROM Students 
            WHERE StudentZID = %s AND StudentPassword = %s
        """
        parameters = (username, password) * 4
        cur.execute(query, parameters)
        rows = cur.fetchall()
        print(rows)
        if not rows:
            return None
        
        user_data = rows[0]
        return {
            "zid": user_data[0],
            "role": user_data[1],
            "roles": get_roles(rows),
            "name": user_data[2],
            "email": user_data[3],
            "id": user_data[4]
        }
    except Exception as e:
        print(f"Exception: {e}")
        raise HTTPException(status_code=500, detail="Internal Server Error")
    finally:
        conn.close()


'''
Returns a dictionary of booleans with a key from each possible role 
'''
def get_roles(rows):
    roles = {
        "Course Admin": False,
        "Tutor": False,
        "Student": False,
        "Site Admin": False
    }
    

    for row in rows: #  row['role'] =  row[1]
        if row[1] == 'Course Admin': roles["Course Admin"] = True
        if row[1] == 'Tutor': roles["Tutor"] = True
        if row[1] == 'Student': roles["Student"] = True
        if row[1] == 'Site Admin': roles["Site Admin"] = True

    return roles

def create_session_id():
    return secrets.token_hex(16)

def create_access_token(data: dict):
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = data.copy()
    expire = datetime.utcnow() + access_token_expires
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# Specify only token, since there are adminer keys too
def decode_cookie(token):
    try:
        decoded_token = jwt.decode(token, SECRET_KEY, algorithms=ALGORITHM)
        return decoded_token["sub"], decoded_token["role"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

'''

def create_cookie_value(username, isrole):
    cookie_data = {
        "session_id": create_session_id(),
        "zid": username,
        "CourseAdmin": isrole["CourseAdmin"],
        "Tutor": isrole["Tutor"],
        "Student": isrole["Student"],
        "SiteAdmin": isrole["SiteAdmin"],
    }
    return json.dumps(cookie_data)

def get_cookie():
    return secrets.token_hex(16)

def delete_cookie():
    return secrets.token_hex(16)

'''

# PASSWORD RESET FUNCTIONS

'''
Checks if an account with a particular email exists in the database

Returns:
    True, if email is found
    False, if email is not found
'''
def verify_email(email):
    try: 
        conn = get_conn()
        cur = conn.cursor()
        query = """
            SELECT CourseAdminEmail AS email FROM CourseAdmin WHERE CourseAdminEmail = %s
            UNION ALL
            SELECT TutorEmail AS email FROM Tutors WHERE TutorEmail = %s
            UNION ALL
            SELECT StudentEmail AS email FROM Students WHERE StudentEmail = %s
            UNION ALL
            SELECT SiteAdminEmail AS email FROM SiteAdmin WHERE SiteAdminEmail = %s
        """
        parameters = (email,) * 4
        cur.execute(query, parameters)
        rows = cur.fetchall()
        if rows:
            return True
        else:
            return False
    finally:
        conn.close()

'''
Sends email with reset code and updates the database with the email and code pairing
'''
def get_code_send_email(receiver_email):
    sender_email = "igive.reset.pw@gmail.com"
    password = "ubrtyahsnnarnncy"
    reset_code = generate_reset_code()

    # outline contents of email
    subject = "igive Password Reset"
    body = f"Your reset code is {reset_code}."
    message = f"Subject: {subject}\n\n{body}"

    # send email
    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.ehlo()
        server.starttls()
        server.ehlo()
        server.login(sender_email, password)
        server.sendmail(sender_email, receiver_email, message)

    try: 
        conn = get_conn()
        cur = conn.cursor()

        # check if the email already exists in the reset code table
        cur.execute("SELECT 1 FROM ResetCodes WHERE Email = %s", (receiver_email,))
        exists = cur.fetchone()

        if exists:
            # update only the reset code
            cur.execute("""
                UPDATE ResetCodes SET Code = %s WHERE Email = %s
                """, (reset_code, receiver_email))
        else:
            # add a new row to the table
            cur.execute("""
                INSERT INTO ResetCodes (Email, Code)
                VALUES (%s, %s)
                """, (receiver_email, reset_code))
        conn.commit()
    finally:
        conn.close()

'''
Generates reset code
'''
# Returns a random string of letters and numbers
def generate_reset_code(length=8):
    characters = string.ascii_letters + string.digits
    reset_code = ''.join(secrets.choice(characters) for _ in range(length))
    return reset_code


'''
Resets password
'''
def reset_password_query(email: str, new_pw: str):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # remove the email and its code from the reset codes table
        # then update the password for each of the role tables
        query_delete = """
            DELETE FROM ResetCodes
            WHERE Email = %s;
        """
        query_update_students = """
            UPDATE Students
            SET StudentPassword = %s
            WHERE StudentEmail = %s;
        """
        query_update_tutors = """
            UPDATE Tutors
            SET TutorPassword = %s
            WHERE TutorEmail = %s;
        """
        query_update_course_admin = """
            UPDATE CourseAdmin
            SET CourseAdminPassword = %s
            WHERE CourseAdminEmail = %s;
        """
        query_update_site_admin = """
            UPDATE SiteAdmin
            SET SiteAdminPassword = %s
            WHERE SiteAdminEmail = %s;
        """

        # Execute the delete query
        cur.execute(query_delete, (email,))
        
        # Execute the update queries for Students, CourseAdmin, and SiteAdmin
        parameters = (new_pw, email)
        cur.execute(query_update_students, parameters)
        cur.execute(query_update_tutors, parameters)
        cur.execute(query_update_course_admin, parameters)
        cur.execute(query_update_site_admin, parameters)

        conn.commit()
    finally:
        conn.close()

