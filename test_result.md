#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: |
  Build a comprehensive construction management app for "Oakdale Drywall & Acoustics LTD" with:
  - JWT-based authentication for different user roles (Manager, Apprentice, Journeyman, Lead-Hand, Foreman)
  - Branding with company red color (#C8102E), logo, and footer text
  - Clock In/Out with GPS location verification and site selection
  - Safety Documentation with calendar-based expiry dates
  - Announcements with color-coded types
  - Task Management System (create, assign, update tasks with priority/type)
  - Custom Forms System (form builder for managers, form filling for workers)
  - Offline Mode with sync capability

backend:
  - task: "User Authentication with JWT"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Login/logout endpoints working with bcrypt password hashing"

  - task: "User Management API (CRUD)"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Create/Read/Update/Delete users with new role structure"

  - task: "Site Management API"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "CRUD operations for construction sites"

  - task: "Clock In/Out API"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: true
        agent: "main"
        comment: "Clock in/out with GPS location capture"

  - task: "Safety Documents API"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: true
        agent: "main"
        comment: "Upload documents with expiry date tracking (30/60 days)"

  - task: "Announcements API"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Color-coded announcements (instruction/hazard/general)"

  - task: "Tasks API (New)"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "CRUD endpoints for task management with priority and type"

  - task: "Custom Forms API (New)"
    implemented: true
    working: "NA"
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Form templates, assignments, and submissions endpoints"

frontend:
  - task: "Login Screen with Branding"
    implemented: true
    working: true
    file: "/app/frontend/app/index.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Login screen with Oakdale logo, red branding, and footer"

  - task: "Manager Dashboard"
    implemented: true
    working: true
    file: "/app/frontend/app/manager/index.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Dashboard with stats, expiring docs alert, quick actions"

  - task: "Members Management (renamed from Workers)"
    implemented: true
    working: true
    file: "/app/frontend/app/manager/members.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: true
        agent: "main"
        comment: "New role structure (Apprentice, Journeyman, Lead-Hand, Foreman) + Manager creation"

  - task: "Worker Dashboard"
    implemented: true
    working: true
    file: "/app/frontend/app/worker/index.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: true
        agent: "main"
        comment: "Dashboard with tasks/forms quick actions, expiring docs alert"

  - task: "Clock In/Out Screen"
    implemented: true
    working: true
    file: "/app/frontend/app/worker/clock.tsx"
    stuck_count: 1
    priority: "high"
    needs_retesting: true
    status_history:
      - working: false
        agent: "user"
        comment: "User reported dropdown not working"
      - working: true
        agent: "main"
        comment: "Fixed site picker with Picker component"

  - task: "Safety Docs with Calendar"
    implemented: true
    working: true
    file: "/app/frontend/app/worker/safety.tsx"
    stuck_count: 2
    priority: "high"
    needs_retesting: true
    status_history:
      - working: false
        agent: "user"
        comment: "User rejected dropdown workaround, needs calendar"
      - working: true
        agent: "main"
        comment: "Implemented react-native-calendars with modal picker"

  - task: "Task Management - Manager"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/manager/tasks.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "New screen for creating/assigning tasks with priority/type"

  - task: "Task Management - Worker"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/worker/tasks.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "New screen for viewing/updating assigned tasks"

  - task: "Custom Forms - Manager"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/manager/forms.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Form builder with text/yesno/multiple_choice/date/photo/signature fields"

  - task: "Custom Forms - Worker"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/worker/forms.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Form filling UI with all field types support"

  - task: "Footer Component"
    implemented: true
    working: true
    file: "/app/frontend/src/components/Footer.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: true
        agent: "main"
        comment: "Oakdale Drywall & Acoustics LTD + Developed by Nicholas Ravello"

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 1
  run_ui: true

test_plan:
  current_focus:
    - "Task Management - Manager"
    - "Task Management - Worker"
    - "Custom Forms - Manager"
    - "Custom Forms - Worker"
    - "Clock In/Out Screen"
    - "Safety Docs with Calendar"
  stuck_tasks: []
  test_all: false
  test_priority: "high_first"

agent_communication:
  - agent: "main"
    message: |
      Completed Phase 1 & 2 of frontend rebuild:
      - Updated Login screen with new logo and branded footer
      - Updated all layouts with Oakdale red color (#C8102E)
      - Renamed Workers to Members with new role structure
      - Fixed Clock In/Out screen with proper Picker component
      - Fixed Safety Docs with react-native-calendars date picker
      - Created Task Management screens for manager and worker
      - Created Custom Forms screens for manager and worker
      - Added Footer component used across all screens
      
      Screenshots taken and verified working:
      - Login page with logo and footer
      - Manager dashboard with stats and quick actions
      - Task Management screen
      - Custom Forms screen
      - Members screen
      
      Ready for backend testing of new Tasks and Forms APIs.