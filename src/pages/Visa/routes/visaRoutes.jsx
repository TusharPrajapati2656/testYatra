import VisaLanding from "../modules/VisaLanding/VisaLanding";
import VisaDetails from "../modules/VisaDetails/VisaDetails";
import { VisaDocuments, VisaInformation, VisaPayment, VisaReview, VisaSuccess } from "../modules/VisaFlow";
  
export const getVisaRoutes = ({
  applicant,
  setApplicant,
  confirmation,
  confirm,
}) => [
  {
    path: "/visa",
    element: <VisaLanding />,
  },
  {
    path: "/visa/details/:countryId",
    element: <VisaDetails />,
  },
  {
    path: "/visa/documents",
    element: <VisaDocuments applicant={applicant} />,
  },
  {
    path: "/visa/information",
    element: <VisaInformation applicant={applicant} setApplicant={setApplicant} />,
  },
  {
    path: "/visa/review",
    element: <VisaReview applicant={applicant} />,
  },
  {
    path: "/visa/payment",
    element: <VisaPayment applicant={applicant} onConfirm={confirm} />,
  },
  {
    path: "/visa/success",
    element: <VisaSuccess applicant={applicant} confirmation={confirmation} />,
  },
];
