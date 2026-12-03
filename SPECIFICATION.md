# Campus Lost & Found

## Software Requirements Specification (SRS)

  Document field          Value
  ----------------------- --------------------------------
  Project                 Campus Lost & Found
  Document                `SPECIFICATION.md`
  Specification phase     P01-P04 --- Specification, Review, and Planning
  Version                 0.4 --- Approved authentication amendment
  Status                  Approved; authentication amendment approved for implementation
  Language                English
  Implementation status   Core prototype; authentication amendment in progress

> **Review notice:** The unresolved choices below have been resolved in
> the approved decisions section. Implementation is not authorized until
> the implementation plan is approved.

------------------------------------------------------------------------

## 1. Project Overview

### 1.1 Purpose

Campus Lost & Found is a responsive web application organized around campus workspaces. A campus administrator creates a campus workspace during onboarding and enters the campus location. People can browse reports for the relevant campus, while authorized university members can publish reports, communicate through private internal messaging, and coordinate the return of items.

The application aims to make lost-property recovery more organized,
accessible, and secure than informal methods such as group chats or
social media posts.

### 1.2 Problem Statement

When someone loses or finds an item on campus, information is often
scattered across university offices, student group chats, social media,
and word of mouth. This makes reports difficult to discover and makes it
harder to connect the person who lost an item with the person who found
it.

The proposed application centralizes reports and provides search,
messaging, claim handling, and moderation capabilities.

### 1.3 Project Goals

-   Provide a searchable catalogue of lost and found reports for the configured campus workspace.
-   Allow verified university members to create and manage reports.
-   Allow users to communicate privately through the application.
-   Provide a controlled claim and approval process for found items.
-   Notify users about relevant activity through in-app and email
    notifications.
-   Give administrators tools to moderate content and manage users.
-   Deliver a usable experience on desktop, tablet, and mobile browsers.

### 1.4 Out of Scope for the Initial Release

Unless added later, the first release will not include:
- Native iOS or Android applications.
- Cross-campus search or transfers of reports between campus workspaces.
- Payments, delivery, or shipping.
- Public display of users' personal contact details.
- AI-based image recognition or automatic item matching.
- Live location tracking or interactive campus maps.
- Integration with university identity-management systems beyond the selected membership-authorization process.

The campus-workspace model is being clarified: the current proposal uses a `Campus` entity so that each campus's reports and users can be scoped correctly. Whether multiple campus workspaces share one deployed platform remains an open decision.

------------------------------------------------------------------------

## 2. Stakeholders and User Roles

### 2.1 Guest

A guest is any visitor who has not signed in.

Guests can: - View public lost and found listings. - Search and filter
listings. - View public item details and approved images. - Register or
sign in.

Guests cannot: - Publish or manage reports. - Send messages. - Submit
claim requests. - Access private account information.

### 2.2 Verified University Member

A member is a student or staff member whose email address has been verified and whose university membership has been authorized under the campus policy. Any valid email domain may be used; domain matching does not establish university affiliation.

Members can: - Create lost-item and found-item reports. - Upload
multiple photos to a report. - View, edit, and close their own
reports. - Browse, search, and filter all public reports. - Start and
participate in internal conversations. - Submit claim requests for found
items. - Review and respond to claim requests on found-item reports they
published. - Receive in-app and email notifications. - Report
inappropriate content.

**Assumption:** Students and staff share the same application
permissions in the MVP. Their member type may be stored for future use,
but no different staff privileges are currently required.

### 2.3 Administrator

Administrators are trusted users responsible for platform operation.

Administrators can: - View and moderate reports. - Remove or hide
inappropriate reports. - Review content reported by users. - Suspend or
deactivate accounts when necessary. - View basic platform activity and
statistics. - Review moderation actions.

**Open decision:** The method for creating the first administrator
account and assigning subsequent administrator privileges must be
defined before implementation. Public self-registration must never grant
administrator privileges.

------------------------------------------------------------------------

## 3. Confirmed Product Decisions

The following decisions were explicitly selected during requirements
discussion.

  -----------------------------------------------------------------------
  Area                                Confirmed decision
  ----------------------------------- -----------------------------------
  Access                              Anyone can browse; only registered
                                      university members can report items

  Identity verification               Any email domain accepted; email verification plus a separate campus-membership authorization rule

  Contact                             Internal messaging system

  Scope                               Campus workspace with administrator-configured location

  Platform                            Responsive web application

  Campus setup                         Campus administrator creates a campus workspace and enters its location

  Claims                              Claim request followed by approval

  Photos                              Maximum 5 photos and 100 MB combined per report

  Moderation                          Reports are published
                                      automatically; administrators
                                      moderate afterward

  Notifications                       Both in-app and email notifications

  Technology stack                    React, Node.js/Express, PostgreSQL, and Prisma approved

  Specification language              English specification; UI in English, Japanese, French, and Spanish
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Functional Requirements

