import pytest
import psycopg2

from fastapi.testclient import TestClient
from backend.server import app  # Assuming your FastAPI app is in a file named myapp.py
from database.db_connection import connect_to_db, close_connection

client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def setup_and_teardown_db():
    connect_to_db()

#  ========== tests begin here ===============
#  tests functions need to start with test_

def test_startup():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Hello, World!"}

def test_login_success():
    valid_credentials = {"zid": "z1234570", "password": "studentpass4"}

    response = client.post("/login", json=valid_credentials)
    assert response.status_code == 200
    assert "token" in response.cookies
    assert response.cookies["token"] != ""

def test_login_not_real():
    invalid_credentials = {"zid": "help", "password": "me"}

    response = client.post("/login", json=invalid_credentials)
    assert response.status_code == 400
    assert response.json() == {"detail": "Invalid username or password"}


def test_get_value_from_cookie():
    # login
    valid_credentials = {"zid": "z1234570", "password": "studentpass4"}
    response = client.post("/login", json=valid_credentials)
    assert response.status_code == 200
    assert "token" in response.cookies

    cookie_value = response.cookies.get("token")
    response = client.get("/cookie", cookies={"cookie": cookie_value})
    assert response.status_code == 200
    assert response.json().get("cookie_value") == cookie_value

def test_cookie_info():
    # login
    valid_credentials = {"zid": "z1234570", "password": "studentpass4"}
    response = client.post("/login", json=valid_credentials)
    assert response.status_code == 200
    assert "token" in response.cookies

    cookie_value = response.cookies.get("token")
    response = client.get("/cookieinfo", cookies={"cookie": cookie_value})
    assert response.status_code == 200
    assert response.json().get("zid") == "z1234570"

'''
def test_student_get_current_term_courses():
    # login
    valid_credentials = {"zid": "z1234570", "password": "studentpass4"}
    response = client.post("/login", json=valid_credentials)
    assert response.status_code == 200
    assert "token" in response.cookies

    cookie_value = response.cookies.get("token")
    response = client.get("/dashboard", cookies={"cookie": cookie_value})
    assert response.status_code == 200
    # TODO
    assert response.json().get("courses") == "z1234570"
'''

'''
def test_student_custom_term_courses():
    assert 1 == 1

def test_lecturer_get_courses():
    assert 1 == 1

def test_student_get_assignments():
    assert 1 == 1

def test_get_current_term_student_enrolled_in():
    assert 1 == 1

def test_get_current_term_student_enrolled_in():
    assert 1 == 1
'''
    
close_connection()