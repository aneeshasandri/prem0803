import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import LoginSuperAdmin from "./Components/LoginSuperAdmin";
import ForgotPassword from "./Components/ForgotPassword";
import OTP from "./Components/OTP";
import ChangePassword from "./Components/ChangePassword";
import Dashboard from "./Components/Dashboard";
import "bootstrap/dist/css/bootstrap.min.css";
import Enquiries from "./Components/Enquiries";
import Profile from "./Components/Profile";
import UpdateProfile from "./Components/UpdateProfile";
import DefaultCourse from "./Components/DefaultCourse";
import CreateDefaultCourse from "./Components/CreateDefaultCourse";
import EditDefaultCourse from "./Components/EditDefaultCourse";
import Industries from "./Components/Industries";
import CreateIndustry from "./Components/CreateIndustry";
import EditIndustry from "./Components/EditIndustry";
import AssignRoles from "./Components/AssignRoles";
import CreateRoles from "./Components/CreateRoles";
import ListofRoles from "./Components/ListofRoles";
import EditRole from "./Components/EditRole";
import Subscriptions from "./Components/SubscriptionTypes";
import CreateSubscriptionType from "./Components/CreateSubscriptionType";
import EditSubscriptionType from "./Components/EditSubscriptionType";
import SubscriptionPayment from "./Components/SubscriptionPayment";
import RolesAssigned from "./Components/RolesAssigned";
import Assessments from "./Components/Assessments";
import CreateAssessment from "./Components/CreateAssessment";
import EditAssessment from "./Components/EditAssessment";
import CreateLMS from "./Components/CreateLMS";
import OrganizationAdmins from "./Components/OrganizationAdmins";
import CreateOrganizationAdmin from "./Components/CreateOrganizationAdmin";
import EditOrganizationAdmin from "./Components/EditOrganizationAdmin";
import Voucher from "./Components/Vochuer";
import ListOfLMS from "./Components/ListOfLMS";
import EditLMS from "./Components/EditLMS";
import SetNewPassword from "./Components/SetNewPassword";
import EditRoleAssigned from "./Components/EditRoleAssigned";
import WebsiteSetUp from "./Components/WebsiteSetUp";
import Results from "./Components/Results";
import Students from "./Components/Students";
import CreateStudent from "./Components/CreateStudent";
import EditStudent from "./Components/EditStudent";
import CreateQuestion from "./Components/CreateQuestion";
import FillInTheBlanks from "./Components/FillInTheBlanks";
import Modules from "./Components/Modules";
import Chapters from "./Components/Chapters";
import EditModule from "./Components/EditModule";
import EditChapter from "./Components/EditChapter";
import ShortAnswer from "./Components/ShortAnswer";
import EssayAnswer from "./Components/EssayAnswer";
import EditFillintheBlank from "./Components/EditFillintheBlank";
import EditShortAnswer from "./Components/EditShortAnswer";
import EditEssayAnswer from "./Components/EditEssayAnswer";
import CourseForm from "./Components/CourseForm";
import Calendar from "./Components/Calendar";
import CourseCalendar from "./Components/CourseCalendar";
import CreateChooseCorrect from "./Components/CreateChooseCorrect";
import EditChooseCorrect from "./Components/EditChooseCorrect";
import Questions from "./Components/Questions";
import EditAssessmentQuiz from "./Components/EditAssessmentQuiz";
import CourseCohort from "./Components/CourseCohort";
import EditCourseCalendar from "./Components/EditCourseCalendar";
import EditCourseCohort from "./Components/EditCourseCohort";
import Home from "./Components/Home";
import CourseDetail from "./Components/CourseDetail";
import MyCourses from "./Components/MyCourses";
import Quiz from "./Components/Quiz";
import EditQuizCohort from "./Components/EditQuizCohort.js";
import QuizCohort from "./Components/QuizCohort.js";
import LMS from "./Components/LMS";
import PasswordChange from "./Components/PasswordChange";
import SignUp from "./Components/SignUp";
import EditResultModal from "./Components/EditResultModal";
import QuizCalendar from "./Components/QuizCalendar";
import TakeAssessment from "./Components/TakeAssessment";
import StudentsProgress from "./Components/StudentsProgress";
import Messages from "./Components/Messages";
import ViewChat from "./Components/ViewChat";
import { useEffect, useState } from "react";
import CreateIssue from "./Components/CreateIssue";
import RandomQuiz from "./Components/RandomQuiz";
import UploadDocument from "./Components/UploadDocument";
import ViewDocuments from "./Components/ViewDocuments";
import ProtectedRoute from "./Components/ProtectedRoute";
import { get } from "./Components/rest";
import UpgradeSubscription from "./Components/UpgradeSubscription";
import QuizView from "./Components/QuizView";
import UpdateOrganization from "./Components/UpdateOrganization";
import EnrolledQuiz from "./Components/EnrolledQuiz.js";
import TransactionsTable from "./Components/TransactionsTable.js";
import CreateModule from "./Components/CreateModule.js";
import CreateUnit from "./Components/CreateUnit.js";
import AcademicYear from "./Components/AcademicYear.js";
import AssessmentView from "./Components/AssessmentView.js";
import StudentsGeneric from "./Components/StudentsGeneric.js";
import StudentsQuiz from "./Components/StudentsQuiz.js";
import AvailableCourses from "./Components/AvailableCourses.js";
import AvailableQuiz from "./Components/AvailableQuiz.js";
import AssignedQuiz from "./Components/AssignedQuiz.js";
import AssignedCourses from "./Components/AssignedCourses.js";
import CreatePracticeQuestion from "./Components/CreatePracticeQuestion.js";
import PracticeQuiz from "./Components/PracticeQuiz.js";
import Subjects from "./Components/Subjects.js";
import CreateSubject from "./Components/CreateSubject.js";
import EditSubject from "./Components/EditSubject.js";
import Topics from "./Components/Topics.js";
import CreateTopic from "./Components/CreateTopic.js";
import EditTopic from "./Components/EditTopic.js";
import SubTopics from "./Components/SubTopics.js";
import CreateSubTopic from "./Components/CreateSubTopic.js";
import EditSubTopic from "./Components/EditSubTopic.js";
import EditPracticeQuiz from "./Components/EditPracticeQuiz.js";
import EditPracticeQuestion from "./Components/EditPracticeQuestion.js";
import StudentBulkUpload from "./Components/StudentBulkUpload.js";
import StudentPracticeQuiz from "./Components/studentpracticequiz.js";
import EditPracticeQuzResults from "./Components/EditPracticeQuizResult.js";
import SelectPracticeQuestion from "./Components/SelectPracticeQuestion.js";
import CreatePracticeChooseTheCorrect from "./Components/CreatePracticeChooseTheCorrect.js";
import EditPracticeChooseTheCorrect from "./Components/EditPracticeChooseTheCorrect.js";
import BulkUploadQuestion from "./Components/BulkUploadQuestion.js";
import BulkUpload from "./Components/BulkUpload.js";
import Alumni from "./Components/Alumni";
import LessonView from './Components/LessonView';
import AssessmentWindow from './Components/AssessmentWindow';
import CreateQuestionUnified from './Components/CreateQuestionUnified';
import CreateQuizQuestions from './Components/CreateQuizQuestions';
import PendingVerifications from './Components/PendingVerifications';

