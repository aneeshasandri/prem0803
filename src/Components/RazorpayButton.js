import React from 'react';
import { post } from './rest';
import { Button } from 'react-bootstrap';
import { toast, ToastContainer } from 'react-toastify';

const RazorpayButton = ({ course, userDetails }) => {
    const loadScript = (src) => {
        return new Promise((resolve, reject) => {
          if (document.querySelector(`script[src="${src}"]`)) {
            resolve(true); // Script already loaded
            return;
          }
          const script = document.createElement("script");
          script.src = src;
          script.onload = () => resolve(true);
          script.onerror = () => reject(false);
          document.body.appendChild(script);
        });
      };

    const handlePayment = async () => {
        const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');

        if (!res) {
            alert('Razorpay SDK failed to load. Are you online?');
            return;
        }
        let amount = "";
        if (course.discount){
            amount= course.discount;
        } else {
            amount = course.price;
        }
        const options = {
            key: 'rzp_live_9HsyamXTxQH9X7', // Replace with your Razorpay key ID
            amount: amount * 100, // Razorpay accepts amount in paise (smallest currency unit)
            currency: 'INR',
            name:  userDetails.organization.adminOrganization ,
            image: userDetails.organization.logo,
            description: 'Course Enroll',
            handler: async function (response) {
                toast.success(`Payment successful! Razorpay Payment ID: ${response.razorpay_payment_id}`);
                const date = new Date();
                const formattedStartDate = date.toISOString();
                // Prepare the data to be sent to the transactions API
                const transactionData = {
                    transactionId: response.razorpay_payment_id,
                    amount: amount,
                    course: course.id,
                    user: userDetails.id,
                    createdAt:formattedStartDate
                };

                try {
                    const transactionRes = await post('/transactions', transactionData);
                    
                    if (transactionRes.statusCode === 201) {
                        
                        // Transaction recorded successfully, now enroll the user in the course
                        const enrollmentData = {
                            name: `${userDetails.firstname} ${userDetails.lastname}`,
                            user: userDetails.id,
                            course: course.id,
                            organization: userDetails.organization?.id,
                            transaction: transactionRes.response.transaction.id, // Assuming this is the correct reference
                            subscription: null, // Add subscription if applicable
                            courseCalendarTimeSlots: null // Add course calendar time slots if applicable
                        };
                
                        const enrollmentRes = await post('/usercourseenrollment', enrollmentData);

                        if (enrollmentRes.statusCode === 201) {
                            
                            const username = localStorage.getItem("authorname");
                            const useremail = localStorage.getItem("authoremail");
                            const websiteUrl = localStorage.getItem("websiteUrl");
                            const currentDate = new Date();
                    
                            // Convert the date to a readable string format (e.g., MM/DD/YYYY, HH:MM:SS AM/PM)
                            const readableDate = currentDate.toLocaleString();
                    
                            const invoiceData = {
                                studentName: username,
                                studentEmail: useremail,
                                course_title: course.course_title,
                                thumbnail: course.thumbnail,
                                course_description: course.course_description,
                                transaction_id: transactionRes.response.transaction.id,
                                payment_date: readableDate,
                                amount: amount,
                                courseLink: websiteUrl+`/lms?id=${course.id}`
                            }
                            debugger
                            const paymentInvoice = await post('usercourseenrollment/send-payment-course-invoice-email', {
                                studentName: username,
                                studentEmail: useremail,
                                course_title: course.course_title,
                                thumbnail: course.thumbnail,
                                course_description: course.course_description,
                                transaction_id: transactionRes.response.transaction.id,
                                payment_date: readableDate,
                                amount: amount,
                                courseLink: websiteUrl+`/lms?id=${course.id}`,
                                logo: course.thumbnail
                            });
                            debugger
                            if (paymentInvoice.statusCode === 201) {
                                toast.success("Your course enrollment has been successfully completed.", {
                                    onClose: () => {
                                        window.location.href = `/lms?id=${course.id}`;
                                    },
                                  });
                           
                            }
                        } else {
                            throw new Error('Failed to enroll user in the course');
                        }
                    } else {
                        throw new Error('Failed to record transaction');
                    }
                } catch (error) {
                    console.error('Error recording transaction or enrolling user:', error);
                    alert('There was an error processing your request. Please contact support.');
                }
            },
            prefill: {
                name: userDetails.firstname,
                email: userDetails.email,
                contact: userDetails.phoneNumber,
            },
            notes: {
                address: userDetails.organization.adminaddress
            },
            theme: {
                color: '#3399cc'
            }
        };

        const rzp1 = new window.Razorpay(options);
        rzp1.open();
    };

    return (
        <>
        <Button onClick={handlePayment} className='secondary-btn mb-2'>Digital Pay</Button>
        
        <ToastContainer />
        </>
    );
};

export default RazorpayButton;
