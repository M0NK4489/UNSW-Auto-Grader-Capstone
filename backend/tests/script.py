import requests

# First, log in to your app and obtain the cookie
login_url = "http://localhost:8000/login"  # Replace with your actual login URL
cookie_test_url = "http://localhost:8000/cookieinfo"  # Replace with your actual cookie endpoint

login_payload = {"zid": "z1234570", "password": "studentpass4"}
response = requests.post(login_url, json=login_payload) # this sets a cookie


cookies = response.cookies.get("token")
cookie_response = requests.get(cookie_test_url, cookies={"cookie": cookies})
print(response.json().get("zid"))