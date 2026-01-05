import { Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import DashboardContent from "./DashboardContent";
import { useEffect, useState } from "react";
import { get, post, put } from "./rest";
import { toast, ToastContainer } from "react-toastify";
import SubscriptionSelectField from "./SubscriptionSelectField";
import moment from "moment";

function UpgradeSubscription() {
  const [formData, setFormData] = useState({
    subscriptionType: null,
    price: null,
    subscription: {
      start_date: null, // Nested inside subscription object
    },
  });
  const [organizationPlan, setOrganizationPlan] = useState([]);
  const [startDate, setStartDate] = useState([]);
  const [endDate, setEndDate] = useState([]);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [optionsSubscriptions, setOptionsSubscriptions] = useState([]);
  // const [selectedOptionTypes, setSelectedOptionTypes] = useState(null);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true); // Disable button initially
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [paymentMode, setPaymentMode] = useState('');

  useEffect(() => {
    fetchSubscriptionOptions();
    fetchOrganization();
    fetchOrganizationOptions();
  }, []);

  const fetchOrganization = async () => {
    try {
      const id = localStorage.getItem("organizationid");
      const response = await get("organization/" + id);
      
      // Store previous subscription dates
      const previousSubscription = {
        start_date: response.response.subscription?.start_date || null,
        end_date: response.response.subscription?.end_date || null,
      };
  
      setFormData({
        ...response.response,
        previousSubscription, // Add previous subscription dates
      });
    } catch (error) {
      console.error("Error fetching organization data:", error);
    }
  };
  

  const fetchSubscriptionOptions = async () => {
    try {
      const response = await get("/subscription_types");
      const options = response.response.map((sub) => ({
        value: sub.id,
        label: sub.subscriptiontype + "(" + sub.price + ")",
      }));
      setOptionsSubscriptions(options);
    } catch (error) {
      console.error("Error fetching subscription options:", error);
    }
  };

  const handleChangeSubscription = (selectedSubscription) => {
    const { value, label } = selectedSubscription;
    const subscriptionTypeName = label.replace(/\([^)]+\)/, "").trim();
    const subscriptionType = value;
    const price = label.match(/\(([^)]+)\)/)[1];

    setSelectedSubscription(selectedSubscription);
    setFormData((prevState) => ({
      ...prevState,
      subscriptionTypeName: subscriptionTypeName,
      subscriptionType: subscriptionType,
      price: price,
      isActive: true,
    }));

    setIsButtonDisabled(false); // Enable button once a subscription is selected
  };
  const handleNotification = async (paymentMethod) => {
    
    try {
        // Fetch super admin user IDs
        const superAdminResponse = await get('/users');
        const superAdmins = superAdminResponse.response.filter(user => user.role?.roletype === "superadmin");

        // Prepare message based on the payment method
        const paymentTypeMessage = paymentMethod === 'cash' ? 'with cash' : 'online';

        // Post notification to each super admin
        for (const superAdmin of superAdmins) {
          
            await post('/notifications', {
                message: `Organization ${formData.adminOrganization} has upgraded their subscription and paid ${paymentTypeMessage}.`,
                user: superAdmin.id, // Using super admin user ID
                type: "subscription"
            });
        }

        // Fetch the organization admin user ID for the specific organization
        const orgAdminResponse = await get(`/users`);
        const orgAdmins = orgAdminResponse.response.filter(user => 
            user.organization && user.organization?.id === formData.id && user.role?.roletype === "organizationadmin"
        );

        // Post notification to each organization's admin
        for (const orgAdmin of orgAdmins) {
          
            await post('/notifications', {
                message: `Your organization ${formData.adminOrganization} has upgraded their subscription and paid ${paymentTypeMessage}.`,
                user: orgAdmin.id, // Using organization admin user ID for the specific org
                organization: formData.id,                
                type: "subscription"
            });
        }
        window.location.href = "/dashboard";

    } catch (error) {
        console.error("Error sending notifications:", error);
    }
};

  const fetchOrganizationOptions = async () => {
    try {
      const response = await get("organization");
      const id = localStorage.getItem("organizationid");
      const data = response.response.filter((org) => org.id === id);
      const plan = data.map((plan) =>
        plan.subscriptionType ? plan.subscriptionType.subscriptiontype : ""
      );
      const startDate = data.map(plan => plan.subscription ? plan.subscription.start_date : null);
      const endDate = data.map(plan => plan.subscription ? plan.subscription.end_date : null);
      
      const validStartDates = startDate.filter(date => date !== null);
      
      const finalEndDates = validStartDates.map((start, index) => {
          // Check if end_date exists; if not, add 1 year to start_date
          if (endDate[index]) {
              return new Date(endDate[index]); // Use the provided end date
          } else if (start) {
              const calculatedEndDate = new Date(start);
              calculatedEndDate.setFullYear(calculatedEndDate.getFullYear() + 1); // Add 1 year
              return calculatedEndDate;
          }
          return null;
      });
      
      setStartDate(startDate);
      setEndDate(finalEndDates);
      
      setOrganizationPlan(plan[0]);
    } catch (error) {
      console.error("Error fetching organization options:", error);
    }
  };

  const handleSubmit = async (e, paymentMethod, razorpayid) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
  
    const id = localStorage.getItem("organizationid");
  
    // Check if reflectSubscriptionFrom exists, and ensure it's a valid Date object
    const startDate = formData.reflectSubscriptionFrom
      ? new Date(formData.reflectSubscriptionFrom)
      : new Date();  // Fallback to current date if not provided
  
    if (isNaN(startDate.getTime())) {
      console.error("Invalid start date provided.");
      toast.error("Invalid subscription start date.");
      return;
    }
  
    const endDate = new Date(startDate);
    endDate.setFullYear(startDate.getFullYear() + 1);
  
    const formattedStartDate = startDate.toISOString().split('T')[0];
    const formattedEndDate = endDate.toISOString().split('T')[0];
  
    try {
      const transactionData = {
        transactionId: paymentMethod === "online" ? razorpayid : transactionId,
        amount: formData.price,
        user: formData.adminOrganization,
        start_date: formattedStartDate,
        end_date: formattedEndDate,
        previous_start_date: formData.previousSubscription.start_date, // Include previous start date
        previous_end_date: formData.previousSubscription.end_date,     // Include previous end date
        paymentType: paymentMethod,
        paymentMode: paymentMode

      };
  
      let transactionRes = "";
      if (paymentMethod === "online") {
        transactionRes = await post("/subscription", transactionData);
      } else {
        transactionRes = await put(`/subscription/${formData.subscription.id}`, transactionData);
      }
  
      if (transactionRes.statusCode === 201 || transactionRes.statusCode === 200) {
        const updatedFormData = {
          ...formData,
          updatedBy: localStorage.getItem("authorid"),
          subscription: transactionRes.response.newSubscription ? transactionRes.response.newSubscription.id : formData.subscription.id,
        };
  
        const responseData = await put("organization/" + id, updatedFormData);
  
        if (responseData.statusCode === 200) {
          setShowTransactionModal(false);

          toast.success("Updated Successfully", {
            onClose: () => handleNotification(paymentMethod),
          });
        }
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };
  
  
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

  const handleRazorpayPayment = async () => {
    const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');

    if (!res) {
        alert('Razorpay SDK failed to load. Are you online?');
        return;
    }

    const options = {
        key: "rzp_live_9HsyamXTxQH9X7",
        amount: formData.price * 100,
        currency: "INR",
        name: formData.adminOrganization,
        description: "Subscription Payment",
        handler: async function (response) {
            toast.success(`Payment successful! Razorpay Payment ID: ${response.razorpay_payment_id}`);

            // Call handleSubmit after successful Razorpay payment without an event object
            handleSubmit(null, 'online', response.razorpay_payment_id);  // Pass 'online' as payment method
        },
        prefill: {
            name: formData.firstname,
            email: formData.email,
            contact: formData.phoneNumber,
        },
        notes: {
            address: formData.adminaddress,
        },
        theme: {
            color: "#3399cc",
        },
    };

    const rzp1 = new window.Razorpay(options);
    rzp1.open();
};

const handleCashPayment = () => {
  setShowTransactionModal(true);
};

  return (
    <DashboardContent pageTitle="Upgrade/Renewal">
      <Card className="p-5">
        <p className="m-0 me-5"> Plan: {organizationPlan}</p>
        <p className="m-0 me-5 mb-4">
          Validity: {startDate.map((date) => moment(date).format("DD/MM/YYYY")).join(", ")} -{" "}
          {endDate.map((date) => moment(date).format("DD/MM/YYYY")).join(", ")}
        </p>

        <Form onSubmit={handleSubmit} id="createSubscriptionType" className="my-2">
          <Row>
            <Col md={4} xl={4} lg={4} xs={12} className="form-group">
              <Form.Label>Subscription Type</Form.Label>
              <SubscriptionSelectField
                options={optionsSubscriptions}
                onChange={handleChangeSubscription}
                placeholder="Select Subscription Type"
                selected={selectedSubscription}
                required
              />
            </Col>
          </Row>
          <Row>
            <Col md={4} xl={4} lg={4} xs={12} className="form-group">
              {/* Add the Reflect Subscription From Date Field */}
              <Form.Group controlId="reflectSubscriptionFrom">
                <Form.Label>Reflect Subscription From</Form.Label>
                <Form.Control
                  type="date"
                  value={formData.reflectSubscriptionFrom}
                  onChange={(e) => setFormData({
                    ...formData,
                    reflectSubscriptionFrom: e.target.value,
                  })}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
          <Row>
            <Col md={4} xl={4} lg={4} xs={12} className="form-group">
              <Button
                type="button"
                onClick={handleRazorpayPayment}
                className="mt-4 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                disabled={isButtonDisabled}
              >
                Pay with Razorpay
              </Button>
              <Button
                  type="button"
                  onClick={handleCashPayment}
                  className="mt-4 btn-fill-lg btn-gradient-yellow btn-hover-bluedark"
                  disabled={isButtonDisabled}
              >
                  Cash Pay
              </Button>

            </Col>
          </Row>
        </Form>
      </Card>
<Modal show={showTransactionModal} onHide={() => setShowTransactionModal(false)}>
    <Modal.Header>
        <Modal.Title>Enter Transaction Details</Modal.Title>
        <Button variant="link" onClick={() => setShowTransactionModal(false)}>
            <i className='fa fa-close'></i>
        </Button>
    </Modal.Header>
    <Modal.Body>
        <Form.Group className="mb-3 form-group" >
            <Form.Label>Mode Of Payment</Form.Label>
            <Form.Control
                type="text"
                placeholder="Enter Mode Of Payment" className="form-control"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                required
            />
        </Form.Group>
        <Form.Group className="mb-3 form-group" >
            <Form.Label>Transaction ID</Form.Label>
            <Form.Control
                type="text"
                placeholder="Enter Transaction ID" className="form-control"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                required
            />
        </Form.Group>
        <Button 
            onClick={(e) => handleSubmit(e, 'Offline', null)}
            className='btn-fill-lg btn-gradient-yellow btn-hover-bluedark'
            disabled={!transactionId}
        >
            Submit
        </Button>
    </Modal.Body>
</Modal>
      <ToastContainer />
    </DashboardContent>
  );
}

export default UpgradeSubscription;
