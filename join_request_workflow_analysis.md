# Workflow Comparison: Join Request System

I have analyzed the Join Request Workflow and identified how the current system aligns with your requirements.

## Workflow Alignment Check

| Step | Requirement | Current Implementation | Status |
| :--- | :--- | :--- | :--- |
| 1 | New Member fills Join Request Form | `sfaFormSubmission` in `memberController.js` | ✅ Matches |
| 2 | Request sent to HQ Admin | `currentStage: "HQ"` in `Forms.js` | ✅ Matches |
| 3 | HQ Admin Approves | `updateLobbyApprovalStatus` in `lobbyAdminController.js` | ✅ Matches |
| 4 | Request sent to Division Admin | Sets `currentStage: "Division"` | ✅ Matches |
| 5 | Division Admin Approves | `updateDivisionApprovalStatus` in `divisionAdminController.js` | ✅ Matches |
| 6 | SFA ID Generated | `generateSfaId` in `divisionAdminController.js` | ✅ Matches |
| 7 | Member Activated | `user.membershipStatus` set to `"approved"` | ✅ Matches |

## Status Label Mapping Analysis

The logic follows your request exactly. However, there are some terminology differences in the UI that I suggest aligning to match your specific status names.

### Status Label Mappings

| Current Stage (Code) | Current UI Label | **Requested UI Status** |
| :--- | :--- | :--- |
| `HQ` | Lobby Verification | **Pending HQ Approval** |
| `Division` | Divisional Audit | **Pending Division Approval** |
| `Completed` | Processing | **Approved** |
| `rejected` | Rejected | **Rejected** |

### Potential Issues / Conflicts Identified:
*   **Role Names:** The UI uses "Lobby Admin" instead of "HQ Admin" in many places. I recommend standardizing to "HQ Admin".
*   **Approval State:** When an application is approved by the Division Admin but the SFA ID is still generating, it currently shows "Processing". I will change this to "Approved" as per your request.

---
**I have confirmed that the system logic follows your requested flow. Do you want me to update the frontend labels (Dashboard, Application status) to match these specific names now?**
