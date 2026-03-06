import { useEffect, useState } from "react";
import { get, put, post } from "./rest";
import { Button, Table, Spinner } from "react-bootstrap";
import DashboardContent from "./DashboardContent";
import { toast, ToastContainer } from "react-toastify";

function PendingVerifications() {
    const [pendingEnrollments, setPendingEnrollments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const organizationid = localStorage.getItem("organizationid");

    useEffect(() => {
        fetchPendingEnrollments();
    }, []);

    const fetchPendingEnrollments = async () => {
        setIsLoading(true);
        const response = await get('usercourseenrollment');
        const pending = response.response.filter(
            e => e.isPending === true &&
                 e.isRejected !== true &&
                 e.organization?.id === organizationid
        );
        setPendingEnrollments(pending);
        setIsLoading(false);
    };

    const handleVerify = async (enrollment) => {
        try {
            await put(`usercourseenrollment/${enrollment.id}`, {
                isPending: false,
                isVerified: true,
                isRejected: false
            });

            await put(`transactions/${enrollment.transaction?.id}`, {
                isVerified: true
            });

            const websiteUrl = localStorage.getItem("websiteUrl");
            const readableDate = new Date().toLocaleString();

            await post('usercourseenrollment/send-payment-course-invoice-email', {
                studentName: `${enrollment.user?.firstname} ${enrollment.user?.lastname}`,
                studentEmail: enrollment.user?.email,
                course_title: enrollment.course?.course_title,
                thumbnail: enrollment.course?.thumbnail,
                course_description: enrollment.course?.course_description,
                transaction_id: enrollment.transaction?.transactionId,
                payment_type: 'Offline',
                payment_date: readableDate,
                amount: enrollment.course?.price,
                courseLink: websiteUrl + `/lms?id=${enrollment.course?.id}`,
                logo: enrollment.course?.thumbnail,
                status: 'Verified - Enrollment Confirmed'
            });

            await post('notifications', {
                message: `Your enrollment for "${enrollment.course?.course_title}" has been verified! You can now access the course.`,
                user: enrollment.user?.id,
                type: "enrollment"
            });

            toast.success("Verified successfully!");
            fetchPendingEnrollments();
        } catch (error) {
            console.error("Error verifying enrollment:", error);
            toast.error("Verification failed. Please try again.");
        }
    };

   const handleReject = async (enrollment) => {
    try {
        await put(`usercourseenrollment/${enrollment.id}`, {
            isPending: false,
            isVerified: false,
            isRejected: true
        });

        
        if (enrollment.transaction?.id) {
            await put(`transactions/${enrollment.transaction?.id}`, {
                isVerified: false,
                status: false    
            });
        }

        await post('notifications', {
            message: `Your enrollment for "${enrollment.course?.course_title}" was rejected. Please contact admin.`,
            user: enrollment.user?.id,
            type: "enrollment"
        });

        toast.error("Rejected successfully.");
        fetchPendingEnrollments();
    } catch (error) {
        console.error("Error rejecting enrollment:", error);
        toast.error("Rejection failed. Please try again.");
    }
};

    return (
        <DashboardContent pageTitle="Pending Verifications">
            {isLoading ? (
                <div className="text-center">
                    <Spinner animation="border" role="status">
                        <span className="sr-only">Loading...</span>
                    </Spinner>
                </div>
            ) : (
                <Table striped hover responsive>
                    <thead>
                        <tr>
                            <th>Student</th>
                            <th>Course</th>
                            <th>Transaction ID</th>
                            <th>Payment Mode</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingEnrollments.map((enrollment, index) => (
                            <tr key={index}>
                                <td>{enrollment.user?.firstname} {enrollment.user?.lastname}</td>
                                <td>{enrollment.course?.course_title}</td>
                                <td>{enrollment.transaction?.transactionId}</td>
                                <td>{enrollment.transaction?.paymentMode}</td>
                                <td>{new Date(enrollment.createdAt).toLocaleDateString()}</td>
                                <td>
                                    <Button
                                        variant="success"
                                        className="me-2"
                                        onClick={() => handleVerify(enrollment)}
                                    >
                                        Verify
                                    </Button>
                                    <Button
                                        variant="danger"
                                        onClick={() => handleReject(enrollment)}
                                    >
                                        Reject
                                    </Button>
                                </td>
                            </tr>
                        ))}
                        {pendingEnrollments.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center">
                                    No pending verifications
                                </td>
                            </tr>
                        )}
                    </tbody>
                </Table>
            )}
            <ToastContainer />
        </DashboardContent>
    );
}

export default PendingVerifications;