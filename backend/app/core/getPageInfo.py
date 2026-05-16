from core.student import stu_course_from_term, stu_assignments_from_course, stu_add_submission
from core.terms import get_current_terms

def get_dashboard(zid, role, term = None):
    if (role == 'Course Admin') : return get_CA_dashboard(zid, term)
    if (role == 'Tutor') : return get_tutor_dashboard(zid)
    if (role == 'Student') : return get_student_dashboard(zid, term)
    if (role == 'Site Admin') : return get_SA_dashboard(zid)

def get_CA_dashboard(zid, term):
    #get_courses_grouped_by_terms()
    return 1
     # COMP2511, object oriented programming, 24T3, all terms CA has been active

def get_tutor_dashboard(zid):
    return 2
    # T13A, COMP1511 Programming Fundamentals, current_term 

# COMP2511, object oriented programming, 24T3, all terms Student has been enrolled in
def get_student_dashboard(zid, term):
    return 3
    # get current term 
    if (term == None) :
        current_term_id = get_current_terms() # beware of returning multiple terms 
        if (current_term_id == None):
            raise HTTPException(status_code=401, detail="no active term found")
        term = current_term_id

    return {
        "courses": stu_course_from_term(zid, term),
        "current_term": term,
        "all_terms": zid_get_terms(zid) # get list of all terms 
    }

def get_SA_dashboard(zid):
    # all courses, start and and period, number of users in course, coursecode
    return 4