/**
 * student.js — Student Enrollment Management System
 * ============================================================
 * Project  : JsonPowerDB Micro Project | Login2Explore Internship
 * Database : SCHOOL-DB  |  Relation: STUDENT-TABLE
 * Author   : Dashwanth Madduri
 *
 * JPDB Functions Used (jpdb-commons.js v0.0.3):
 *   createPUTRequest()              → /api/iml  (INSERT)
 *   createGET_BY_KEYRequest()       → /api/irl  (GET single record)
 *   createUPDATERecordRequest()     → /api/iml  (UPDATE)
 *   executeCommandAtGivenBaseUrl()  → low-level request runner
 *
 *   GET_ALL (manual JSON command)   → /api/irl  (fetch all records)
 *
 * ENDPOINT RULES:
 *   Write ops  (PUT / UPDATE)  → /api/iml  (Indexed Manipulation Language)
 *   Read  ops  (GET / GET_ALL) → /api/irl  (Indexed Retrieval Language)
 * ============================================================
 */

$(function () {
  "use strict";

  /* ============================================================
     JPDB CONFIGURATION  — do not change these values
  ============================================================ */
  const JPDB_BASE_URL = "http://api.login2explore.com:5577";
  const JPDB_IML_URL  = "/api/iml";   // INSERT / UPDATE / DELETE
  const JPDB_IRL_URL  = "/api/irl";   // GET / SELECT
  const CONN_TOKEN    = "90935170|-31949239662757145|90958699";
  const DB_NAME       = "SCHOOL-DB";
  const REL_NAME      = "STUDENT-TABLE";

  /*
   * CRITICAL: async:false must be set globally so that
   * executeCommandAtGivenBaseUrl() blocks until the HTTP response
   * arrives. Without this the GET call returns undefined.
   */
  jQuery.ajaxSetup({ async: false });

  /* ============================================================
     SESSION STATE
  ============================================================ */
  let currentRecNo  = null;   // JPDB internal rec_no (needed for UPDATE)
  let currentRollNo = "";     // stored before Roll-No field is disabled

  /* ============================================================
     CACHED DOM REFERENCES
  ============================================================ */
  const $rollNo       = $("#rollNo");
  const $fullName     = $("#fullName");
  const $classField   = $("#class");
  const $birthDate    = $("#birthDate");
  const $address      = $("#address");
  const $enrollDate   = $("#enrollmentDate");

  const $saveBtn      = $("#saveBtn");
  const $updateBtn    = $("#updateBtn");
  const $resetBtn     = $("#resetBtn");

  const $form         = $("#studentForm");
  const $statusText   = $("#statusText");
  const $statusDot    = $("#statusDot");

  /* ============================================================
     UTILITIES
  ============================================================ */

  /** HTML-escape a value to prevent XSS when inserting into DOM. */
  function esc(str) {
    return $("<div>").text(String(str || "")).html();
  }

  /** Format a YYYY-MM-DD date string into a human-readable form. */
  function fmtDate(dateStr) {
    if (!dateStr) return "—";
    const d = new Date(dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  /** Returns today's date as YYYY-MM-DD. */
  function todayISO() {
    return new Date().toISOString().split("T")[0];
  }

  /** Returns a human-readable time string like "2:34 PM". */
  function nowTime() {
    return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }

  /* ============================================================
     LOADING OVERLAY HELPERS
  ============================================================ */
  function showLoading(msg) {
    $("#loadingLabel").text(msg || "Connecting…");
    $("#loadingOverlay").addClass("active");
  }
  function hideLoading() {
    $("#loadingOverlay").removeClass("active");
  }

  /* ============================================================
     TOAST NOTIFICATIONS
     Replaces all alert() calls with Bootstrap 5 Toasts.
  ============================================================ */
  function showToast(title, message, type, delay) {
    delay = delay || 4500;
    const icons = {
      success : "bi-check-circle-fill",
      danger  : "bi-x-circle-fill",
      info    : "bi-info-circle-fill",
      warning : "bi-exclamation-triangle-fill"
    };
    const toastId = "toast_" + Date.now();
    const $toast = $(`
      <div id="${toastId}" class="toast toast-custom toast-${esc(type)} align-items-center"
           role="alert" aria-live="assertive" aria-atomic="true" data-bs-delay="${delay}">
        <div class="toast-header">
          <i class="bi ${icons[type] || "bi-bell-fill"} me-2"></i>
          <strong class="me-auto">${title}</strong>
          <button type="button" class="btn-close btn-close-sm" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
        <div class="toast-body">${message}</div>
      </div>
    `);
    $("#toastContainer").append($toast);
    const inst = new bootstrap.Toast(document.getElementById(toastId));
    inst.show();
    $toast.on("hidden.bs.toast", function () { $(this).remove(); });
  }

  /* ============================================================
     STATUS BADGE
  ============================================================ */
  function setStatus(text, state) {
    $statusText.text(text);
    $statusDot.removeClass("ready new editing saving").addClass(state);
  }

  /* ============================================================
     JPDB RESPONSE PARSER
     executeCommandAtGivenBaseUrl() returns a JSON string.
     result.data may be a JS object (jQuery auto-parsed) or a
     nested JSON string — this helper normalises both cases.
  ============================================================ */
  function parseJpdbResponse(resultStr) {
    if (resultStr === null || resultStr === undefined || resultStr === "") return null;
    const result = (typeof resultStr === "string") ? JSON.parse(resultStr) : resultStr;
    if (result.data && typeof result.data === "string") {
      result.data = JSON.parse(result.data);
    }
    return result;
  }

  /* ============================================================
     JPDB DATABASE INITIALISER
     Auto-creates SCHOOL-DB and STUDENT-TABLE on page load.
     Uses /api/iml (write endpoint). Safe to call repeatedly.
  ============================================================ */
  function initializeJpdbDatabase() {
    try {
      // Step 1: Create the database
      const createDbCmd = JSON.stringify({ token: CONN_TOKEN, cmd: "create-db", dbName: DB_NAME });
      const dbResult = executeCommandAtGivenBaseUrl(createDbCmd, JPDB_BASE_URL, JPDB_IML_URL);
      const dbRes    = parseJpdbResponse(dbResult);
      if (dbRes && dbRes.status !== 200) {
        const msg = (dbRes.message || "").toUpperCase();
        if (!msg.includes("EXIST")) console.warn("[JPDB Init] create-db:", dbRes.message);
      }

      // Step 2: Create the relation
      const createRelCmd = JSON.stringify({ token: CONN_TOKEN, cmd: "create-rel", dbName: DB_NAME, rel: REL_NAME });
      const relResult = executeCommandAtGivenBaseUrl(createRelCmd, JPDB_BASE_URL, JPDB_IML_URL);
      const relRes    = parseJpdbResponse(relResult);
      if (relRes && relRes.status !== 200) {
        const msg = (relRes.message || "").toUpperCase();
        if (!msg.includes("EXIST")) console.warn("[JPDB Init] create-rel:", relRes.message);
      }

      setSystemStatus("Online");
      console.log("%c[EduEnroll] DB ready — SCHOOL-DB / STUDENT-TABLE", "color:#16A34A;font-weight:bold;");

    } catch (err) {
      setSystemStatus("Offline");
      console.warn("[JPDB Init] Could not initialise:", err.message);
    }
  }

  /* ============================================================
     FETCH ALL STUDENTS FROM JPDB  ← NEW
     Uses the JPDB GET_ALL command on /api/irl (read endpoint).
     Fetches every record in STUDENT-TABLE and re-renders both
     the students table and all dashboard stat cards.
  ============================================================ */
  function fetchAllStudents() {
    try {
      /*
       * JPDB GET_ALL command format:
       *   token       : connection token
       *   dbName      : database name
       *   cmd         : "GET_ALL"
       *   rel         : relation / table name
       *   createTime  : include record creation timestamp
       *   orderedWay  : "asc" | "desc"
       *   pageNo      : 1-indexed page number
       *   pageSize    : max records per page (100 = effectively all)
       */
      const getAllCmd = JSON.stringify({
        token      : CONN_TOKEN,
        dbName     : DB_NAME,
        cmd        : "GET_ALL",
        rel        : REL_NAME,
        createTime : true,
        orderedWay : "desc",     // newest first
        pageNo     : 1,
        pageSize   : 100
      });

      const resultStr = executeCommandAtGivenBaseUrl(getAllCmd, JPDB_BASE_URL, JPDB_IRL_URL);
      const result    = parseJpdbResponse(resultStr);

      if (result === null) {
        renderStudentsTable([]);
        updateDashboardStats([]);
        setSystemStatus("Offline");
        return;
      }

      if (result.status === 200) {
        /*
         * JPDB GET_ALL response shape after parseJpdbResponse():
         *   result.data.total_count : total number of records
         *   result.data.records     : array of { rec_no, record } objects
         *
         * We extract the plain record objects for rendering.
         */
        let records = [];
        const data = result.data;

        if (data && data.json_records && Array.isArray(data.json_records)) {
          // Standard shape: { json_records: [{rec_no, record}, ...] }
          records = data.json_records.map(function (item) { return item.record || item; });
        } else if (Array.isArray(data)) {
          // Fallback: data is already a flat array
          records = data.map(function (item) { return item.record || item; });
        }

        renderStudentsTable(records);
        updateDashboardStats(records);
        setSystemStatus("Online");

      } else if (result.status === 400 || result.status === 404) {
        // Table exists but is empty — normal state on first run
        renderStudentsTable([]);
        updateDashboardStats([]);
        setSystemStatus("Online");

      } else {
        console.warn("[JPDB GET_ALL] Unexpected status:", result.status, result.message);
        renderStudentsTable([]);
        updateDashboardStats([]);
      }

    } catch (err) {
      console.warn("[JPDB GET_ALL] Error:", err.message);
      renderStudentsTable([]);
      updateDashboardStats([]);
      setSystemStatus("Offline");
    }
  }

  /* ============================================================
     RENDER STUDENTS TABLE  ← NEW
     Replaces the entire tbody with fetched records.
  ============================================================ */
  function renderStudentsTable(records) {
    const $tbody = $("#recentTableBody");
    $tbody.empty();

    if (!records || records.length === 0) {
      $tbody.html(`
        <tr id="emptyRow">
          <td colspan="5" class="empty-table-row">
            <i class="bi bi-inbox fs-3 d-block mb-2"></i>
            No students enrolled yet. Use the form above to add your first student.
          </td>
        </tr>
      `);
      $("#tableCount").text("0 students");
      return;
    }

    records.forEach(function (student) {
      const isToday = (student["Enrollment-Date"] || "") === todayISO();
      const actionBadge = isToday
        ? `<span class="action-badge saved"><i class="bi bi-star-fill me-1"></i>Today</span>`
        : `<span class="action-badge updated"><i class="bi bi-check2-circle me-1"></i>Enrolled</span>`;

      $tbody.append(`
        <tr>
          <td><span class="roll-no-badge">${esc(student["Roll-No"] || "—")}</span></td>
          <td><strong>${esc(student["Full-Name"] || "—")}</strong></td>
          <td>${esc(student["Class"] || "—")}</td>
          <td>${esc(fmtDate(student["Enrollment-Date"]))}</td>
          <td>${actionBadge}</td>
        </tr>
      `);
    });

    const count = records.length;
    $("#tableCount").text(count + " student" + (count !== 1 ? "s" : ""));
    $("#tableLastSync").text("Last synced at " + nowTime());
  }

  /* ============================================================
     UPDATE DASHBOARD STATS  ← NEW
     Reads fetched records and updates all stat cards + sidebar.
  ============================================================ */
  function updateDashboardStats(records) {
    const total     = records.length;
    const today     = todayISO();
    const todayList = records.filter(function (r) { return (r["Enrollment-Date"] || "") === today; });
    const todayCount = todayList.length;

    // ── Stat Cards ──
    $("#statTotalStudents").text(total);
    $("#statTotalTrend").text(total === 1 ? "1 student registered" : total + " students registered");

    $("#statTodayEnroll").text(todayCount);
    $("#statTodayTrend").text(todayCount === 0 ? "None enrolled today"
      : todayCount === 1 ? "1 enrollment today"
      : todayCount + " enrollments today");

    // ── Sidebar ──
    $("#sidebarTotal").text(total);
    $("#sidebarToday").text(todayCount);
    $("#sidebarDate").text(fmtDate(today));
    $("#sidebarLastUpdated").text(nowTime());
  }

  /* ============================================================
     SET SYSTEM STATUS  ← NEW
     Updates System Status stat card + sidebar.
  ============================================================ */
  function setSystemStatus(status) {
    const online = status === "Online";

    // Stat card
    const $statSys = $("#statSystemStatus");
    $statSys.text(status);
    $statSys.removeClass("text-success text-danger")
            .addClass(online ? "text-success" : "text-danger");
    $("#statSystemTrend").text(online ? "All services operational" : "Check network connection");

    // Sidebar
    const $sidebarSts = $("#sidebarStatus");
    $sidebarSts.text(status);
    $sidebarSts.css("color", online ? "var(--clr-success)" : "var(--clr-danger)");
  }

  /* ============================================================
     FORM STATE HELPERS
     These control enable/disable logic exactly per the spec.
  ============================================================ */

  /**
   * Resets form to page-load initial state:
   *   Roll-No enabled + focused; all other fields + buttons disabled.
   */
  function resetFormToInitialState() {
    $rollNo.val(""); $fullName.val(""); $classField.val("");
    $birthDate.val(""); $address.val(""); $enrollDate.val("");

    $form.find(".form-input").removeClass("is-valid is-invalid");

    $rollNo.prop("disabled", false);
    $fullName.prop("disabled", true);
    $classField.prop("disabled", true);
    $birthDate.prop("disabled", true);
    $address.prop("disabled", true);
    $enrollDate.prop("disabled", true);

    $saveBtn.prop("disabled", true);
    $updateBtn.prop("disabled", true);
    $resetBtn.prop("disabled", true);

    currentRecNo  = null;
    currentRollNo = "";

    setStatus("Ready", "ready");
    $rollNo.focus();
  }

  /**
   * CASE 1 — Record NOT found in JPDB.
   * Enable all fields, enable Save + Reset, disable Update.
   */
  function enableFieldsForNewRecord() {
    $fullName.prop("disabled", false);
    $classField.prop("disabled", false);
    $birthDate.prop("disabled", false);
    $address.prop("disabled", false);
    $enrollDate.prop("disabled", false);

    $saveBtn.prop("disabled", false);
    $updateBtn.prop("disabled", true);
    $resetBtn.prop("disabled", false);

    setStatus("New Student", "new");
    $fullName.focus();
  }

  /**
   * CASE 2 — Record EXISTS in JPDB.
   * Populate all fields, disable Roll-No, enable Update + Reset.
   */
  function populateFieldsForExistingRecord(studentData, recNo) {
    currentRecNo  = recNo;
    currentRollNo = studentData["Roll-No"] || $rollNo.val().trim();

    $fullName.val(studentData["Full-Name"]         || "");
    $classField.val(studentData["Class"]           || "");
    $birthDate.val(studentData["Birth-Date"]       || "");
    $address.val(studentData["Address"]            || "");
    $enrollDate.val(studentData["Enrollment-Date"] || "");

    $rollNo.prop("disabled", true);   // PK cannot be changed during update

    $fullName.prop("disabled", false);
    $classField.prop("disabled", false);
    $birthDate.prop("disabled", false);
    $address.prop("disabled", false);
    $enrollDate.prop("disabled", false);

    $saveBtn.prop("disabled", true);
    $updateBtn.prop("disabled", false);
    $resetBtn.prop("disabled", false);

    setStatus("Existing Student", "editing");
    $fullName.focus();
  }

  /* ============================================================
     VALIDATION HELPERS
  ============================================================ */
  function validateField($field) {
    const val = $field.val().trim();
    if (val === "") { $field.removeClass("is-valid").addClass("is-invalid"); return false; }
    $field.removeClass("is-invalid").addClass("is-valid");
    return true;
  }

  function validateAllFields() {
    let valid = true;
    [$fullName, $classField, $birthDate, $address, $enrollDate].forEach(function ($f) {
      if (!validateField($f)) valid = false;
    });
    return valid;
  }

  /**
   * Builds the student data payload.
   * Uses currentRollNo so Roll-No is available even when the field is disabled.
   */
  function buildStudentPayload() {
    return {
      "Roll-No"        : currentRollNo || $rollNo.val().trim(),
      "Full-Name"      : $fullName.val().trim(),
      "Class"          : $classField.val().trim(),
      "Birth-Date"     : $birthDate.val().trim(),
      "Address"        : $address.val().trim(),
      "Enrollment-Date": $enrollDate.val().trim()
    };
  }

  /* ============================================================
     JPDB OPERATION 1: SEARCH BY ROLL-NO
     Uses: createGET_BY_KEYRequest() + executeCommandAtGivenBaseUrl()
     Endpoint: /api/irl  (Indexed Retrieval Language — READ)
  ============================================================ */
  function searchStudentByRollNo() {
    const rollNoVal = $rollNo.val().trim();
    if (rollNoVal === "") return;

    currentRollNo = rollNoVal;
    showLoading("Searching student records…");

    try {
      const getReq = createGET_BY_KEYRequest(
        CONN_TOKEN,
        DB_NAME,
        REL_NAME,
        JSON.stringify({ "Roll-No": rollNoVal })
      );

      // async:false is set globally — this call is synchronous
      const resultStr = executeCommandAtGivenBaseUrl(getReq, JPDB_BASE_URL, JPDB_IRL_URL);
      hideLoading();

      const result = parseJpdbResponse(resultStr);

      if (result === null) {
        showToast("Connection Error", "Could not reach the server. Check your network connection.", "danger");
        setSystemStatus("Offline");
        return;
      }

      setSystemStatus("Online");

      if (result.status === 200) {
        // ── CASE 2: Record EXISTS ──
        showToast(
          "Student Found",
          "Roll-No <strong>" + esc(rollNoVal) + "</strong> already exists. Edit and click Update.",
          "info"
        );
        populateFieldsForExistingRecord(result.data.record, result.data.rec_no);

      } else {
        // ── CASE 1: Record DOES NOT exist ──
        showToast(
          "New Student",
          "Roll-No <strong>" + esc(rollNoVal) + "</strong> not found. Fill in details and click Save.",
          "info"
        );
        enableFieldsForNewRecord();
      }

    } catch (err) {
      hideLoading();
      showToast("Exception", err.message || "An error occurred searching for the student.", "danger");
      console.error("[JPDB Search Error]", err);
    }
  }

  /* ============================================================
     JPDB OPERATION 2: SAVE NEW RECORD
     Uses: createPUTRequest() + executeCommandAtGivenBaseUrl()
     Endpoint: /api/iml  (Indexed Manipulation Language — WRITE)
  ============================================================ */
  function saveNewStudent() {
    if (!validateAllFields()) {
      showToast("Validation Error", "All fields are required. Please fill in every field.", "warning");
      return;
    }

    const payload = buildStudentPayload();
    showLoading("Saving student record…");

    try {
      // createPUTRequest → /api/iml (INSERT)
      const putReq = createPUTRequest(
        CONN_TOKEN,
        JSON.stringify(payload),
        DB_NAME,
        REL_NAME
      );

      const resultStr = executeCommandAtGivenBaseUrl(putReq, JPDB_BASE_URL, JPDB_IML_URL);
      hideLoading();

      const result = parseJpdbResponse(resultStr);

      if (result === null) {
        showToast("Connection Error", "Could not reach the server.", "danger"); return;
      }

      if (result.status === 200) {
        showToast(
          "Student Enrolled",
          "<strong>" + esc(payload["Full-Name"]) + "</strong> has been enrolled successfully.",
          "success"
        );
        setStatus("Saved", "saving");
        resetFormToInitialState();

        // ← Fetch all records from JPDB and refresh the whole table + stats
        fetchAllStudents();

      } else {
        showToast(
          "Save Failed (" + result.status + ")",
          result.message || "The record could not be saved.",
          "danger"
        );
      }

    } catch (err) {
      hideLoading();
      showToast("Exception", err.message || "Unknown error during save.", "danger");
      console.error("[JPDB Save Error]", err);
    }
  }

  /* ============================================================
     JPDB OPERATION 3: UPDATE EXISTING RECORD
     Uses: createUPDATERecordRequest() + executeCommandAtGivenBaseUrl()
     Endpoint: /api/iml  (Indexed Manipulation Language — WRITE)
  ============================================================ */
  function updateStudent() {
    if (!validateAllFields()) {
      showToast("Validation Error", "All fields are required. Please fill in every field.", "warning");
      return;
    }

    if (currentRecNo === null || currentRecNo === undefined) {
      showToast("Internal Error", "Record number missing. Please reset and try again.", "danger");
      return;
    }

    const payload = buildStudentPayload();
    showLoading("Updating student record…");

    try {
      // createUPDATERecordRequest → /api/iml (UPDATE)
      const updateReq = createUPDATERecordRequest(
        CONN_TOKEN,
        JSON.stringify(payload),
        DB_NAME,
        REL_NAME,
        String(currentRecNo)    // JPDB expects rec_no as a string
      );

      const resultStr = executeCommandAtGivenBaseUrl(updateReq, JPDB_BASE_URL, JPDB_IML_URL);
      hideLoading();

      const result = parseJpdbResponse(resultStr);

      if (result === null) {
        showToast("Connection Error", "Could not reach the server.", "danger"); return;
      }

      if (result.status === 200) {
        showToast(
          "Record Updated",
          "Roll-No <strong>" + esc(payload["Roll-No"]) + "</strong> has been updated successfully.",
          "success"
        );
        setStatus("Updated", "saving");
        resetFormToInitialState();

        // ← Fetch all records from JPDB and refresh the whole table + stats
        fetchAllStudents();

      } else {
        showToast(
          "Update Failed (" + result.status + ")",
          result.message || "JPDB returned an unexpected error.",
          "danger"
        );
      }

    } catch (err) {
      hideLoading();
      showToast("Exception", err.message || "Unknown error during update.", "danger");
      console.error("[JPDB Update Error]", err);
    }
  }

  /* ============================================================
     TABLE SEARCH FILTER
  ============================================================ */
  $("#tableSearchInput").on("input", function () {
    const q = $(this).val().trim().toLowerCase();
    $("#recentTableBody tr").each(function () {
      $(this).toggle(q === "" || $(this).text().toLowerCase().includes(q));
    });
    // Update count to show visible rows
    const visible = $("#recentTableBody tr:visible").length;
    $("#tableCount").text(visible + " student" + (visible !== 1 ? "s" : ""));
  });

  /* ============================================================
     EVENT BINDINGS
  ============================================================ */

  // Roll-No: trigger search on blur (Tab away / click elsewhere)
  $rollNo.on("blur", function () { searchStudentByRollNo(); });

  // Roll-No: pressing Enter acts like Tab
  $rollNo.on("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); $(this).blur(); }
  });

  // Save button
  $saveBtn.on("click", function () { saveNewStudent(); });

  // Update button
  $updateBtn.on("click", function () { updateStudent(); });

  // Reset button
  $resetBtn.on("click", function () {
    resetFormToInitialState();
    showToast("Form Reset", "The form has been cleared and reset to initial state.", "info", 2500);
  });

  // Refresh Records button (sidebar)
  $("#refreshTableBtn").on("click", function () {
    showLoading("Refreshing records…");
    setTimeout(function () { hideLoading(); fetchAllStudents(); }, 200);
  });

  // Live validation: clear red border as user types
  $form.find(".form-input").on("input", function () {
    if ($(this).val().trim() !== "") $(this).removeClass("is-invalid");
  });

  /* ============================================================
     INITIALISATION
  ============================================================ */
  (function init() {
    // Set today's date in sidebar
    $("#sidebarDate").text(fmtDate(todayISO()));

    resetFormToInitialState();

    // 1. Initialise DB/Table (creates if missing)
    initializeJpdbDatabase();

    // 2. Fetch all existing records from JPDB on page load
    fetchAllStudents();

    console.log(
      "%c[EduEnroll] Ready — DB: " + DB_NAME + " | Table: " + REL_NAME,
      "color:#4F46E5;font-weight:bold;font-size:12px;"
    );
  })();

}); // end $(function)
