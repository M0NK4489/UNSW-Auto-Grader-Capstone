//Preface:
// all user paths use the same master account, but are treated as separate users 

describe('Happy Paths', () => {
  const zid = 'z0000000';
  const password = '123456';
  const currentTerm = '24T3';
  const courseCode = 'COMP1234';
  const className = 'M09A';

  beforeEach(() => {
    window.cy.visit('localhost:3000');
  });

  it('site admin - setting up terms, courses and classes', () => {

    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(2000);

    //Create an upcoming teaching period (25T0)
    window.cy.get('button[type="term"]').click();
    window.cy.get('input[name="name"]').focus().type("25T0");
    window.cy.get('input[name="periodStart"]').focus().type("2025-01-06");
    window.cy.get('input[name="periodEnd"]').focus().type("2025-02-07");
    window.cy.get('button[type="save"]').click();
    window.cy.wait(1000);
  
    //Add a course to the current teaching period (24T3)
    window.cy.contains(`${currentTerm} Courses`).scrollIntoView().click(); // open the accordion
    window.cy.contains(`${currentTerm} Courses`)
      .siblings() 
      .contains('+ Add Course')
      .click();
    window.cy.get('input[name="CourseName"]').focus().type("My Course");
    window.cy.get('input[name="CourseCode"]').focus().type(courseCode);
    window.cy.get('button[type="save"]').click();
    window.cy.wait(1000);

    //Navigate to edit course users page
    window.cy.contains(`${currentTerm} Courses`).scrollIntoView().click(); // open the accordion
    window.cy.contains(`${currentTerm} Courses`).parent().parent().parent().parent().parent().siblings()
    .within(() => {
      window.cy.contains(courseCode).siblings().find('button').contains('Edit').scrollIntoView().click();
    });
    window.cy.wait(1000);

    //Add a lecturer to the course
    window.cy.get('button[type="addLecturer"]').click();
    window.cy.get('input[name="lecturerSearch"]').focus().type(zid);
    cy.get('input[type="checkbox"]').check();
    window.cy.contains('Save').click();
    window.cy.wait(500);

    //Add class to course
    window.cy.get('button[type="addClass"]').click();
    window.cy.get('input[name="className"]').focus().type(className);
    window.cy.get('button[type="handle-add-class"]').click();
    window.cy.wait(500);

    //Navigate to edit class users page
    window.cy.contains(className).parents('div').first()
    .within(() => {
      window.cy.contains('Edit').click(window);
    });
    window.cy.wait(1000);

    //Add students to the course
    window.cy.get('button[type="addStudent"]').click();
    window.cy.get('input[name="studentSearch"]').focus().type(zid);
    window.cy.get('input[type="checkbox"]').check();
    window.cy.contains('Save').click();
    window.cy.wait(500);

    //Add tutors to the course
    window.cy.get('button[type="addTutor"]').click();
    window.cy.get('input[name="tutorSearch"]').focus().type(zid);
    window.cy.get('input[type="checkbox"]').check();
    window.cy.contains('Save').click();
    window.cy.wait(500);

    //Navigate back to dashboard
    window.cy.contains('Back').click();
    window.cy.contains('Back').click();
  
    //Logout
    window.cy.get('button[type="profile"]').click();
    window.cy.contains('Logout').click();
  })

  it('course admin - setting up assignments and tests', () => {
    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(4000);

    //Navigate to course admin account permissions
    window.cy.contains('Switch Role').click();
    window.cy.get('li').contains('Course Admin').click();

    //Navigate to the course page
    window.cy.get('[name="card-grid"]') .contains(courseCode)
    .closest('.MuiCard-root') // Find the closest parent Card element
    .click();
    window.cy.wait(1000);

    //Add an assignment to a course
    window.cy.contains('+ Add Assignment').click();

    window.cy.get('input[name="title"]').focus().type('Addition');
    window.cy.get('input[name="weighting"]').focus().type(20);
    window.cy.get('input[name="marks-available"]').focus().type(50);
    window.cy.get('input[type="checkbox"]').check();
    window.cy.get('input[name="start-date"]').focus().clear().type('01/12/2024 23:59:59');
    window.cy.get('input[name="due-date"]').focus().clear().type('15/12/2024 23:59:59');
    window.cy.get('input[name="close-date"]').focus().clear().type('20/12/2024 23:59:59');
    window.cy.get('input[name="penalty"]').focus().type(5);

    window.cy.get('button[type="create"]').click();
    window.cy.wait(3000);

    //Edit assignment start date to before current date so it is released to students
    cy.contains('Addition').parents('.MuiBox-root').find('button').contains('Edit').click();
    window.cy.get('input[name="start-date"]').focus().clear().type('17/11/2024 23:59:59');
    window.cy.get('button[type="save"]').click();
    window.cy.wait(10000); // wait 10 seconds for the assignment status to update

    //Add tests to an assignment
    cy.contains('Addition').parents('.MuiBox-root').find('button').contains('Tests').click();
    
    window.cy.contains('Add New Testcase').click();
    window.cy.get('input[name="testcase-name"]').focus().type('Test_1');
    window.cy.get('button[type="add"]').click();
    window.cy.contains('Test_1').click();
    window.cy.wait(1000);

    window.cy.get('input[name="command"]').focus().clear().type('python3 addition.py 3 5');
    cy.contains('Output files').parent().within(() => {
      cy.get('textarea')
        .eq(0) 
        .clear() 
        .type('8'); 
    });

    window.cy.contains('Save Changes').click();
    window.cy.wait(1000);
  })


  it('student - submitting a file to an assignment and viewing submitted file', () => {
    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(4000);

    //Navigate to student account permissions
    window.cy.contains('Switch Role').click();
    window.cy.get('li').contains('Student').click();

    //Navigate to the submission page for the assignment
    cy.contains('Addition - Due:').parent()
      .within(() => {
        cy.contains('View').click();
    });
    window.cy.wait(2000);

    //Upload submission
    cy.contains('Upload File').click();
    window.cy.get('input[name="zip-file-name"]').focus().type("addition");
    cy.get('input[type="file"]').attachFile('addition.py');
    cy.contains('Submit').click();
    window.cy.wait(5000);

    //View Submission
    cy.contains('View Files').click();
    cy.contains('addition.py').click();
    window.cy.wait(500);
  })

  it('course admin - running auto-tests on an assignment', () => {
    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(4000);

    //Navigate to course admin account permissions
    window.cy.contains('Switch Role').click();
    window.cy.get('li').contains('Course Admin').click();

    //Navigate to the course page
    window.cy.get('[name="card-grid"]') .contains(courseCode)
    .closest('.MuiCard-root')
    .click();
    window.cy.wait(500);

    //Navigate to submissions page
    cy.contains('Addition').parents('.MuiBox-root').find('button').contains('Submissions').click();
    window.cy.wait(500);

    //Run auto-tests to auto-mark submissions
    window.cy.contains('Automark').click();
    window.cy.get('button[type="run-tests"]').click();
    window.cy.wait(10000); //AUTOMARK MAY TAKE A LONG TIME, MUST EDIT THIS LINE ACCORDINGLY WHEN RUNNING TESTS
  })
  


  it('tutor - manually marking and giving feedback on a submission', () => {
    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(4000);

    //Navigate to tutor account permissions
    window.cy.contains('Switch Role').click();
    window.cy.get('li').contains('Tutor').click();
    window.cy.wait(500);

    //Navigate to the student's submission for the assignment
    cy.get('.MuiGrid-root')
      .contains('.MuiCard-root', 'M09A')
      .parent()
      .contains(courseCode)
      .click();
    window.cy.contains('View').click();
    window.cy.contains('View Submission').click();
    window.cy.wait(500);

    //View and mark student's submission, update status
    window.cy.contains('View Autotests').click();
    window.cy.contains('Back').click();
    window.cy.contains('Mark Submission').click();
    window.cy.contains('addition.py').click();
    window.cy.get('input[name="total-mark"]').focus().type(50);
    window.cy.get('textarea[name="feedback"]').focus().type("well done!");
    window.cy.get('button[type="finalize-mark"]').click();
    cy.get('#submission-status').click(); // open the dropdown
    cy.get('ul.MuiList-root').contains('feedback').click(); //select feedback
    window.cy.wait(500);
  })

  it('course admin - viewing submission statuses and releasing marks/feedback', () => {
    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(4000);

    //Navigate to course admin account permissions
    window.cy.contains('Switch Role').click();
    window.cy.get('li').contains('Course Admin').click();
    window.cy.wait(500);
  
    //Navigate to the course page
    window.cy.get('[name="card-grid"]') .contains(courseCode)
    .closest('.MuiCard-root')
    .click();
    window.cy.wait(500);

    //Navigate to submissions page
    cy.contains('Addition').parents('.MuiBox-root').find('button').contains('Submissions').click();
    window.cy.wait(500);

    //Release marks/feedback
    cy.get('input[type="checkbox"][name="feedback-visible"]').check();
    window.cy.wait(500);
  })

  it('student - viewing marks and feedback', () => {
    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(4000);

    //Navigate to student account permissions
    window.cy.contains('Switch Role').click();
    window.cy.get('li').contains('Student').click();

    //Navigate to the submission page for the assignment
    cy.contains('Addition - Due:').parent()
      .within(() => {
        cy.contains('View').click();
    });
    window.cy.wait(1000);

    cy.contains('View Marking').click();
    window.cy.wait(500);
  })

  //This final path acts as a test of delete term/course functions,
  //but also resets any changes of previous tests, restoring the database
  // so that the tests can be rerun without hassle
  it('site admin - cleanup (read comment)', () => {
    //Login
    window.cy.get('input[name="zid"]').focus().type(zid);
    window.cy.get('input[name="password"]').focus().type(password);
    window.cy.get('button[type="submit"]').click();
    window.cy.wait(2000);

    //Delete Term 25T0
    window.cy.contains(`25T0 Courses`).parent().parent().within(() => {
      window.cy.contains('Delete period').click();
    });
    window.cy.get('button[type="delete"]').click();

    cy.contains('igive').click();

    //Delete Course COMP1234
    window.cy.contains(`${currentTerm} Courses`).scrollIntoView().click(); // open the accordion
    window.cy.contains(`${currentTerm} Courses`).parent().parent().parent().parent().parent().siblings()
    .within(() => {
      window.cy.contains(courseCode).siblings().find('button').contains('Remove').scrollIntoView().click();
    });
    window.cy.get('button[type="delete"]').click();
    window.cy.wait(1000);

  })
})