Requirements are assigned IDs so that they can be referenced during
design, implementation, and testing.

### 4.1 Campus Workspace Setup

- **FR-00 — Create campus workspace:** A campus administrator shall be able to create a campus workspace and enter the campus name and location during campus onboarding.
- **FR-00A — Campus configuration:** The configured campus location shall be available when members create reports and when users filter reports by location.
- **FR-00B — Campus data isolation:** Users, reports, messages, and administrative actions shall be associated with the correct campus workspace. Cross-campus access shall not be allowed unless explicitly authorized.

### 4.2 Registration and Authentication

-   **FR-01 --- Registration:** The system shall allow a visitor to create an account using the required registration details and any valid email address, regardless of its domain.
-   **FR-02 --- Email verification:** The system shall send a verification link or code to the submitted email address.
-   **FR-03 --- Verification enforcement:** The system shall prevent unverified accounts from publishing reports, messaging, or submitting claims. Email verification alone does not prove university membership; a separate campus-membership authorization rule must also be satisfied.
-   **FR-04 --- Sign in and sign out:** Verified members shall be able
    to sign in and sign out securely.
-   **FR-05 --- Password recovery:** Users shall be able to request a
    secure password reset.
-   **FR-06 --- Account profile:** Members shall be able to view and
    update permitted profile information.
-   **FR-07 --- Role enforcement:** The system shall distinguish guests,
    members, and administrators and enforce their permissions.

### 4.3 Public Listings, Search, and Filtering

-   **FR-08 --- Public browsing:** Guests and members shall be able to
    browse published lost and found reports without signing in.
-   **FR-09 --- Search:** Users shall be able to search reports using
    keywords.
-   **FR-10 --- Filters:** Users shall be able to filter reports by
    report type, category, date, and campus location.
-   **FR-11 --- Sorting:** Users should be able to sort results by most
    recent first.
-   **FR-12 --- Item details:** Each public report shall have a detail
    page showing its permitted information and photos.
-   **FR-13 --- Visibility:** Reports that are hidden, removed, or
    otherwise unavailable shall not appear in public search results.

### 4.4 Lost and Found Reports

-   **FR-14 --- Create report:** A verified member shall be able to
    create either a lost-item report or a found-item report.
-   **FR-15 --- Required report information:** A report shall include report type, item title, category, description, relevant date, and a location within the configured campus.
-   **FR-16 --- Photos:** A member shall be able to attach up to five photos to a report, with a maximum combined upload size of 100 MB per report. The application shall validate file type and size. A per-file size limit and accepted formats must also be configured.
-   **FR-17 --- Automatic publication:** A valid report shall become
    publicly visible after successful submission, without prior
    administrator approval.
-   **FR-18 --- Edit own report:** A member shall be able to edit
    reports they created.
-   **FR-19 --- Delete or close own report:** A member shall be able to
    close or request deletion of their own report, subject to the
    application's retention rules.
-   **FR-20 --- Report status:** Reports shall have a defined lifecycle,
    at minimum distinguishing active and resolved reports.
-   **FR-21 --- Ownership enforcement:** A member shall not be able to
    edit or delete another member's report unless an administrator
    action is authorized.

### 4.5 Internal Messaging

-   **FR-22 --- Start conversation:** A signed-in member shall be able
    to start a private conversation in the context of a report.
-   **FR-23 --- Send and receive messages:** Conversation participants
    shall be able to exchange text messages.
-   **FR-24 --- Conversation inbox:** Members shall be able to view
    conversations in which they participate.
-   **FR-25 --- Access control:** Only conversation participants and
    specifically authorized administrators, if an abuse investigation
    process is approved, may access a conversation.
-   **FR-26 --- Privacy:** Personal email addresses and other private
    contact details shall not be displayed publicly by default.
-   **FR-27 --- Message notifications:** Recipients shall be notified
    about new messages through the configured notification channels.

### 4.6 Claim and Recovery Process

-   **FR-28 --- Submit claim:** A verified member shall be able to
    submit a claim request on a found-item report.
-   **FR-29 --- Claim explanation:** A claim request shall allow the
    claimant to provide information supporting their ownership of the
    item.
-   **FR-30 --- Review claim:** The member who published the found-item
    report shall be able to review incoming claim requests.
-   **FR-31 --- Claim decision:** The report publisher shall be able to
    accept or reject a claim request.
-   **FR-32 --- Claim status:** Claim requests shall have statuses such
    as pending, accepted, and rejected.
-   **FR-33 --- Recovery completion:** After the item has been returned,
    the relevant report shall be markable as resolved.
