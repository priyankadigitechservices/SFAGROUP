import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FileText,
  Calendar,
  Clock,
  User,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Download,
  Loader2,
  FileImage,
  Printer,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getFinancialRequestDetails } from "@/services/api/financialRequest.api";
import { getMemberFinancialRequests } from "@/services/api/financialRequest.api";


export default function FinancialAidRequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequestDetails();
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const response = await getFinancialRequestDetails(id);
      console.log(response.data);
      setRequest(response.data);
    } catch (error) {
      console.error("Error fetching request details:", error);
      toast.error("Failed to load request details");
      setTimeout(() => navigate("/member/financial-aid-request-history"), 2000);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: {
        label: "Submitted",
        className: "bg-blue-100 text-blue-700 border-blue-200",
        icon: Clock,
      },
      hq_approved: {
        label: "HQ Approved",
        className: "bg-green-100 text-green-700 border-green-200",
        icon: CheckCircle,
      },
      hq_rejected: {
        label: "HQ Rejected",
        className: "bg-red-100 text-red-700 border-red-200",
        icon: XCircle,
      },
      in_committee_review: {
        label: "Committee Review",
        className: "bg-purple-100 text-purple-700 border-purple-200",
        icon: Clock,
      },
      committee_approved: {
        label: "Committee Approved",
        className: "bg-green-100 text-green-700 border-green-200",
        icon: CheckCircle,
      },
      committee_rejected: {
        label: "Committee Rejected",
        className: "bg-red-100 text-red-700 border-red-200",
        icon: XCircle,
      },
      collection_initiated: {
        label: "Collection Initiated",
        className: "bg-teal-100 text-teal-700 border-teal-200",
        icon: CheckCircle,
      },
    };

    const config = statusConfig[status] || statusConfig.submitted;
    const Icon = config.icon;

    return (
      <Badge
        className={`${config.className} border px-4 py-2 flex items-center gap-2 w-fit text-sm`}
      >
        <Icon className="h-4 w-4" />
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading request details...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Request Not Found</h3>
          <Button onClick={() => navigate("/member/financial-aid-request-history")}>
            Back to History
          </Button>
        </Card>
      </div>
    );
  }

  // Print handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Print Styles */}
      <style>
        {`
          @media print {
            /* Hide navigation and buttons during print */
            .no-print {
              display: none !important;
            }
            
            /* Reset background for print */
            body {
              background: white !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            /* Remove shadows and borders for cleaner print */
            .print-container {
              box-shadow: none !important;
              padding: 0 !important;
            }
            
            /* Ensure cards print properly */
            .print-card {
              break-inside: avoid;
              page-break-inside: avoid;
              border: 1px solid #e5e7eb !important;
              margin-bottom: 1rem !important;
            }
            
            /* Header styling for print */
            .print-header {
              border-bottom: 2px solid #2563eb;
              padding-bottom: 1rem;
              margin-bottom: 1.5rem;
            }
            
            /* Ensure links show URL */
            a[href]::after {
              content: none;
            }
          }
        `}
      </style>
      
      <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 print-container">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="mb-6 print-header">
            <div className="flex items-center justify-between mb-4 no-print">
              <Button
                variant="ghost"
                onClick={() => navigate("/member/financial-aid-request-history")}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to History
              </Button>
              <Button
                variant="outline"
                onClick={handlePrint}
                className="flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                Print Form
              </Button>
            </div>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Request Details
              </h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  <span className="text-lg">
                    {request.requestMonth} {request.requestYear}
                  </span>
                </div>
                {request.caseType && (
                  <Badge className="bg-purple-100 text-purple-700 border-purple-200 border capitalize text-sm">
                    Case: {request.caseType.replace(/_/g, ' ')}
                  </Badge>
                )}
              </div>
            </div>
            {getStatusBadge(request.currentStatus)}
          </div>
        </div>

        {/* Brief Description */}
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Description
          </h2>
          <p className="text-gray-700">{request.briefDescription}</p>
        </Card>

        {/* Case-Specific Documents */}
        {request.caseSpecificDocuments && request.caseSpecificDocuments.length > 0 && (
          <Card className="p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Case-Specific Documents
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {request.caseSpecificDocuments.map((doc, index) => (
                <a
                  key={index}
                  href={doc.documentPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FileText className="h-6 w-6 text-purple-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 capitalize">
                      {doc.category?.replace(/_/g, ' ') || `Document ${index + 1}`}
                    </p>
                    <p className="text-sm text-gray-500">Click to view</p>
                  </div>
                  <Download className="h-5 w-5 text-gray-400" />
                </a>
              ))}
            </div>
          </Card>
        )}

        {/* Self-Declarations */}
        {request.selfDeclarations && request.selfDeclarations.length > 0 && (
          <Card className="p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Self-Declarations
            </h2>
            <div className="space-y-3">
              {request.selfDeclarations.map((declaration, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg"
                >
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-gray-800 capitalize">
                      {declaration.declarationType?.replace(/_/g, ' ')}
                    </p>
                    {declaration.acceptedAt && (
                      <p className="text-xs text-gray-500">
                        Accepted on {formatDate(declaration.acceptedAt)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Additional Case Fields */}
        {request.additionalCaseFields && Object.keys(request.additionalCaseFields).length > 0 && (
          <Card className="p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Additional Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(request.additionalCaseFields).map(([key, value]) => (
                <div key={key} className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 capitalize">{key.replace(/_/g, ' ')}</p>
                  <p className="font-medium text-gray-900">{value}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Status Details */}
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Status Details
          </h2>
          <div className="space-y-4">
            {request.statusDetails.map((status, index) => (
              <div
                key={index}
                className="p-4 border rounded-lg bg-gray-50 space-y-2"
              >
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="font-medium">
                    {formatDate(status.startDate)} - {formatDate(status.endDate)}
                  </span>
                </div>
                <p className="text-gray-800">{status.statusDescription}</p>
                {status.relatedDocument && (
                  <a
                    href={status.relatedDocument}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <FileImage className="h-4 w-4" />
                    View Related Document
                  </a>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Pay Slip */}
        {request.paySlipFile && (
          <Card className="p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              Pay Slip Document
            </h2>
            <a
              href={request.paySlipFile}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Download className="h-5 w-5" />
              View Pay Slip
            </a>
          </Card>
        )}

        {/* Additional Documents */}
        {request.additionalDocuments && request.additionalDocuments.length > 0 && (
          <Card className="p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Additional Documents
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {request.additionalDocuments.map((doc, index) => (
                <a
                  key={index}
                  href={doc.documentPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FileText className="h-6 w-6 text-blue-600" />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{doc.documentName}</p>
                    <p className="text-sm text-gray-500">Click to view</p>
                  </div>
                  <Download className="h-5 w-5 text-gray-400" />
                </a>
              ))}
            </div>
          </Card>
        )}

        {/* HQ Admin Review */}
        {request.hqAdminReview && request.hqAdminReview.decision !== "pending" && (
          <Card className="p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              HQ Admin Review
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-gray-500" />
                <span className="font-medium">{request.hqAdminReview.reviewerName}</span>
                <Badge
                  className={
                    request.hqAdminReview.decision === "approved"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }
                >
                  {request.hqAdminReview.decision}
                </Badge>
              </div>
              {request.hqAdminReview.notes && (
                <p className="text-gray-700 bg-gray-50 p-3 rounded">
                  {request.hqAdminReview.notes}
                </p>
              )}
              <p className="text-sm text-gray-500">
                Reviewed on {formatDate(request.hqAdminReview.reviewedAt)}
              </p>
            </div>
          </Card>
        )}

        {/* Committee Reviews */}
        {request.committeeReviews && request.committeeReviews.length > 0 && (
          <Card className="p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Committee Reviews
            </h2>
            <div className="space-y-4">
              {request.committeeReviews.map((review, index) => (
                <div key={index} className="p-4 border rounded-lg bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-gray-900">{review.memberName}</p>
                      <p className="text-sm text-gray-500">{review.memberDesignation}</p>
                    </div>
                    <Badge
                      className={
                        review.decision === "approved"
                          ? "bg-green-100 text-green-700"
                          : review.decision === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }
                    >
                      {review.decision}
                    </Badge>
                  </div>
                  {review.finalComment && (
                    <p className="text-gray-700 mb-2">{review.finalComment}</p>
                  )}
                  {review.isLocked && (
                    <p className="text-xs text-gray-500">
                      Submitted on {formatDate(review.reviewSubmittedAt)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Submission Info */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            Submission Information
          </h2>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="h-5 w-5" />
            <span>Submitted on {formatDate(request.submittedAt)}</span>
          </div>
        </Card>
        </div>
      </div>
    </>
  );
}