function App() {
  const [isOrganizationActive, setIsOrganizationActive] = useState(true);
  const [organizationName, setOrganizationName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const currentYear = new Date().getFullYear();

  // Set academic year
  useEffect(() => {
    const savedYear = localStorage.getItem("academicYear");
    if (!savedYear) {
      localStorage.setItem("academicYear", currentYear);
    }
  }, [currentYear]);

 

useEffect(() => {
  const initializeOrganization = async () => {
    try {
      setIsLoading(true);
      const currentURL = window.location.href;
      const currentHostname = window.location.hostname; 
      
      // Handle localhost - default to Ascend
      if (currentHostname.includes("localhost")) {
       // localStorage.setItem("organizationid", "69590b1afc876749446924a5");  //sigmaai organization id
         localStorage.setItem("organizationid", "6666934c93cc381129ed8d75");
        await fetchOrganizationDetails();
        setIsLoading(false);
        return;
      }

      // Fetch all organizations
      const response = await get("/organization");
      const organizations = response.response;

      console.log("🔍 Current hostname:", currentHostname);
      console.log("📋 Available organizations:", organizations.map(o => ({
        name: o.adminOrganization,
        domain: o.domainurl,
        id: o._id
      })));

     
      const matchingOrganization = organizations.find(org => {
        if (!org.domainurl) return false;
        
        
        const cleanDomain = org.domainurl
          .replace(/^https?:\/\//, '')  
          .replace(/\/$/, '')            
          .toLowerCase();
        
        const cleanHostname = currentHostname.toLowerCase();
        
        // EXACT match required
        const isExactMatch = cleanDomain === cleanHostname;
        
        console.log(`🔎 Checking ${org.adminOrganization}:`, {
          storedDomain: cleanDomain,
          currentHostname: cleanHostname,
          matches: isExactMatch
        });
        
        return isExactMatch;
      });

      if (matchingOrganization) {
        const currentOrgId = localStorage.getItem("organizationid");
        
        console.log("✅ Organization matched:", matchingOrganization.adminOrganization);
        
        // ✅ CRITICAL: Always set correct organization based on domain
        if (currentOrgId !== matchingOrganization._id) {
          console.log(`🔄 Switching organization from ${currentOrgId} to ${matchingOrganization._id}`);
          localStorage.setItem("organizationid", matchingOrganization._id);
          
          // If user is logged in but wrong organization, logout immediately
          const loggedInUserId = localStorage.getItem("authorid");
          if (loggedInUserId) {
            console.warn("⚠️ Organization mismatch detected. Forcing logout...");
            
            // Clear ALL user data
            localStorage.removeItem("authorid");
            localStorage.removeItem("authorname");
            localStorage.removeItem("authoremail");
            localStorage.removeItem("roleid");
            localStorage.removeItem("roletype");
            localStorage.removeItem("rolename");
            localStorage.removeItem("logo");
            localStorage.removeItem("organizationname");
            localStorage.removeItem("websiteUrl");
            
            // Redirect to login
            window.location.href = "/login";
            return;
          }
        }
        
        await fetchOrganizationDetails();
      } else {
        console.error("❌ No organization found for hostname:", currentHostname);
        console.error("Available domains:", organizations.map(o => o.domainurl));
        
        // Show error to user
        alert(`No organization configured for domain: ${currentHostname}\n\nPlease contact support.`);
        
        setIsOrganizationActive(false);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error("💥 Error initializing organization:", error);
      setIsLoading(false);
    }
  };

  initializeOrganization();
}, []); 
  const fetchOrganizationDetails = async () => {
    try {
      const organizationId = localStorage.getItem("organizationid");
      if (!organizationId) return;

      const response = await get('organization');
      const data = response.response.filter(org => org.id === organizationId);

      if (data.length > 0) {
        const organization = data[0];
        const isActive = organization.isActive;

        // Subscription validation
        const startDate = organization.subscription ? new Date(organization.subscription.start_date) : null;
        let endDate = organization.subscription?.end_date ? new Date(organization.subscription.end_date) : null;

        if (!endDate && startDate) {
          endDate = new Date(startDate);
          endDate.setFullYear(endDate.getFullYear() + 1);
        }

        const previousStartDate = organization.subscription?.previous_start_date ? new Date(organization.subscription?.previous_start_date) : null;
        const previousEndDate = organization.subscription?.previous_end_date ? new Date(organization.subscription?.previous_end_date) : null;

        const currentDate = new Date();
        const isSubscriptionValid = startDate && currentDate >= startDate && currentDate <= endDate;
        const isPreviousSubscriptionValid = !organization.subscription?.end_date && previousStartDate && previousEndDate && currentDate >= previousStartDate && currentDate <= previousEndDate;

        setIsOrganizationActive(isActive && (isSubscriptionValid || isPreviousSubscriptionValid));
        setOrganizationName(organization.adminOrganization);
      }
    } catch (error) {
      console.error('Error fetching organization details:', error);
    }
  };

  // Update document title
  useEffect(() => {
    document.title = organizationName ? `${organizationName}` : 'CampusPlus 360';
  }, [organizationName]);

  // Route protection logic
  useEffect(() => {
    if (isLoading) return; // Wait until organization is set

    const currentPage = window.location.pathname;
    const isLoggedIn = localStorage.getItem("authorid");
    const publicRoutes = ["/forgotpassword", "/otp", "/setpassword", "/", "/home", "/signup", "/login", "/upgrade"];

    if (!isLoggedIn && !publicRoutes.includes(currentPage)) {
      window.location.href = "/login";
    } else if (isLoggedIn && publicRoutes.includes(currentPage) && currentPage !== "/upgrade" && currentPage !== "/home") {
      window.location.href = "/home";
    }
  }, [isLoading]);

  // Add asterisks to required fields
  useEffect(() => {
    const addAsterisksToRequiredLabels = () => {
      const requiredFields = document.querySelectorAll('.form-control[required]');
      requiredFields.forEach(field => {
        const label = field.closest('label') || field.closest('div')?.querySelector('label');
        if (label && !label.innerHTML.includes('*')) {
          label.innerHTML += '<span class="text-danger"> *</span>';
        }
      });
    };

    addAsterisksToRequiredLabels();

    const observer = new MutationObserver(addAsterisksToRequiredLabels);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  if (isLoading) {
    return (
      <div className="App" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <h3>Loading...</h3>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginSuperAdmin />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/changepassword" element={<ChangePassword />} />
          <Route path="/setpassword" element={<SetNewPassword />} />
          <Route path="/otp" element={<OTP />} />
          <Route path="/home" element={<Home />} />

          <Route element={<ProtectedRoute isOrganizationActive={isOrganizationActive} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/leads" element={<Enquiries />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/updateprofile" element={<UpdateProfile />} />
            <Route path="/course" element={<DefaultCourse />} />
            <Route path="/createcourse" element={<CreateDefaultCourse />} />
            <Route path="/editcourse" element={<EditDefaultCourse />} />
            <Route path="/categories" element={<Industries />} />
            <Route path="/createindustry" element={<CreateIndustry />} />
            <Route path="/editindustry" element={<EditIndustry />} />
            <Route path="/roles" element={<ListofRoles />} />
            <Route path="/assignroles" element={<AssignRoles />} />
            <Route path="/createroles" element={<CreateRoles />} />
            <Route path="/editroles" element={<EditRole />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/createsubscriptiontype" element={<CreateSubscriptionType />} />
            <Route path="/editsubscriptiontype" element={<EditSubscriptionType />} />
            <Route path="/subscriptionpayment" element={<SubscriptionPayment />} />
            <Route path="/rolesassigned" element={<RolesAssigned />} />
            <Route path="/editrolesassigned" element={<EditRoleAssigned />} />
            <Route path="/questionbank" element={<Questions />} />
            <Route path="/assessments" element={<Assessments />} />
            <Route path="/editassessments" element={<EditAssessmentQuiz />} />
            <Route path="/createquestion" element={<CreateQuestion />} />
            <Route path="/createquiz" element={<CreateQuizQuestions />} />
            <Route path="/create-assessment" element={<CreateAssessment />} />
            <Route path="/fill-in-the-blanks" element={<FillInTheBlanks />} />
            <Route path="/editfillintheblank" element={<EditFillintheBlank />} />
            <Route path="/short-answer" element={<ShortAnswer />} />
            <Route path="/editshortanswer" element={<EditShortAnswer />} />
            <Route path="/essay-answer" element={<EssayAnswer />} />
            <Route path="/editessay" element={<EditEssayAnswer />} />
            <Route path="/editquestion" element={<EditAssessment />} />
            <Route path="/createlesson" element={<CreateLMS />} />
            <Route path="/employees" element={<OrganizationAdmins />} />
            <Route path="/createemployee" element={<CreateOrganizationAdmin />} />
            <Route path="/editemployee" element={<EditOrganizationAdmin />} />
            <Route path="/listoflessons" element={<ListOfLMS />} />
            <Route path="/editlesson" element={<EditLMS />} />
            <Route path="/websitesetup" element={<WebsiteSetUp />} />
            <Route path="/updateorganization" element={<UpdateOrganization />} />
            <Route path="/results" element={<Results />} />
            <Route path="/coursestudents" element={<Students />} />
            <Route path="/allstudents" element={<StudentsGeneric />} />
            <Route path="/quizstudents" element={<StudentsQuiz />} />
            <Route path="/createstudent" element={<CreateStudent />} />
            <Route path="/editstudent" element={<EditStudent />} />
            <Route path="/modules" element={<Modules />} />
            <Route path="/createmodule" element={<CreateModule />} />
            <Route path="/editmodule" element={<EditModule />} />
            <Route path="/units" element={<Chapters />} />
            <Route path="/createunit" element={<CreateUnit />} />
            <Route path="/editunit" element={<EditChapter />} />
            <Route path="/coursecalendar" element={<CourseCalendar />} />
            <Route path="/editcoursecalendar" element={<EditCourseCalendar />} />
            <Route path="/courseform" element={<CourseForm />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/createchooseTheCorrectAnswer" element={<CreateChooseCorrect />} />
            <Route path="/editchooseTheCorrectAnswer" element={<EditChooseCorrect />} />
            <Route path="/coursecohort" element={<CourseCohort />} />
            <Route path="/editcoursecohort" element={<EditCourseCohort />} />
            <Route path="/coursedetail" element={<CourseDetail />} />
            <Route path="/purchasedcourses" element={<MyCourses />} />
            <Route path="/assignedcourses" element={<AssignedCourses />} />
            <Route path="/availablecourses" element={<AvailableCourses />} />
            <Route path="/purchasedquiz" element={<EnrolledQuiz />} />
            <Route path="/assignedquiz" element={<AssignedQuiz />} />
            <Route path="/availablequiz" element={<AvailableQuiz />} />
            <Route path="/quiz" element={<AssessmentView />} />
            <Route path="/lms" element={<LMS />} />
            <Route path="/passwordchange" element={<PasswordChange />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/EditResult" element={<EditResultModal />} />
            <Route path="/quizcalendar" element={<QuizCalendar />} />
            <Route path="/assessment" element={<TakeAssessment />} />
            <Route path="/studentprogress" element={<StudentsProgress />} />
            <Route path="/chats" element={<Messages />} />
            <Route path="/createmessage" element={<CreateIssue />} />
            <Route path="/viewchat" element={<ViewChat />} />
            <Route path="/createrandomquiz" element={<RandomQuiz />} />
            <Route path="/uploaddocuments" element={<UploadDocument />} />
            <Route path="/documents" element={<ViewDocuments />} />
            <Route path="/upgrade" element={<UpgradeSubscription />} />
            <Route path="/quizview" element={<QuizView />} />
            <Route path="/transactions" element={<TransactionsTable />} />
            <Route path="/academicyear" element={<AcademicYear />} />
            <Route path="/createpracticequestion" element={<SelectPracticeQuestion />} />
            <Route path="/createpracticequestionmultiple" element={<CreatePracticeQuestion />} />
            <Route path="/createpracticequestionchoose" element={<CreatePracticeChooseTheCorrect />} />
            <Route path="/editpracticequestion" element={<EditPracticeQuestion />} />
            <Route path="/editpracticechoosequestion" element={<EditPracticeChooseTheCorrect />} />
            <Route path="/practicequiz" element={<PracticeQuiz />} />
            <Route path="/editpracticeassessments" element={<EditPracticeQuiz />} />
            <Route path="/createpracticequiz" element={<StudentPracticeQuiz />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/createsubject" element={<CreateSubject />} />
            <Route path="/editsubject" element={<EditSubject />} />
            <Route path="/topics" element={<Topics />} />
            <Route path="/createtopic" element={<CreateTopic />} />
            <Route path="/edittopic" element={<EditTopic />} />
            <Route path="/subtopics" element={<SubTopics />} />
            <Route path="/createsubtopic" element={<CreateSubTopic />} />
            <Route path="/editsubtopic" element={<EditSubTopic />} />
            <Route path="/upload" element={<StudentBulkUpload />} />
            <Route path="/editquizresult" element={<EditPracticeQuzResults />} />
            <Route path="/bulkuploadquestions" element={<BulkUploadQuestion />} />
            <Route path="/bulkupload" element={<BulkUpload />} />
            <Route path="/alumni_profile" element={<Alumni />} />
            <Route path="/quizcohort" element={<QuizCohort />} />
            <Route path="/editquizcohort" element={<EditQuizCohort />} />
            <Route path="/lessonview" element={<LessonView />} />
            <Route path="/assessmentwindow" element={<AssessmentWindow />} />
            <Route path="/create-question-unified" element={<CreateQuestionUnified />} />
            <Route path="/createquizquestions" element={<CreateQuizQuestions />} />
            <Route path="/pending-verifications" element={<PendingVerifications />} />
            
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;