-   **FR-34 --- Authorization:** Only authorized participants shall be
    able to view or act on a claim request.

**Proposed workflow distinction:** Formal claims apply to found-item
reports, because the claimant is asserting ownership of an item reported
as found. For a lost-item report, another member can contact the
reporter through internal messaging if they believe they have found a
match. This distinction needs confirmation.

### 4.7 Notifications

-   **FR-35 --- In-app notifications:** The system shall provide an
    in-app notification area for relevant account activity.
-   **FR-36 --- Email notifications:** The system shall send email
    notifications for selected important events.
-   **FR-37 --- Notification events:** Initial notification events
    should include new messages, claim submissions, claim decisions, and
    relevant report status changes.
-   **FR-38 --- Notification links:** Where appropriate, a notification
    shall link to the relevant report, conversation, or claim.
-   **FR-39 --- Notification preferences:** Users should be able to
    control non-essential email notifications.

### 4.8 Moderation and Administration

-   **FR-40 --- Automatic publication and later moderation:** Reports
    shall be published automatically after validation.
-   **FR-41 --- Report content flagging:** Members shall be able to flag
    inappropriate or suspicious reports.
-   **FR-42 --- Moderation queue:** Administrators shall be able to
    review flagged reports and relevant reports requiring attention.
-   **FR-43 --- Moderation actions:** Administrators shall be able to
    hide or remove reports and record a reason for the action.
-   **FR-44 --- User management:** Administrators shall be able to
    review accounts and take authorized actions such as suspension.
-   **FR-45 --- Audit trail:** Important administrative actions should
    be recorded with actor, action, target, reason, and timestamp.

### 4.9 Basic Dashboard and Statistics

-   **FR-46 --- Member dashboard:** Members shall be able to see their
    reports, claim activity, and conversations.
-   **FR-47 --- Admin overview:** Administrators should be able to see
    basic counts, such as active reports, resolved reports, users, and
    flagged reports.

------------------------------------------------------------------------

## 5. Proposed Data Requirements

The following is a conceptual data model, not a final database schema.
Exact field types, constraints, indexes, and deletion policies will be
defined during detailed design.

  -------------------------------------------------------------------------
  Entity                    Purpose                 Example attributes
  ------------------------- ----------------------- -----------------------
  User                      Account and profile     id, name, email,
                                                    password_hash,
                                                    member_type, role,
                                                    email_verified,
                                                    account_status

  ItemReport                Lost or found report    id, creator_id, type,
                                                    title, description,
                                                    category_id, location,
                                                    event_date, status,
                                                    created_at

  Category                  Standard item           id, name
                            categories              

  ItemImage                 Photos attached to a    id, report_id,
                            report                  storage_key,
                                                    uploaded_at

  Conversation              Private discussion      id, report_id,
                            linked to a report      created_at

  ConversationParticipant   Users participating in  conversation_id,
                            a conversation          user_id

  Message                   Message within a        id, conversation_id,
                            conversation            sender_id, body,
                                                    created_at, read_at

  Claim                     Claim request for a     id, report_id,
                            found item              claimant_id, status,
                                                    explanation,
                                                    decision_at

  Notification              In-app notification     id, recipient_id, type,
                                                    related_resource_id,
                                                    read_at, created_at

  ReportFlag                User-submitted          id, report_id,
                            moderation flag         reporter_id, reason,
                                                    status, created_at

  ModerationAction          Administrative action   id, admin_id,
                            history                 target_type, target_id,
                                                    action, reason,
                                                    created_at
  -------------------------------------------------------------------------

### 5.1 Main Relationships

-   One user can create many item reports.
-   One category can be associated with many item reports.
-   One item report can have many images.
-   One item report can have many conversations, subject to the chosen
    conversation rules.
-   One conversation can have multiple participants and messages.
-   One found-item report can receive multiple claim requests.
-   One user can receive many notifications.
-   One report can receive many flags and moderation actions.

### 5.2 Data and Privacy Considerations

-   Passwords must never be stored in plaintext.
-   University email verification status must be stored.
-   Public report pages must not expose private account fields.
-   Uploaded image files should be stored in object/file storage, not
    directly as large database blobs.
-   Message and claim data must be accessible only to authorized users.
-   Data retention and account deletion behavior must be defined before
    release.

------------------------------------------------------------------------

## 6. User Interface and Navigation

The application shall use a responsive layout and consistent navigation.

### 6.1 Campus Setup and Public Pages\n\n**Campus setup (campus administrator):** During campus onboarding, the campus administrator creates the campus workspace/account and enters the campus name and location. The campus location is then available to reports and location filters. The exact meaning of a campus account versus an administrator's personal account remains to be confirmed.

1.  **Home page**
    -   Project introduction.
    -   Search entry point.
    -   Recent lost and found reports.
    -   Links to browse reports and sign in.
