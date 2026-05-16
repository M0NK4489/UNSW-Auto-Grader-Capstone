import psycopg2

def get_conn():
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="test",
            user="test",
            password="test"
        )
        # print("Successful connection to PostgreSQL Database")
        return conn
    except Exception as e:
        print(f"Error connecting to database: {e}")
        return None