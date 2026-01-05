// import React from "react";
// import DashboardSuperAdmin from "./DashboardSuperAdmin";
// import DashboardOrganizationAdmin from "./DashboardOrganizationAdmin";
// import DashBoardStudent from "./DashBoardStudent";
// import DashboardOtherUser from "./DashboardOtherUser";

// function Dashboard() {
//   var role = localStorage.getItem("roletype");
//   var dashboardComponent = null;
// debugger
//   if (role === 'superadmin') {
//     dashboardComponent = <DashboardSuperAdmin />;
//   } else if (role === 'organizationadmin') {
//     dashboardComponent = <DashboardOrganizationAdmin />;
//   } else if (role === 'Student') {
//     dashboardComponent = <DashBoardStudent />;
//   } else  {
//     dashboardComponent = <DashboardOtherUser />;
//   }

//   return (
//     <>
//       {dashboardComponent}
//     </>
//   );
// }

// export default Dashboard;

import React from "react";
import DashboardSuperAdmin from "./DashboardSuperAdmin";
import DashboardOrganizationAdmin from "./DashboardOrganizationAdmin";
import DashBoardStudent from "./DashBoardStudent";
import DashboardOtherUser from "./DashboardOtherUser";

function Dashboard() {
  const role = localStorage.getItem("roletype");
  let dashboardComponent = null;
  
  if (role === 'superadmin') {
    dashboardComponent = <DashboardSuperAdmin />;
  } else if (role === 'organizationadmin' || role === 'teacher') {
    dashboardComponent = <DashboardOrganizationAdmin />;
  } else if (role === 'Student') {
    dashboardComponent = <DashBoardStudent />;
  } else {
    dashboardComponent = <DashboardOtherUser />;
  }

  return (
    <>
      {dashboardComponent}
    </>
  );
}

export default Dashboard;