2.  **Browse reports**
    -   Report cards.
    -   Search bar.
    -   Filters for type, category, date, and location.
    -   Sorting and pagination or progressive loading.
3.  **Report details**
    -   Item title, type, description, category, date, location, and
        photos.
    -   Appropriate action to sign in, message, or submit a claim.
4.  **Registration and sign-in**
    -   Registration form.
    -   University email verification flow.
    -   Sign-in and password reset.

### 6.2 Member Pages

5.  **Create/edit report**
    -   Lost or found selection.
    -   Item information.
    -   Multiple image upload.
    -   Validation feedback.
6.  **My dashboard**
    -   User's reports and statuses.
    -   Claim activity.
    -   Recent conversations and notifications.
7.  **Messages**
    -   Conversation list.
    -   Conversation view and message composer.
8.  **Claims**
    -   Incoming claim requests for a member's found reports.
    -   Claims submitted by the member.
    -   Claim status and decision actions where authorized.
9.  **Profile and settings**
    -   Basic profile information.
    -   Account settings.
    -   Notification preferences.

### 6.3 Administrator Pages

10. **Admin dashboard**
    -   Overview statistics.
    -   Flagged reports.
    -   Moderation actions.
    -   User management.

------------------------------------------------------------------------

## 7. Non-Functional Requirements

-   **NFR-01 --- Responsive design:** Core workflows shall work on
    common desktop, tablet, and mobile screen sizes.
-   **NFR-02 --- Usability:** Forms shall provide clear labels,
    validation messages, and understandable error states.
-   **NFR-03 --- Performance:** Common browsing and search actions
    should feel responsive under the expected academic-project load.
    Specific performance targets remain to be agreed.
-   **NFR-04 --- Security:** The system shall use secure authentication,
    authorization checks, input validation, and safe file handling.
-   **NFR-05 --- Privacy:** Private messages, claims, and account
    information shall not be exposed to unauthorized users.
-   **NFR-06 --- Accessibility:** The interface should follow WCAG 2.2
    AA principles where practical, including keyboard navigation,
    labels, contrast, and meaningful alternative text.
-   **NFR-07 --- Reliability:** The application should handle failed
    requests and unavailable services gracefully.
-   **NFR-08 --- Maintainability:** Code should be organized into clear
    modules with documented interfaces and consistent naming.
-   **NFR-09 --- Testability:** Core business rules and API behavior
    shall be covered by automated tests.
-   **NFR-10 --- Compatibility:** The application shall support current
    major versions of common browsers.
-   **NFR-11 --- Data integrity:** Relationships and state transitions
    shall be validated by the backend and database.
-   **NFR-12 --- Auditability:** Important moderation and claim
    decisions should have traceable records.

------------------------------------------------------------------------

## 8. Proposed Technology Stack

The project owner has approved the React, Node.js/Express, PostgreSQL, and Prisma stack direction. Specific versions and hosting providers remain to be selected.

  -----------------------------------------------------------------------
  Layer                   Recommended technology  Purpose
  ----------------------- ----------------------- -----------------------
  Frontend                React                   Component-based
                                                  responsive interface

  Styling                 Tailwind CSS            Consistent responsive
                                                  styling

  Backend                 Node.js with Express    REST API and business
                                                  logic

  Language                JavaScript or           Shared development
                          TypeScript              language

  Database                PostgreSQL              Relational application
                                                  data

  Database access         Prisma ORM              Schema management and
                                                  queries

  Authentication          Secure server sessions  User authentication
                          or JWT                  

  Password hashing        Argon2id or bcrypt      Password protection

  Image storage           Cloudinary or Supabase  Uploaded item photos
                          Storage                 

  Email                   Resend, SendGrid, or    Verification and email
                          SMTP provider           notifications

  API testing             Postman                 Manual API validation

  Automated testing       Vitest/Jest and         Unit and API
                          Supertest               integration tests

  Version control         Git and GitHub          Source control and
                                                  collaboration

  Frontend deployment     Vercel                  Web frontend hosting

  Backend deployment      Render or similar       API hosting

  Database hosting        Managed PostgreSQL      Production database
  -----------------------------------------------------------------------

### 8.1 Approved Stack Direction

The project owner has approved Supabase Auth and PostgreSQL, a Node.js/Express
API, responsive HTML/CSS/JavaScript, Render deployment, Git/GitHub, and the
OpenAI API only for optional AI features. React and Prisma are not required
for this implementation.

### 8.2 Alternatives

-   **Frontend:** Vue or Angular could replace React.
-   **Backend:** Django/DRF or Java/Spring Boot could replace
    Node/Express.
