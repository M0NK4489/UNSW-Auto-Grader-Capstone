from datetime import date
from database.db_connection import get_conn
import psycopg2

# returns the current active teaching periods
def get_current_terms():
    try: 
        today = date.today()
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT *
            FROM Terms
            WHERE TermStart <= %s
            AND TermEnd >= %s
        """, (today, today))
        terms = cur.fetchall()
        return terms
    finally:
        conn.close()

# return current terms, updated with dictionaries
def get_current_term_detail():
    try: 
        today = date.today()
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT *
            FROM Terms
            WHERE TermStart <= %s
            AND TermEnd >= %s
        """, (today, today))
        terms = cur.fetchall()

        if terms:
            current_term = terms[0]
            current_term_details = {
                "termId": current_term[0],
                "termName": current_term[1],
            }
            return current_term_details 
        else: 
            return None
    finally:
        conn.close()


# returns the current active teaching periods
def get_term_name(TermID):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT TermName
            FROM Terms
            WHERE TermID == %s
        """, (TermID,))
        terms = cur.fetchall()
        return terms[0] if terms else None
    finally:
        conn.close()

# returns all teaching periods
def get_all_terms():
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT *
            FROM Terms
        """)
        terms = cur.fetchall()
        return terms
    finally:
        conn.close()

# return all terms, updated with dictionaries if needed
def get_all_terms_detail():
    try: 
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT *
            FROM Terms
        """)
        terms = cur.fetchall()

        if terms:
            term_list = [
                {
                    "termId": term[0],
                    "termName": term[1],
                    "termStart": term[2],
                    "termEnd": term[3],
                    "termYear": term[4],
                }
                for term in terms
            ]
            return term_list
        else: 
            return None
    finally:
        conn.close()

# creates a new teaching period with a given name that runs between the start and end date
# returns a term ID
def create_new_term(name, start, end, year):
    try:
        conn = get_conn()
        cur = conn.cursor()

        # Generate a new TermID by selecting the maximum current TermID
        cur.execute("SELECT MAX(TermID) FROM Terms")
        max_term_id = cur.fetchone()[0]
        new_term_id = (max_term_id + 1) if max_term_id else 1

        cur.execute("""
            INSERT INTO Terms (TermID, TermName, TermStart, TermEnd, TermYear)
            VALUES (%s, %s, %s, %s, %s)
            """, (new_term_id, name, start, end, year))
        conn.commit()
        return new_term_id
    finally:
        conn.close()

def zid_get_terms(zid):
    try:
        conn = get_conn()
        cur = conn.cursor()
        return 1; 
    finally:
        conn.close()

def delete_term_from_db(term_id):
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("DELETE FROM Terms WHERE TermID = %s", (term_id,))
        conn.commit()
    finally:
        conn.close()