from datetime import datetime
import asyncio
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
import psycopg2
from database.db_connection import *
from core.student import *
from core.assignments import *
from datetime import date
import traceback


async def check_assignment_start():
    conn = None
    try:
        conn = await get_async_conn()


        rows = await conn.fetch("""
        SELECT AssignmentID, NOW()
        FROM Assignments
        WHERE AssignmentStart <= NOW() AND SubmissionCloseDate >= NOW() AND CanSubmit = FALSE AND isVisible = FALSE
        """)

        for row in rows:
            release_assignment(row['assignmentid'])

    except Exception as e:
        print(f"Error checking assignment dates: {e}")
        traceback.print_exc()

    finally:
        if conn:
            await conn.close()


async def check_assignment_end():
    conn = None
    try:
        conn = await get_async_conn()

        current_time = datetime.now()
        rows = await conn.fetch("""
        SELECT AssignmentID, CanSubmit
        FROM Assignments
        WHERE AssignmentStart <= NOW() AND SubmissionCloseDate <= NOW() AND CanSubmit = TRUE
        """)

        for row in rows:
            close_assignment(row['assignmentid'], True)

    except Exception as e:
        print(f"Error checking assignment dates: {e}")
        traceback.print_exc()

    finally:
        if conn:
            await conn.close()



        

def release_assignment(assignmentID):
    print(f"Releasing Assignment: {assignmentID}")
    update_assignment_visibility(True, assignmentID)
    update_assignment_cansubmit(True, assignmentID)

def close_assignment(assignmentID, ELS):
    print(f"Closing Submissions for Assignment: {assignmentID}")
    update_assignment_cansubmit(False, assignmentID, ELS)

    