-   **Database:** MySQL could replace PostgreSQL.
-   **Full-stack alternative:** Supabase can provide PostgreSQL,
    authentication, and storage, reducing custom backend work. This may
    be faster but offers less practice building backend services from
    scratch.
-   **Deployment:** A single platform that hosts frontend, API, and
    database may simplify deployment for a student project.

**Recommendation:** Use React, Node.js/Express, PostgreSQL, and Prisma
if the learning objective includes building and understanding a separate
backend and REST API.

------------------------------------------------------------------------

## 9. Authentication and Security Design

### 9.1 University Email Verification

- Registration shall accept any valid email address, regardless of domain.
-   A verification link or code shall be sent to the submitted address.
-   The account shall remain unverified until the verification step
    succeeds.
-   Unverified users shall not be allowed to create reports, message, or
    submit claims.
-   Verification tokens shall expire and be single-use.

**Confirmed:** No email-domain allowlist will be enforced. Any valid email domain may be used.

**Critical unresolved membership decision:** Because any email domain is accepted, email verification proves control of an email address but does not prove the user is a student or staff member. Before member-only privileges are granted, the campus must authorize membership. Options include manual campus-administrator approval after email verification, campus-issued invitation codes, or an official roster/integration.

**Identity clarification:** Email verification confirms control of the submitted email address. It does not validate a student/staff ID or independently prove university membership. A separate campus-membership authorization process is therefore required.

### 9.2 Security Controls

-   Hash passwords using Argon2id or bcrypt with appropriate
    configuration.
-   Use HTTPS in deployed environments.
-   Enforce role and ownership checks on the backend for every protected
    operation.
-   Validate and sanitize user input.
-   Protect against SQL injection through parameterized queries or safe
    ORM use.
-   Apply CSRF protection where cookie-based sessions are used.
-   Apply rate limits to authentication, messaging, and other
    abuse-prone endpoints.
-   Restrict image formats and file sizes; validate actual file content
    rather than trusting file extensions.
-   Enforce a maximum of five images and 100 MB combined per report at
    both API and storage layers. Define a per-file size limit to protect
    performance and hosting costs.
-   Store secrets in environment variables or a secrets manager, never
    in source control.
-   Use secure, HttpOnly, and appropriate SameSite cookie settings if
    cookie sessions are selected.
-   Avoid exposing stack traces or sensitive internal details to users.
-   Keep dependencies updated and review known vulnerabilities.

------------------------------------------------------------------------

## 10. Proposed REST API Groups

These are proposed endpoint groups for design planning. Exact routes,
request schemas, and response formats will be defined during API design.

  -----------------------------------------------------------------------
  API group                           Example operations
  ----------------------------------- -----------------------------------
  `/auth`                             Register, verify email, sign in,
                                      sign out, password reset

  `/users`                            View and update permitted profile
                                      information

  `/reports`                          Create, browse, search, filter,
                                      view, update, close reports

  `/categories`                       List item categories

  `/uploads`                          Upload and remove report photos

  `/conversations`                    Create and list conversations

  `/messages`                         Send and retrieve messages

  `/claims`                           Submit, list, accept, and reject
                                      claims

  `/notifications`                    List notifications and mark as read

  `/flags`                            Submit and review content flags

  `/admin`                            Moderation, user management, and
                                      overview statistics
  -----------------------------------------------------------------------

All protected endpoints must enforce authentication and authorization on
the server. Hiding a button in the frontend is not sufficient security.

------------------------------------------------------------------------

## 11. Testing Strategy

### 11.1 Unit Tests

Test isolated business logic, including: - Report validation. - Claim
state transitions. - Permission checks. - Notification generation
rules. - Search and filter parameter validation.

### 11.2 Integration Tests

Test interactions among API, database, and services: - Registration and
email verification. - Report creation and image metadata persistence. -
Conversation and message access control. - Claim submission and
decision. - Moderation actions. - Notification creation.

### 11.3 End-to-End Tests

Test complete user journeys: - Guest browses and searches reports. -
Member registers and verifies an email address. - Member publishes a
lost or found report with photos. - Another member contacts the report
creator. - A member submits a claim on a found report. - The report
publisher accepts or rejects the claim. - The report is marked
resolved. - Administrator reviews and hides a flagged report.

### 11.4 Manual Testing

-   Responsive layout on desktop and mobile.
-   Browser compatibility.
-   Invalid form submissions.
-   Oversized or unsupported image uploads.
-   Unauthorized access attempts.
-   Email delivery and verification expiry.
-   Empty states and network/server errors.

------------------------------------------------------------------------

## 12. Deployment and Operations

### 12.1 Environments

The project should have at least: - **Development:** Local development
environment. - **Production/demo:** Deployed application used for final
presentation.

A separate staging environment is optional.

### 12.2 Deployment Plan

