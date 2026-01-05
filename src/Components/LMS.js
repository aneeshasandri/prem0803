import CourseDetail from "./CourseDetail";
import CourseDetailedView from "./CourseDetailedView";
import DashboardContent from "./DashboardContent";

function LMS() {
    return ( 
        <DashboardContent pageTitle={<><a href="/purchasedcourses">Courses</a> - View </>}>
            {/* <CourseDetail /> */}
            <CourseDetailedView />
        </DashboardContent>
     );
}

export default LMS;