1.  Create and configure the Git repository.
2.  Configure frontend and backend environment variables.
3.  Provision a managed PostgreSQL database.
4.  Configure image storage.
5.  Configure the email provider and verified sending domain.
6.  Apply database migrations.
7.  Deploy the backend API.
8.  Deploy the frontend.
9.  Configure HTTPS and allowed frontend/backend origins.
10. Run smoke tests against the deployed application.

### 12.3 Operational Considerations

-   Database backups should be enabled where supported.
-   Application logs should avoid passwords, tokens, and private message
    content.
-   Errors should be logged with enough context for debugging.
-   Email and image-storage service failures should be handled
    gracefully.
-   Production secrets must not be committed to Git.

------------------------------------------------------------------------

## 13. MVP Scope and Future Enhancements

### 13.1 Essential MVP

The initial release should include:

-   Guest browsing.
-   Registration with any valid email domain and email verification, followed by the separately defined campus membership authorization.
-   Member sign-in and sign-out.
-   Lost and found report creation.
-   Up to five image uploads per report, with a maximum combined size of 100 MB.
-   Public listings and item detail pages.
-   Search and filters.
-   Member dashboard and own-report management.
-   Internal messaging.
-   Claim requests and approval for found items.
-   Recovery/resolved status.
-   In-app and email notifications for core events.
-   Admin moderation and basic user management.
-   Responsive layout with English (default), Japanese, French, and Spanish interface options.
-   Automated tests and deployment.

### 13.2 Optional Future Enhancements

-   AI-assisted matching of lost and found reports.
-   Real-time messaging and presence indicators.
-   Push notifications.
-   Campus map and location pins.
-   Advanced analytics and exportable reports.
-   University single sign-on integration.
-   Multiple campuses or universities.
-   Multilingual interface supporting English (default), Japanese, French, and Spanish.
-   Image similarity search.
-   More advanced moderation workflows.

------------------------------------------------------------------------

## 14. Acceptance Criteria

The MVP will be considered acceptable when the following conditions are
demonstrated:

1.  A campus administrator can create a campus workspace and configure its location.
2.  A guest can browse, search, and filter public reports without an account.
2.  A visitor can register using any valid email address, regardless of domain.
3.  A newly registered account must verify its email and satisfy the campus membership-authorization rule before using member-only features.
4.  An authenticated member can create a lost-item report.
5.  An authenticated member can create a found-item report.
6.  A report can contain no more than five valid photos, with a combined upload size no greater than 100 MB.
7.  A successfully submitted report becomes publicly visible without
    prior admin approval.
8.  A member can edit or close their own report but cannot modify
    another member's report.
9.  Users can search and filter reports by the supported fields.
10. A member can start a private conversation in the context of a
    report.
11. A user who is not a conversation participant cannot read that
    conversation.
12. A verified member can submit a claim request for a found-item
    report.
13. The report publisher can accept or reject a claim.
14. Unauthorized users cannot view or decide private claim requests.
15. Relevant in-app and email notifications are generated for supported
    events.
16. A user can flag an inappropriate report.
17. An administrator can review a flagged report and take a moderation
    action.
18. Important moderation actions are recorded.
19. Core pages and workflows are usable on desktop and mobile.
20. Automated tests cover the main business rules and critical API
    flows.
21. The application is deployed and the main user journeys work in the
    deployed environment.

------------------------------------------------------------------------

## 15. Assumptions and Open Decisions

The following points have not yet been confirmed. They must be resolved
or explicitly accepted before implementation.

  ------------------------------------------------------------------------------
  ID                Topic             Current assumption or    Status
                                      proposal                 
  ----------------- ----------------- ------------------------ -----------------
  OD-01             University email  One or more approved     Open
                    domain            university domains will  
                                      be configured            

  OD-02             User roles        Students and staff have  Assumption
                                      the same MVP permissions 

  OD-03             Administrator     First admin is created   Open
                    provisioning      through a controlled     
                                      setup process            

  OD-04             Campus locations  A predefined list of     Proposed
                                      campus buildings/areas   
                                      will be used             

  OD-05             Report categories Initial categories will  Proposed
                                      be predefined and        
                                      admin-manageable         

  OD-06             Image limits      Maximum file size, image Open
                                      count, and accepted      
                                      formats are not set      

  OD-07             Claim workflow    Formal claims apply to   Proposed; confirm
                                      found reports; lost      
                                      reports use messaging to 
                                      coordinate a possible    
                                      match                    

  OD-08             Claim proof       Claimant can provide a   Open
                                      private explanation;     
                                      whether additional proof 
                                      is required is undecided 

  OD-09             Claim approval    Publisher of the found   Proposed
                                      report reviews the claim 

  OD-10             Conversation      Conversations are        Open
                    rules             associated with reports; 
                                      exact participant and    
                                      duplicate-conversation   
                                      rules are undecided      

  OD-11             Admin access to   Administrators do not    Open
                    messages          routinely read private   
                                      messages;                
                                      abuse-investigation      
                                      access policy is         
                                      undecided                

  OD-12             Email             Core events send email;  Proposed
                    notifications     exact event list and     
                                      user preferences need    
                                      final definition         

  OD-13             Report retention  Retention and deletion   Open
                                      policy for resolved      
                                      reports and closed       
                                      accounts is undecided    

  OD-14             Moderation        Reports publish          Open
                    response          immediately; response    
                                      time and escalation      
                                      policy are undecided     

  OD-15             Performance       Expected concurrent      Open
                    targets           users and measurable     
                                      response-time targets    
                                      are not supplied         

  OD-16             Language of UI    The specification is     Open
                                      English; the             
                                      application's interface  
                                      language is not yet      
                                      confirmed                

  OD-17             Stack             React, Express,          Proposed
                                      PostgreSQL, and Prisma   
                                      are recommendations, not 
                                      final approved           
                                      constraints              

  OD-18             Deployment        Suggested hosting        Proposed
                    providers         providers are not yet    
                                      selected                 
  ------------------------------------------------------------------------------

### 15.1 Important Clarifications

- **Email domains:** All valid email domains are accepted; there is no university-domain allowlist.
- **Campus membership:** Email verification is not proof of university membership. A separate membership authorization method is required before a user can report, message, or claim.
- **Campus setup:** The campus administrator enters the campus location while creating the campus workspace. Whether this is a single-campus deployment or a shared multi-campus platform remains open.
- **Images:** Each report supports up to five images and a maximum combined upload size of 100 MB. A per-image cap and accepted formats remain open.
- **Languages:** The interface supports English by default, with Japanese, French, and Spanish selectable.
- **Stack:** React, Node.js/Express, PostgreSQL, and Prisma are approved technology choices; exact versions and hosting providers remain open.

-   **Identity:** Any email domain is accepted. Email verification must be followed by a separate campus-membership authorization step; the exact method remains open.
-   **Claims:** The proposed distinction between claims on found reports
    and messaging on lost reports should be confirmed to avoid ambiguous
    workflows.
-   **Privacy:** The policy for administrator access to private messages
    must be settled before deployment.
-   **Notifications:** Email notifications should not reveal sensitive
    claim details or private message contents in email previews.
-   **Moderation:** Automatic publication means the system needs a clear
    post-publication reporting, hiding, and review process.

------------------------------------------------------------------------

### 15.2 Additional Confirmed Decisions and Remaining Questions

- **Confirmed — Email domains:** All valid email domains are accepted; there is no university-domain allowlist.
- **Confirmed — Campus location setup:** The campus administrator enters the campus location during campus setup.
- **Confirmed — Images:** Maximum five images per report and 100 MB combined per report.
- **Confirmed — Languages:** English is the default interface language; Japanese, French, and Spanish are selectable.
- **Confirmed — Stack direction:** React, Node.js/Express, PostgreSQL, and Prisma are approved.

The following decisions still require confirmation:

1. **Campus membership authorization:** Since every email domain is accepted, should the campus administrator manually approve each member after email verification, or should the system use invitation codes or an official roster?
2. **Campus account model:** Does each campus administrator create a separate campus workspace on one shared platform, or is the application intended to be deployed separately for one campus at a time? The current data model proposes a `Campus` entity, which supports campus-scoped data.
3. **Campus location format:** Should the administrator enter a postal address, map pin/coordinates, buildings/areas, or all of these?
4. **Image rules:** What image formats are accepted, and what is the maximum size of an individual image? The confirmed 100 MB is the combined maximum across up to five images.
5. **UI translation:** Who will provide and maintain Japanese, French, and Spanish translations? Are item descriptions and user-generated content expected to be translated, or only the application interface?
6. **Claim proof:** Should proof be a text answer, a private image/document attachment, or either? Sensitive proof should only be visible to authorized claim reviewers and should have a retention policy.
7. **Stack details:** The technology direction is approved, but the exact versions and deployment providers remain open.

---

## 16. Proposed Development Milestones

The following order is suggested; it is not an implementation commitment
or time estimate.

  Phase   Deliverable
  ------- ------------------------------------------
  P01     Requirements specification and approval
  P02     UI wireframes and navigation design
  P03     Database model and API contract
  P04     Project setup and authentication
  P05     Reports, uploads, search, and filters
  P06     Messaging and claim workflows
  P07     Notifications and administration
  P08     Testing, security review, and bug fixing
  P09     Deployment and final documentation

Each phase should be reviewed before moving to the next where
appropriate.

------------------------------------------------------------------------

## 17. Resolved Decisions

The following previously open decisions have been resolved for this
project:

- **Campus membership authorization:** Verified Google email whose exact
  domain matches a configured campus; the campus setup flow is described in
  Section 19 and supersedes invitation codes.
- **Campus deployment model:** A shared platform with multiple campus workspaces.
- **Campus location format:** Coordinates or a map pin.
- **Image rules:** JPEG, PNG, and WebP; 20 MB per image; maximum five images
  and 100 MB combined.
- **Claim proof:** Private text plus an optional image or document.
- **UI languages:** English by default, with Japanese, French, and Spanish
  selectable. The interface may initially ship with English and language
  keys prepared for translation.
- **Implementation stack:** Supabase Auth/PostgreSQL, Node.js/Express,
  HTML/CSS/JavaScript, VS Code, Git/GitHub, Render, and OpenAI API only for
  optional AI features.
- **GitHub repository:** Public, named `Lost & Found`.

These resolutions supersede conflicting examples in the open-decision
table. Other open decisions remain subject to the implementation plan and
owner approval.

------------------------------------------------------------------------

## 18. Approval Checklist

Before implementation, the project owner should review and confirm:

-   [ ] Project purpose and scope are correct.
-   [ ] User roles and permissions are correct.
-   [ ] Functional requirements cover the intended MVP.
-   [ ] Claim and recovery workflow is correct.
-   [ ] Data model covers the necessary information.
-   [ ] UI pages and navigation are sufficient.
-   [ ] Security and privacy requirements are acceptable.
-   [ ] Technology stack is approved or alternatives are selected.
-   [ ] Deployment approach is acceptable.
-   [ ] Open decisions have been resolved or explicitly accepted as
    assumptions.

### Approval Status

**Requirements status: APPROVED FOR IMPLEMENTATION**

The authentication amendment below was explicitly approved with its revised
implementation plan. Other legacy requirements remain subject to the scope
described in the approved implementation plan.

------------------------------------------------------------------------

## 19. Approved Authentication and Campus-Onboarding Amendment

This amendment supersedes conflicting account, identity, campus membership,
and invitation-code requirements above.

### 19.1 Student sign-in and membership

- The sign-in page shall provide distinct **Student sign in / sign up** and
  **Campus admin** choices.
- Student users shall authenticate through Google OAuth and must have a
  verified Google email.
- A first-time Google sign-in creates the authentication account
  automatically.
- A student is approved automatically only when the complete email domain
  matches a configured campus domain (case-insensitive exact match). Email
  suffix lookalikes and unverified email addresses shall not be accepted.
- Authentication remains mandatory. “Automatic” means no manual membership
  approval after domain verification; it does not mean anonymous access.

### 19.2 Campus administrator and setup

- Public sign-up shall not grant a campus administrator role.
- A campus administrator shall authenticate with a verified Google email and
  request campus setup for the exact domain of that email.
- The platform owner shall receive an email with a generated setup link and
  may forward that link to the requesting campus administrator.
- The one-use setup link shall be cryptographically random, stored as a hash,
  expire after 48 hours, and be bound to the requesting verified Google
  account.
- Redeeming the link shall let the requesting administrator enter the
  university/workplace name, campus name, map coordinates, and optional
  buildings or areas. Successful redemption creates the campus and assigns
  its administrator role.
- Other verified Google users at the exact configured domain shall be
  automatically approved as members when they sign in.

### 19.3 Profile identity

- The username shall be generated from the email prefix and shall not be
  editable.
- The profile photo shall come from Google account metadata, be read-only,
  and fall back to an initial when Google does not provide a photo.
- The application shall not provide user settings to change the username or
  profile photo.

### 19.4 Security and deployment

- Normal database operations shall use the verified user's bearer token and
  RLS.
- The Supabase service-role key shall remain server-only and shall be limited
  to trusted setup-token fulfillment and campus/profile provisioning.
- Setup-request emails shall use a configured Resend sender. Owner email,
  Resend API key, service-role key, and other deployment values shall be
  environment configuration only, never source-controlled.
- Report reads and writes shall be restricted to the authenticated user's
  campus.

### 19.5 Acceptance criteria

- The sign-in page presents separate student and campus-administrator paths.
- Student and campus-administrator access uses verified Google OAuth.
- Students at a configured exact campus domain are approved automatically;
  unrelated domains and signed-out requests are denied.
- A campus administrator cannot obtain the role through public sign-up alone.
- The campus setup request emails the owner a one-use 48-hour link; a different
  Google account and a reused or expired link cannot create a campus.
- A valid campus setup records workplace name, campus name, coordinates,
  optional buildings, email domain, and campus administrator.
- The generated email-prefix username and provider photo are read-only.
- Report access and operations are isolated by campus.

**End of specification.**
