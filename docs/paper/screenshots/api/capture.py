"""Send each documented request to the local ERPSYS API, record the real response,
and render it in a Thunder Client-style window (thunder.html) as a PNG.

    python capture.py                 # seed, run every case, then render
    python capture.py --render-only   # re-render from results.json

Needs the throwaway API from launch.mjs on :3001 and its replica set on :27019
(see README.md). Requests mutate that database.
"""

import argparse
import base64
import io
import json
import pathlib
import re
import sys
import time
from datetime import datetime, timezone
from http import HTTPStatus
from urllib.parse import parse_qs, urlparse

import requests
from PIL import Image
from pymongo import MongoClient

BASE = "http://localhost:3001"
HERE = pathlib.Path(__file__).parent
OUT = HERE / "png"
RESULTS = HERE / "results.json"
MAIL = HERE / "mail.jsonl"
DB = MongoClient("mongodb://127.0.0.1:27019/?replicaSet=rs0")["erpsys_screens"]
PASSWORD = "Password123!"  # demo value for seeded accounts, never a real one
SU_PIN = "482915"  # demo value launch.mjs starts the API with
MISSING = "6b01d60d81b6b4cb0b1cffff"
ORIGIN = "http://localhost:5173"  # Better Auth refuses cookie-bearing POSTs without a trusted Origin
DEFAULT_HEADERS = [("Accept", "*/*"), ("User-Agent", "Thunder Client (https://www.thunderclient.com)")]

# Valid 1x1 transparent PNG bytes for local R2 upload tests
TINY_PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
)

ctx = {}  # ids, cookies and codes produced along the way
jars = {}  # role -> cookie header


# --------------------------------------------------------------------------- setup helpers (not screenshotted)
def mail_code(to, pattern=r"\b(\d{6})\b"):
    for line in reversed(MAIL.read_text(encoding="utf-8").splitlines()):
        m = json.loads(line)
        if m["to"][0]["email"] == to:
            return re.search(pattern, m["textContent"]).group(1)
    raise RuntimeError(f"no mail for {to}")


def cookie_of(r):
    jar = r.cookies.get_dict()
    if not jar:
        raise RuntimeError(f"no session cookie: {r.status_code} {r.text[:200]}")
    return "; ".join(f"{k}={v}" for k, v in jar.items())


def otp_login(email):
    raw("POST", "/api/v1/auth/email-otp/send-verification-otp", json={"email": email, "type": "sign-in"})
    return cookie_of(raw("POST", "/api/v1/auth/sign-in/email-otp", json={"email": email, "otp": mail_code(email)}))


def password_login(email):
    return cookie_of(raw("POST", "/api/v1/auth/sign-in/email", json={"email": email, "password": PASSWORD}))


def send(method, url, **kw):
    """The sign-in limiter allows 20 credential calls per 5 minutes per IP; wait it out instead of capturing it."""
    for _ in range(12):
        r = requests.request(method, url, allow_redirects=False, **kw)
        if r.status_code != 429 or "sign-in attempts" not in r.text:
            return r
        time.sleep(30)
    return r


def raw(method, path, cookie=None, **kw):
    headers = {"Cookie": cookie, "Origin": ORIGIN} if cookie else {"Origin": ORIGIN}
    r = send(method, BASE + path, headers=headers, **kw)
    if r.status_code >= 400:
        raise RuntimeError(f"setup {method} {path} -> {r.status_code} {r.text[:300]}")
    return r


def api(role, method, path, **kw):
    r = raw(method, path, jars[role], **kw)
    return r.json() if r.content else None


def profile_id(email):
    return DB.user.find_one({"email": email})["studentProfile"]["_id"]


def user_id(email):
    return str(DB.user.find_one({"email": email})["_id"])


def sign_up(name, email, number):
    raw("POST", "/api/v1/auth/sign-up/student", json={
        "name": name, "studentNumber": number, "email": email, "password": PASSWORD,
        "academicYearId": ctx["year_id"], "departmentId": ctx["dept_id"], "yearLevel": "FIRST"})


def seed():
    for name in DB.list_collection_names():
        DB[name].delete_many({})
    now = datetime.now(timezone.utc)
    # Stand in for staff and institutional students who would first sign in with Google.
    for email, name, role in [("registrar@buksu.edu.ph", "Registrar Office", "ADMIN"),
                              ("adviser@buksu.edu.ph", "Maria Santos", "ENROLLMENT_ADVISER"),
                              ("adviser2@buksu.edu.ph", "Jose Reyes", "ENROLLMENT_ADVISER"),
                              ("mark.santos@student.buksu.edu.ph", "Mark Santos", "STUDENT")]:
        DB.user.update_one({"email": email}, {"$setOnInsert": {
            "name": name, "email": email, "emailVerified": True, "image": None, "createdAt": now,
            "updatedAt": now, "role": role, "isOutsideOrg": False}}, upsert=True)
    jars["registrar"] = otp_login("registrar@buksu.edu.ph")
    jars["adviser"] = otp_login("adviser@buksu.edu.ph")
    jars["adviser2"] = otp_login("adviser2@buksu.edu.ph")
    years = api("registrar", "GET", "/api/v1/academic-years")["data"]
    year = next((y for y in years if y["label"] == "2026-2027"), None) or api(
        "registrar", "POST", "/api/v1/academic-years",
        json={"label": "2026-2027", "semesterLabel": "First Semester", "activate": True})["data"]
    ctx["year_id"] = year["id"]
    depts = api("registrar", "GET", "/api/v1/departments")["data"]
    dept = next((d for d in depts if d["name"] == "BS Information Technology"), None) or api(
        "registrar", "POST", "/api/v1/departments", json={"name": "BS Information Technology"})["data"]
    ctx["dept_id"] = dept["id"]
    api("registrar", "PUT", f"/api/v1/departments/{dept['id']}/year-levels",
        json={"yearLevels": ["FIRST", "SECOND", "THIRD", "FOURTH"]})
    accounts = [("Admin Office", "admin@buksu.edu.ph", "2100000001"),
                ("Juan Dela Cruz", "juan.delacruz@gmail.com", "2201104523"),
                ("Liza Garcia", "liza.garcia@gmail.com", "2201104524"),
                ("Ana Reyes", "ana.reyes@gmail.com", "2201104525"),
                ("Pedro Lim", "pedro.lim@gmail.com", "2201104526"),
                ("Carlo Mendoza", "carlo.mendoza@gmail.com", "2201104527"),
                ("Rosa Villanueva", "rosa.villanueva@gmail.com", "2201104528"),
                ("Ben Torres", "ben.torres@gmail.com", "2201104529")]
    for name, email, number in accounts:
        if not DB.user.find_one({"email": email}):
            sign_up(name, email, number)
    DB.user.update_one({"email": "admin@buksu.edu.ph"}, {"$set": {"emailVerified": True}})
    jars["admin"] = password_login("admin@buksu.edu.ph")
    jars["student"] = password_login("juan.delacruz@gmail.com")
    jars["ana"] = password_login("ana.reyes@gmail.com")
    api("registrar", "PATCH", f"/api/v1/users/{user_id('liza.garcia@gmail.com')}", json={"role": "SBO_OFFICER"})
    jars["officer"] = password_login("liza.garcia@gmail.com")
    jars["newstudent"] = otp_login("mark.santos@student.buksu.edu.ph")
    api("adviser", "PUT", "/api/v1/me/departments", json={
        "departmentIds": [ctx["dept_id"]],
        "yearLevels": ["FIRST", "SECOND", "THIRD", "FOURTH"],
    })
    api("adviser", "PUT", "/api/v1/me/availability", json={"departmentId": ctx["dept_id"], "isOpen": True})
    api("adviser", "POST", "/api/v1/students/reminders", json={"studentProfileIds": [
        profile_id("juan.delacruz@gmail.com"), profile_id("carlo.mendoza@gmail.com")]})


# --------------------------------------------------------------------------- cases
CASES = []


def case(fig, slug, role, method, path, body=None, headers=None, before=None, after=None,
         tab=None, focus=None):
    CASES.append(dict(fig=fig, slug=slug, role=role, method=method, path=path, body=body,
                      headers=headers or {}, before=before, after=after, tab=tab, focus=focus))


def wrong(code):
    return "000000" if code != "000000" else "111111"


def _send_otp(email, kind):
    raw("POST", "/api/v1/auth/email-otp/send-verification-otp", json={"email": email, "type": kind})


def _reset_token():
    raw("POST", "/api/v1/auth/request-password-reset", json={"email": "ana.reyes@gmail.com"})
    ctx["reset_token"] = mail_code("ana.reyes@gmail.com", r"token=([\w-]+)")


def _throwaway_session():
    ctx["signout_cookie"] = password_login("rosa.villanueva@gmail.com")


def _totp(secret_b32, step=30):
    import hashlib, hmac, struct
    key = base64.b32decode(secret_b32.upper() + "=" * (-len(secret_b32) % 8))
    mac = hmac.new(key, struct.pack(">Q", int(time.time()) // step), hashlib.sha1).digest()
    o = mac[-1] & 15
    return f"{(struct.unpack('>I', mac[o:o + 4])[0] & 0x7FFFFFFF) % 1_000_000:06d}"


def _after_enable(r):
    d = r.json()
    ctx["totp_secret"] = re.search(r"secret=([A-Z2-7]+)", d["totpURI"]).group(1)
    ctx["backup_codes"] = d["backupCodes"]


def _google_state():
    r = raw("POST", "/api/v1/auth/sign-in/social", json={
        "provider": "google", "callbackURL": "http://localhost:5173/loading?provider=google"
    })
    ctx["google_state"] = parse_qs(urlparse(r.json()["url"]).query)["state"][0]
    ctx["google_cookie"] = cookie_of(r)


def _calendar_state():
    r = api("adviser", "GET", "/api/v1/me/calendar/connect")
    ctx["cal_state"] = parse_qs(urlparse(r["data"]["url"]).query)["state"][0]


def _seed_upload():
    sess = api("student", "POST", "/api/v1/storage/session", json={
        "route": "evidenceImage", "stepCode": "SOCIAL_MEDIA", "mime": "image/png", "size": len(TINY_PNG)
    })["data"]
    put_res = requests.put(sess["uploadUrl"], data=TINY_PNG, headers={"Content-Type": "image/png"})
    if put_res.status_code >= 400:
        raise RuntimeError(f"R2 PUT failed: {put_res.status_code}")
    comp = api("student", "POST", "/api/v1/storage/complete", json={
        "uploadId": sess["uploadId"], "stepCode": "SOCIAL_MEDIA"
    })["data"]
    ctx["upload_id"] = comp["id"]


def _seed_mugshot_verif():
    now = datetime.now(timezone.utc)
    vid = "verif-mugshot-demo-1"
    DB.step_verification.update_one(
        {"studentProfileId": profile_id("juan.delacruz@gmail.com"), "academicYearId": ctx["year_id"], "stepId": "MUGSHOT"},
        {"$setOnInsert": {"_id": vid},
         "$set": {
            "academicYearId": ctx["year_id"],
            "studentProfileId": profile_id("juan.delacruz@gmail.com"),
            "stepId": "MUGSHOT",
            "status": "SUBMITTED",
            "appliedAt": now,
            "updatedAt": now,
        }},
        upsert=True,
    )
    doc = DB.step_verification.find_one({"studentProfileId": profile_id("juan.delacruz@gmail.com"), "academicYearId": ctx["year_id"], "stepId": "MUGSHOT"})
    ctx["mugshot_verif_id"] = str(doc["_id"])


def _verify_all_steps(email):
    now = datetime.now(timezone.utc)
    pid = profile_id(email)
    for code in ("ASSESSMENT", "SOCIAL_MEDIA", "PROFILING", "MUGSHOT", "CONSENT"):
        DB.step_verification.update_one(
            {"academicYearId": ctx["year_id"], "studentProfileId": pid, "stepId": code},
            {"$setOnInsert": {"_id": f"verif-{pid}-{code}"},
             "$set": {
                "academicYearId": ctx["year_id"],
                "studentProfileId": pid,
                "stepId": code,
                "status": "VERIFIED",
                "verifiedAt": now,
                "appliedAt": now,
                "updatedAt": now,
            }},
            upsert=True,
        )


def _prepare_queues():
    _verify_all_steps("juan.delacruz@gmail.com")
    _verify_all_steps("ana.reyes@gmail.com")
    # Enqueue Ana as a second waiting student so queue position / removal / restoration have realistic rows
    ana_q = api("ana", "POST", "/api/v1/me/queue", json={"departmentId": ctx["dept_id"]})["data"]
    ctx["ana_queue_id"] = ana_q["entryId"]


def _seed_second_adviser_dept():
    dept2 = api("registrar", "POST", "/api/v1/departments", json={"name": "BS Food Technology"})["data"]
    ctx["dept2_id"] = dept2["id"]
    api("registrar", "PUT", f"/api/v1/departments/{dept2['id']}/year-levels",
        json={"yearLevels": ["FIRST", "SECOND"]})


def _block(email):
    api("registrar", "DELETE", "/api/v1/users", json={"userIds": [user_id(email)]})


# 2.1 Authentication — Better Auth endpoints under /api/v1/auth
case(1, "send-email-sign-in-or-verification-code", None, "POST", "/api/v1/auth/email-otp/send-verification-otp",
     body={"email": "registrar@buksu.edu.ph", "type": "sign-in"})
case(2, "send-email-sign-in-or-verification-code", None, "POST", "/api/v1/auth/email-otp/send-verification-otp",
     body={"email": "not-an-email", "type": "sign-in"})
case(3, "sign-in-with-email-code", None, "POST", "/api/v1/auth/sign-in/email-otp",
     before=lambda: _send_otp("registrar@buksu.edu.ph", "sign-in"),
     body=lambda: {"email": "registrar@buksu.edu.ph", "otp": mail_code("registrar@buksu.edu.ph")})
case(4, "sign-in-with-email-code", None, "POST", "/api/v1/auth/sign-in/email-otp",
     before=lambda: _send_otp("registrar@buksu.edu.ph", "sign-in"),
     body=lambda: {"email": "registrar@buksu.edu.ph", "otp": wrong(mail_code("registrar@buksu.edu.ph"))})
case(5, "verify-account-email-address", None, "POST", "/api/v1/auth/email-otp/verify-email",
     before=lambda: _send_otp("carlo.mendoza@gmail.com", "email-verification"),
     body=lambda: {"email": "carlo.mendoza@gmail.com", "otp": mail_code("carlo.mendoza@gmail.com")})
case(6, "verify-account-email-address", None, "POST", "/api/v1/auth/email-otp/verify-email",
     before=lambda: _send_otp("ben.torres@gmail.com", "email-verification"),
     body=lambda: {"email": "ben.torres@gmail.com", "otp": wrong(mail_code("ben.torres@gmail.com"))})
case(7, "sign-in-with-email-and-password", None, "POST", "/api/v1/auth/sign-in/email",
     body={"email": "juan.delacruz@gmail.com", "password": PASSWORD})
case(8, "sign-in-with-email-and-password", None, "POST", "/api/v1/auth/sign-in/email",
     body={"email": "juan.delacruz@gmail.com", "password": "WrongPassword123!"})
case(9, "register-a-student-account", None, "POST", "/api/v1/auth/sign-up/student",
     body=lambda: {
         "name": "Elena Cruz", "studentNumber": "2201104530", "email": "elena.cruz@gmail.com",
         "password": PASSWORD, "academicYearId": ctx["year_id"], "departmentId": ctx["dept_id"],
         "yearLevel": "FIRST",
     })
case(10, "register-a-student-account", None, "POST", "/api/v1/auth/sign-up/student",
     body=lambda: {
         "name": "Elena Cruz", "studentNumber": "invalid", "email": "not-an-email",
         "password": "short", "academicYearId": ctx["year_id"], "departmentId": ctx["dept_id"],
         "yearLevel": "FIRST",
     })
case(11, "standard-password-signup-is-disabled", None, "POST", "/api/v1/auth/sign-up/email",
     body={"name": "Test Student", "email": "test.student@gmail.com", "password": PASSWORD})
case(12, "begin-google-sign-in", None, "POST", "/api/v1/auth/sign-in/social",
     body={"provider": "google", "callbackURL": "http://localhost:5173/loading?provider=google"})
case(13, "begin-google-sign-in", None, "POST", "/api/v1/auth/sign-in/social",
     body={"provider": "unknown-provider"})
case(14, "complete-google-sign-in", "google_state", "GET",
     lambda: f"/api/v1/auth/callback/google?code=demo-google-code&state={ctx['google_state']}",
     before=_google_state)
case(15, "complete-google-sign-in", None, "GET", "/api/v1/auth/callback/google?error=access_denied")
case(16, "read-current-sign-in-session", "student", "GET", "/api/v1/auth/get-session")
case(17, "read-current-sign-in-session", None, "GET", "/api/v1/auth/get-session")
case(18, "sign-out", "signout", "POST", "/api/v1/auth/sign-out", before=_throwaway_session)
case(19, "sign-out", None, "POST", "/api/v1/auth/sign-out")
case(20, "request-password-reset-link", None, "POST", "/api/v1/auth/request-password-reset",
     body={"email": "ana.reyes@gmail.com", "redirectTo": "http://localhost:5173/login/reset-password"})
case(21, "request-password-reset-link", None, "POST", "/api/v1/auth/request-password-reset",
     body={"email": "ana.reyes"})
case(23, "consume-password-reset-token", None, "POST", "/api/v1/auth/reset-password",
     body={"newPassword": "NewPassword123!", "token": "expired-or-unknown-token"})
case(22, "consume-password-reset-token", None, "POST", "/api/v1/auth/reset-password", before=_reset_token,
     body=lambda: {"newPassword": PASSWORD, "token": ctx["reset_token"]})
case(24, "library-password-reset-callback", None, "GET",
     lambda: f"/api/v1/auth/reset-password/{ctx['reset_token']}?callbackURL=http://localhost:5173/login/reset-password",
     before=_reset_token)
case(25, "library-password-reset-callback", None, "GET",
     "/api/v1/auth/reset-password/unknown-token?callbackURL=http://localhost:5173/login/reset-password")

# Administrator security steps
case(26, "read-sensitive-action-status", "admin", "GET", "/api/v1/auth/admin-gate/status")
case(27, "read-sensitive-action-status", "student", "GET", "/api/v1/auth/admin-gate/status")
case(37, "prepare-authenticator-enrollment", "admin", "POST", "/api/v1/auth/two-factor/enable",
     body={"password": PASSWORD})
case(29, "confirm-administrator-pin", "admin", "POST", "/api/v1/auth/admin-gate/pin", body={"pin": "000000"})
case(28, "confirm-administrator-pin", "admin", "POST", "/api/v1/auth/admin-gate/pin", body={"pin": SU_PIN})
case(32, "send-administrator-confirmation-email", "admin", "POST", "/api/v1/auth/admin-gate/code/send")
case(33, "send-administrator-confirmation-email", "admin", "POST", "/api/v1/auth/admin-gate/code/send")
case(35, "verify-emailed-administrator-code", "admin", "POST", "/api/v1/auth/admin-gate/code/verify",
     body=lambda: {"code": wrong(mail_code("admin@buksu.edu.ph"))})
case(34, "verify-emailed-administrator-code", "admin", "POST", "/api/v1/auth/admin-gate/code/verify",
     body=lambda: {"code": mail_code("admin@buksu.edu.ph")})
case(36, "prepare-authenticator-enrollment", "admin", "POST", "/api/v1/auth/two-factor/enable",
     body={"password": PASSWORD}, after=_after_enable)
case(39, "verify-authenticator-code", "admin", "POST", "/api/v1/auth/two-factor/verify-totp",
     body=lambda: {"code": wrong(_totp(ctx["totp_secret"]))})
case(38, "verify-authenticator-code", "admin", "POST", "/api/v1/auth/two-factor/verify-totp",
     body=lambda: {"code": _totp(ctx["totp_secret"])},
     after=lambda r: jars.update(admin=cookie_of(r)))
case(41, "use-authenticator-backup-code", "admin", "POST", "/api/v1/auth/two-factor/verify-backup-code",
     body={"code": "AAAAA-BBBBB"})
case(40, "use-authenticator-backup-code", "admin", "POST", "/api/v1/auth/two-factor/verify-backup-code",
     body=lambda: {"code": ctx["backup_codes"][0]})

# 2.2 Students
case(42, "read-my-profile-completion-status", "student", "GET", "/api/v1/me/student/profile")
case(43, "read-my-profile-completion-status", "adviser", "GET", "/api/v1/me/student/profile")
case(44, "search-students-or-read-roster", "registrar", "GET", "/api/v1/students?q=juan&page=1&pageSize=50&limit=50")
case(45, "search-students-or-read-roster", "student", "GET", "/api/v1/students?q=juan")
case(46, "read-roster-rows-and-summary", "adviser", "GET", "/api/v1/students/board")
case(47, "read-roster-rows-and-summary", "student", "GET", "/api/v1/students/board")
case(48, "send-in-app-requirement-reminders", "adviser", "POST", "/api/v1/students/reminders",
     body=lambda: {"studentProfileIds": [profile_id("juan.delacruz@gmail.com")]})
case(49, "send-in-app-requirement-reminders", "student", "POST", "/api/v1/students/reminders",
     body=lambda: {"studentProfileIds": [profile_id("juan.delacruz@gmail.com")]})
case(50, "read-my-enrollment-progress", "student", "GET", "/api/v1/me/student")
case(51, "read-my-enrollment-progress", "adviser", "GET", "/api/v1/me/student")
case(53, "claim-my-student-number", "newstudent", "PATCH", "/api/v1/me/student", body={"studentNumber": "2201104523"})
case(52, "claim-my-student-number", "newstudent", "PATCH", "/api/v1/me/student", body={"studentNumber": "2201109999"})
case(54, "read-student-record-sheet-data", "officer", "GET",
     lambda: f"/api/v1/students/{profile_id('juan.delacruz@gmail.com')}/record")
case(55, "read-student-record-sheet-data", "student", "GET",
     lambda: f"/api/v1/students/{profile_id('juan.delacruz@gmail.com')}/record")
case(56, "capture-and-verify-a-mugshot", "officer", "PUT",
     lambda: f"/api/v1/students/{ctx['mugshot_verif_id']}/mugshot",
     before=_seed_mugshot_verif,
     body={"fileKey": "capture-demo-1", "fileUrl": "https://example.org/demo-mugshot.jpg"})
case(57, "capture-and-verify-a-mugshot", "student", "PUT",
     lambda: f"/api/v1/students/{MISSING}/mugshot",
     body={"fileKey": "capture-demo-1", "fileUrl": "https://example.org/demo-mugshot.jpg"})
case(58, "read-student-enrollment-detail", "officer", "GET",
     lambda: f"/api/v1/students/{profile_id('juan.delacruz@gmail.com')}")
case(59, "read-student-enrollment-detail", "student", "GET",
     lambda: f"/api/v1/students/{profile_id('juan.delacruz@gmail.com')}")
case(62, "request-assessment-review", "student", "POST", "/api/v1/me/assessment")
case(63, "request-assessment-review", "adviser", "POST", "/api/v1/me/assessment")

# 2.3 Enrollments (placement runs before queue completion)
case(64, "list-my-enrollment-periods", "student", "GET", "/api/v1/me/enrollments")
case(65, "list-my-enrollment-periods", "adviser", "GET", "/api/v1/me/enrollments")
case(66, "save-my-enrollment-placement", "student", "POST", "/api/v1/me/enrollments",
     body=lambda: {"academicYearId": ctx["year_id"], "departmentId": ctx["dept_id"], "yearLevel": "FIRST"})
case(67, "save-my-enrollment-placement", "student", "POST", "/api/v1/me/enrollments",
     body=lambda: {"academicYearId": MISSING, "departmentId": ctx["dept_id"], "yearLevel": "FIRST"})

# 2.5 Uploads (local R2 stub)
case(92, "read-authorized-file-content", "student", "GET",
     lambda: f"/api/v1/uploads/{ctx['upload_id']}/content", before=_seed_upload)
case(93, "read-authorized-file-content", "student", "GET", f"/api/v1/uploads/{MISSING}/content")

# 2.7 Queues + 2.3 Completions (executed in real lifecycle order)
case(106, "join-my-enrollment-queue", "student", "POST", "/api/v1/me/queue",
     before=_prepare_queues,
     body=lambda: {"departmentId": ctx["dept_id"]},
     after=lambda r: ctx.update(student_queue_id=r.json()["data"]["entryId"]))
case(107, "join-my-enrollment-queue", "adviser", "POST", "/api/v1/me/queue",
     body=lambda: {"departmentId": ctx["dept_id"]})
case(104, "read-my-queue-position", "student", "GET", "/api/v1/me/queue")
case(105, "read-my-queue-position", "adviser", "GET", "/api/v1/me/queue")
case(109, "leave-my-waiting-queue", "adviser", "DELETE", "/api/v1/me/queue")
case(110, "monitor-my-department-queues", "adviser", "GET", "/api/v1/queues")
case(111, "monitor-my-department-queues", "student", "GET", "/api/v1/queues")
case(112, "serve-the-next-eligible-student", "adviser", "POST", "/api/v1/queues/serving",
     body=lambda: {"departmentId": ctx["dept_id"], "entryId": ctx["ana_queue_id"]})
case(113, "serve-the-next-eligible-student", "student", "POST", "/api/v1/queues/serving",
     body=lambda: {"departmentId": ctx["dept_id"], "entryId": ctx["ana_queue_id"]})
case(116, "move-the-served-student-to-the-end", "adviser", "POST", "/api/v1/queues/serving/position",
     body=lambda: {"departmentId": ctx["dept_id"], "entryId": ctx["ana_queue_id"], "to": "end"})
case(117, "move-the-served-student-to-the-end", "student", "POST", "/api/v1/queues/serving/position",
     body=lambda: {"departmentId": ctx["dept_id"], "entryId": ctx["ana_queue_id"], "to": "end"})
# Serve Juan, complete enrollment (70), read completed record (60/61), revert one (72) & bulk revert (68)
case(70, "complete-enrollment-from-queue-entry", "adviser", "POST",
     lambda: f"/api/v1/enrollments/{ctx['student_queue_id']}/completion",
     before=lambda: api("adviser", "POST", "/api/v1/queues/serving",
                        json={"departmentId": ctx["dept_id"], "entryId": ctx["student_queue_id"]}),
     body=lambda: {"departmentId": ctx["dept_id"]})
case(71, "complete-enrollment-from-queue-entry", "student", "POST",
     lambda: f"/api/v1/enrollments/{MISSING}/completion",
     body=lambda: {"departmentId": ctx["dept_id"]})
case(60, "read-my-completed-enrollment-record", "student", "GET", "/api/v1/me/record")
case(61, "read-my-completed-enrollment-record", "adviser", "GET", "/api/v1/me/record")
case(72, "revert-one-completed-enrollment", "adviser", "DELETE",
     lambda: f"/api/v1/enrollments/{ctx['student_queue_id']}/completion",
     body=lambda: {"departmentId": ctx["dept_id"], "reason": "Enrollment marked complete in error."})
case(73, "revert-one-completed-enrollment", "student", "DELETE",
     lambda: f"/api/v1/enrollments/{MISSING}/completion",
     body=lambda: {"departmentId": ctx["dept_id"], "reason": "Enrollment marked complete in error."})
case(68, "revert-multiple-completed-enrollments", "adviser", "DELETE", "/api/v1/enrollments/completions",
     before=lambda: (
         api("adviser", "POST", "/api/v1/queues/serving",
             json={"departmentId": ctx["dept_id"], "entryId": ctx["student_queue_id"]}),
         api("adviser", "POST", f"/api/v1/enrollments/{ctx['student_queue_id']}/completion",
             json={"departmentId": ctx["dept_id"]}),
     ),
     body=lambda: {
         "departmentId": ctx["dept_id"],
         "enrollmentIds": [ctx["student_queue_id"]],
         "reason": "Enrollment marked complete in error.",
     })
# Serve Juan (now at position 1 after revert) so release (114) has an active served entry, then remove (118) and restore (120)
case(114, "release-the-served-student", "adviser", "DELETE", "/api/v1/queues/serving",
     before=lambda: (
         _verify_all_steps("juan.delacruz@gmail.com"),
         _verify_all_steps("ana.reyes@gmail.com"),
         ctx.update(ana_queue_id=api("ana", "POST", "/api/v1/me/queue", json={"departmentId": ctx["dept_id"]})["data"]["entryId"]),
         ctx.update(student_queue_id=api("student", "POST", "/api/v1/me/queue", json={"departmentId": ctx["dept_id"]})["data"]["entryId"]),
         api("adviser", "POST", "/api/v1/queues/serving",
             json={"departmentId": ctx["dept_id"], "entryId": ctx["ana_queue_id"]}),
     ) if "student_queue_id" not in ctx else api("adviser", "POST", "/api/v1/queues/serving",
         json={"departmentId": ctx["dept_id"], "entryId": ctx["student_queue_id"]}),
     body=lambda: {"departmentId": ctx["dept_id"], "entryId": ctx.get("student_queue_id") or ctx["ana_queue_id"]})
case(115, "release-the-served-student", "student", "DELETE", "/api/v1/queues/serving",
     body=lambda: {"departmentId": ctx["dept_id"], "entryId": ctx["ana_queue_id"]})
case(118, "remove-a-waiting-queue-entry", "adviser", "POST",
     lambda: f"/api/v1/queue-entries/{ctx['ana_queue_id']}/removal",
     after=lambda r: ctx.update(removal_snapshot=r.json()["data"]["snapshot"]))
case(119, "remove-a-waiting-queue-entry", "student", "POST",
     lambda: f"/api/v1/queue-entries/{MISSING}/removal")
case(120, "restore-a-removed-queue-entry", "adviser", "POST",
     lambda: f"/api/v1/queue-entries/{ctx['ana_queue_id']}/restoration",
     body=lambda: ctx["removal_snapshot"])
case(121, "restore-a-removed-queue-entry", "student", "POST",
     lambda: f"/api/v1/queue-entries/{MISSING}/restoration",
     body=lambda: ctx["removal_snapshot"])

# 2.8 Queue Shares
case(122, "create-a-queue-invitation", "adviser", "POST", "/api/v1/queue-shares",
     body=lambda: {"departmentId": ctx["dept_id"]},
     after=lambda r: ctx.update(share_token=r.json()["data"]["token"]))
case(123, "create-a-queue-invitation", "student", "POST", "/api/v1/queue-shares",
     body=lambda: {"departmentId": ctx["dept_id"]})
case(124, "resolve-a-queue-invitation", "student", "GET",
     lambda: f"/api/v1/queue-shares/{ctx['share_token']}")
case(125, "resolve-a-queue-invitation", None, "GET",
     "/api/v1/queue-shares/invalid-token")

# 2.9 Departments & 2.10 Advisers
case(126, "read-my-student-department", "student", "GET", "/api/v1/me/departments")
case(127, "read-my-student-department", None, "GET", "/api/v1/me/departments")
case(128, "set-my-department-responsibility", "adviser2", "PUT", "/api/v1/me/departments",
     before=_seed_second_adviser_dept,
     body=lambda: {"departmentIds": [ctx["dept2_id"]], "yearLevels": ["FIRST"]})
case(129, "set-my-department-responsibility", "student", "PUT", "/api/v1/me/departments",
     body=lambda: {"departmentIds": [ctx["dept_id"]]})
case(130, "list-departments-and-assignments", "registrar", "GET", "/api/v1/departments")
case(131, "list-departments-and-assignments", "student", "GET", "/api/v1/departments")
case(133, "create-a-department", "student", "POST", "/api/v1/departments",
     body={"name": "Unauthorized Department"})
case(134, "rename-or-change-department-status", "registrar", "PATCH",
     lambda: f"/api/v1/departments/{ctx['dept2_id']}",
     body={"name": "BS Food Technology (Updated)"})
case(135, "rename-or-change-department-status", "student", "PATCH",
     lambda: f"/api/v1/departments/{ctx['dept2_id']}",
     body={"name": "Forbidden Rename"})
case(136, "set-offered-department-year-levels", "registrar", "PUT",
     lambda: f"/api/v1/departments/{ctx['dept2_id']}/year-levels",
     body={"yearLevels": ["FIRST", "SECOND", "THIRD"]})
case(137, "set-offered-department-year-levels", "student", "PUT",
     lambda: f"/api/v1/departments/{ctx['dept2_id']}/year-levels",
     body={"yearLevels": ["FIRST"]})
case(140, "read-department-enrollment-register", "adviser", "GET",
     lambda: f"/api/v1/departments/{ctx['dept_id']}/enrollments?range=ay&limit=50")
case(141, "read-department-enrollment-register", "student", "GET",
     lambda: f"/api/v1/departments/{ctx['dept_id']}/enrollments")
case(142, "list-adviser-assignments", "registrar", "GET", "/api/v1/advisers")
case(144, "replace-an-adviser-assignments", "registrar", "PATCH",
     lambda: f"/api/v1/advisers/{user_id('adviser2@buksu.edu.ph')}",
     body=lambda: {"assignments": [{"departmentId": ctx["dept2_id"], "yearLevels": ["FIRST", "SECOND"]}]})
case(145, "replace-an-adviser-assignments", "student", "PATCH",
     lambda: f"/api/v1/advisers/{user_id('adviser2@buksu.edu.ph')}",
     body=lambda: {"assignments": [{"departmentId": ctx["dept2_id"], "yearLevels": ["FIRST"]}]})
case(146, "open-or-close-my-queue-availability", "adviser", "PUT", "/api/v1/me/availability",
     body=lambda: {"departmentId": ctx["dept_id"], "isOpen": True})
case(147, "open-or-close-my-queue-availability", "student", "PUT", "/api/v1/me/availability",
     body=lambda: {"departmentId": ctx["dept_id"], "isOpen": True})
case(148, "refresh-my-availability", "adviser", "POST", "/api/v1/me/availability/heartbeat")
case(149, "refresh-my-availability", "student", "POST", "/api/v1/me/availability/heartbeat")

# 2.11 Transfers
case(152, "request-department-or-year-level-handover", "adviser2", "POST", "/api/v1/transfers",
     body=lambda: {"departmentId": ctx["dept_id"], "yearLevels": ["FIRST"]},
     after=lambda r: ctx.update(transfer_id=r.json()["data"]["id"]))
case(153, "request-department-or-year-level-handover", "student", "POST", "/api/v1/transfers",
     body=lambda: {"departmentId": ctx["dept_id"], "yearLevels": ["FIRST"]})
case(150, "list-incoming-and-outgoing-handovers", "adviser", "GET", "/api/v1/transfers")
case(151, "list-incoming-and-outgoing-handovers", "student", "GET", "/api/v1/transfers")
case(154, "accept-or-decline-a-handover", "adviser", "PATCH",
     lambda: f"/api/v1/transfers/{ctx['transfer_id']}",
     body={"accept": False})
case(155, "accept-or-decline-a-handover", "student", "PATCH",
     lambda: f"/api/v1/transfers/{ctx['transfer_id']}",
     body={"accept": True})
case(157, "cancel-my-handover-request", "student", "DELETE",
     lambda: f"/api/v1/transfers/{MISSING}")
case(159, "take-over-department-responsibility", "student", "POST",
     lambda: f"/api/v1/departments/{ctx['dept_id']}/takeover",
     body={"yearLevels": ["FIRST"]})

# 2.12 Schedule
case(160, "read-my-department-office-hours", "adviser", "GET",
     lambda: f"/api/v1/me/schedule?departmentId={ctx['dept_id']}")
case(161, "read-my-department-office-hours", "student", "GET",
     lambda: f"/api/v1/me/schedule?departmentId={ctx['dept_id']}")
case(163, "replace-department-office-hours", "adviser", "PUT", "/api/v1/me/schedule",
     body=lambda: {"departmentId": ctx["dept_id"], "windows": [{"kind": "WEEKLY", "weekday": 9, "startMinute": 540, "endMinute": 660}]})

# 2.13 Calendar (using local Google OAuth/Calendar stub in launch.mjs)
case(164, "read-my-calendar-connection", "adviser", "GET", "/api/v1/me/calendar")
case(165, "read-my-calendar-connection", "student", "GET", "/api/v1/me/calendar")
case(166, "start-calendar-authorization", "adviser", "GET", "/api/v1/me/calendar/connect")
case(167, "start-calendar-authorization", "student", "GET", "/api/v1/me/calendar/connect")
case(168, "complete-calendar-authorization", "adviser", "GET",
     lambda: f"/api/v1/calendar/callback?code=demo-cal-code&state={ctx['cal_state']}",
     before=_calendar_state)
case(169, "complete-calendar-authorization", "adviser", "GET", "/api/v1/calendar/callback?error=access_denied")
case(171, "synchronize-calendar-again", "student", "POST", "/api/v1/me/calendar/sync")
case(172, "disconnect-calendar", "adviser", "DELETE", "/api/v1/me/calendar")
case(173, "disconnect-calendar", "student", "DELETE", "/api/v1/me/calendar")

# 2.14 Academic Years
case(174, "list-academic-years", "registrar", "GET", "/api/v1/academic-years")
case(175, "list-academic-years", "student", "GET", "/api/v1/academic-years")
case(176, "create-academic-year", "registrar", "POST", "/api/v1/academic-years",
     body={"label": "2028-2029", "semesterLabel": "First Semester", "activate": False},
     after=lambda r: ctx.update(temp_year_id=r.json()["data"]["id"]))
case(177, "create-academic-year", "student", "POST", "/api/v1/academic-years",
     body={"label": "2028-2029", "semesterLabel": "First Semester", "activate": False})
case(178, "edit-the-current-academic-year", "registrar", "PATCH",
     lambda: f"/api/v1/academic-years/{ctx['year_id']}",
     body={"label": "2026-2027", "semesterLabel": "First Semester"})
case(179, "edit-the-current-academic-year", "student", "PATCH",
     lambda: f"/api/v1/academic-years/{ctx['year_id']}",
     body={"label": "2026-2027", "semesterLabel": "First Semester"})
case(182, "preview-academic-year-activation", "registrar", "GET",
     lambda: f"/api/v1/academic-years/{ctx['temp_year_id']}/activation")
case(183, "preview-academic-year-activation", "student", "GET",
     lambda: f"/api/v1/academic-years/{MISSING}/activation")
case(184, "activate-an-academic-year", "registrar", "POST",
     lambda: f"/api/v1/academic-years/{ctx['year_id']}/activation")
case(185, "activate-an-academic-year", "student", "POST",
     lambda: f"/api/v1/academic-years/{MISSING}/activation")
case(180, "delete-an-empty-academic-year", "registrar", "DELETE",
     lambda: f"/api/v1/academic-years/{ctx['temp_year_id']}")
case(181, "delete-an-empty-academic-year", "student", "DELETE",
     lambda: f"/api/v1/academic-years/{MISSING}")

# 2.15 Assessment Requirements
case(188, "add-an-assessment-requirement", "registrar", "POST", "/api/v1/requirements",
     body={"label": "Assessment balance checked"},
     after=lambda r: ctx.update(req_id=r.json()["data"]["id"]))
case(189, "add-an-assessment-requirement", "student", "POST", "/api/v1/requirements",
     body={"label": "Unauthorized requirement"})
case(186, "list-assessment-requirements", "registrar", "GET", "/api/v1/requirements")
case(187, "list-assessment-requirements", None, "GET", "/api/v1/requirements")
case(190, "reorder-assessment-requirements", "registrar", "PUT", "/api/v1/requirements/order",
     body=lambda: {"orderedIds": [ctx["req_id"]]})
case(191, "reorder-assessment-requirements", "student", "PUT", "/api/v1/requirements/order",
     body=lambda: {"orderedIds": [ctx["req_id"]]})
case(192, "update-an-assessment-requirement", "registrar", "PATCH",
     lambda: f"/api/v1/requirements/{ctx['req_id']}",
     body={"label": "Assessment fee cleared", "isActive": True})
case(193, "update-an-assessment-requirement", "student", "PATCH",
     lambda: f"/api/v1/requirements/{MISSING}",
     body={"isActive": False})
case(194, "delete-an-assessment-requirement", "registrar", "DELETE",
     lambda: f"/api/v1/requirements/{ctx['req_id']}")
case(195, "delete-an-assessment-requirement", "student", "DELETE",
     lambda: f"/api/v1/requirements/{MISSING}")

# 2.16 Chatbot Knowledge, Profiling Form, Social Links, Signup Options
case(198, "replace-assistant-knowledge", "registrar", "PUT", "/api/v1/chatbot-knowledge",
     body={"content": "Complete all five pre-enrollment steps before joining your department queue."})
case(199, "replace-assistant-knowledge", "student", "PUT", "/api/v1/chatbot-knowledge",
     body={"content": "Unauthorized"})
case(196, "read-assistant-knowledge", "registrar", "GET", "/api/v1/chatbot-knowledge")
case(197, "read-assistant-knowledge", "student", "GET", "/api/v1/chatbot-knowledge")
case(202, "create-and-link-profiling-form", "officer", "POST", "/api/v1/profiling-form",
     body={"title": "Student Profiling Form 2026-2027"})
case(203, "create-and-link-profiling-form", "officer", "POST", "/api/v1/profiling-form",
     body={"title": "Duplicate Profiling Form"})
case(200, "read-the-linked-profiling-form", "officer", "GET", "/api/v1/profiling-form")
case(201, "read-the-linked-profiling-form", "student", "GET", "/api/v1/profiling-form")
case(204, "unlink-the-profiling-form", "officer", "DELETE", "/api/v1/profiling-form")
case(205, "unlink-the-profiling-form", "student", "DELETE", "/api/v1/profiling-form")
case(208, "add-or-update-a-social-media-link", "officer", "POST", "/api/v1/social-links",
     body={"name": "COT-SBO Official Page", "url": "https://facebook.com/buksu.cotsbo"},
     after=lambda r: ctx.update(social_id=r.json()["data"]["id"]))
case(209, "add-or-update-a-social-media-link", "student", "POST", "/api/v1/social-links",
     body={"name": "Unauthorized", "url": "https://example.org"})
case(206, "list-required-social-media-links", "officer", "GET", "/api/v1/social-links")
case(207, "list-required-social-media-links", None, "GET", "/api/v1/social-links")
case(210, "reorder-social-media-links", "officer", "PUT", "/api/v1/social-links/order",
     body=lambda: {"orderedIds": [ctx["social_id"]]})
case(211, "reorder-social-media-links", "student", "PUT", "/api/v1/social-links/order",
     body=lambda: {"orderedIds": [ctx["social_id"]]})
case(212, "edit-a-social-media-link", "officer", "PATCH",
     lambda: f"/api/v1/social-links/{ctx['social_id']}",
     body={"name": "COT-SBO Facebook Page", "url": "https://facebook.com/buksu.cotsbo"})
case(213, "edit-a-social-media-link", "student", "PATCH",
     lambda: f"/api/v1/social-links/{MISSING}",
     body={"name": "Unauthorized", "url": "https://example.org"})
case(214, "delete-a-social-media-link", "officer", "DELETE",
     lambda: f"/api/v1/social-links/{ctx['social_id']}")
case(215, "delete-a-social-media-link", "student", "DELETE",
     lambda: f"/api/v1/social-links/{MISSING}")
case(216, "read-registration-options", None, "GET", "/api/v1/signup-options")

# 2.17 Launch, Overview, Stamp, Notifications
case(218, "load-the-landing-screen-bundle", "student", "GET", "/api/v1/me/launch")
case(220, "read-officer-or-admin-overview", "officer", "GET", "/api/v1/me/overview")
case(221, "read-officer-or-admin-overview", "student", "GET", "/api/v1/me/overview")
case(222, "read-my-digital-stamp", "officer", "GET", "/api/v1/me/stamp")
case(223, "read-my-digital-stamp", "student", "GET", "/api/v1/me/stamp")
case(224, "update-my-digital-stamp", "officer", "PATCH", "/api/v1/me/stamp", body={"name": "Liza Garcia, SBO Secretary"})
case(225, "update-my-digital-stamp", "registrar", "PATCH", "/api/v1/me/stamp", body={"name": "Registrar Office"})
case(226, "read-my-notifications", "student", "GET", "/api/v1/me/notifications")
case(227, "read-my-notifications", None, "GET", "/api/v1/me/notifications")

# 2.19 User management
case(236, "search-user-directory", "registrar", "GET", "/api/v1/users?q=reyes&page=1&pageSize=50")
case(237, "search-user-directory", "officer", "GET", "/api/v1/users?q=reyes&page=1&pageSize=50")
case(238, "change-permissions-in-bulk", "registrar", "PATCH", "/api/v1/users",
     body=lambda: {"userIds": [user_id("ana.reyes@gmail.com")], "role": "SBO_OFFICER"})
case(239, "change-permissions-in-bulk", "officer", "PATCH", "/api/v1/users",
     body=lambda: {"userIds": [user_id("ana.reyes@gmail.com")], "role": "STUDENT"})
case(240, "block-or-delete-selected-accounts", "registrar", "DELETE", "/api/v1/users",
     body=lambda: {"userIds": [user_id("pedro.lim@gmail.com"), user_id("rosa.villanueva@gmail.com")]})
case(241, "block-or-delete-selected-accounts", "officer", "DELETE", "/api/v1/users",
     body=lambda: {"userIds": [user_id("ben.torres@gmail.com")]})
case(242, "change-one-permission", "registrar", "PATCH", lambda: f"/api/v1/users/{user_id('ana.reyes@gmail.com')}",
     body={"role": "STUDENT"})
case(243, "change-one-permission", "registrar", "PATCH", lambda: f"/api/v1/users/{user_id('adviser@buksu.edu.ph')}",
     body={"role": "SBO_OFFICER"})
case(245, "purge-blocked-account", "registrar", "DELETE", lambda: f"/api/v1/users/{user_id('ben.torres@gmail.com')}")
case(244, "purge-blocked-account", "registrar", "DELETE", lambda: f"/api/v1/users/{ctx['purge_id']}",
     before=lambda: (ctx.update(purge_id=user_id("carlo.mendoza@gmail.com")), _block("carlo.mendoza@gmail.com")))
case(246, "set-replacement-student-password", "registrar", "POST",
     lambda: f"/api/v1/users/{user_id('juan.delacruz@gmail.com')}/password-reset",
     body={"newPassword": PASSWORD})
case(247, "set-replacement-student-password", "registrar", "POST",
     lambda: f"/api/v1/users/{user_id('juan.delacruz@gmail.com')}/password-reset",
     body={"newPassword": "short"})

# 2.22 Chat & 2.23 Health
case(265, "stream-an-enrollment-assistant-reply", "student", "POST", "/api/v1/chat/stream",
     body={"messages": [{"role": "user", "text": "What are the pre-enrollment steps?"}]})
case(266, "stream-an-enrollment-assistant-reply", "student", "POST", "/api/v1/chat/stream",
     body={"messages": []})
case(267, "check-basic-application-health", None, "GET", "/api/v1/health")


# --------------------------------------------------------------------------- run + render
def value(v):
    return v() if callable(v) else v


def human_size(n):
    if n < 1024:
        return f"{n} Bytes"
    return f"{n / 1024:.2f} KB" if n < 1024 * 1024 else f"{n / 1024 / 1024:.2f} MB"


def focus_line(text, needle):
    if not needle:
        return 0
    hit = next((i for i, line in enumerate(text.splitlines()) if needle in line), 0)
    return max(hit - 2, 0)


def run(c):
    if c["before"]:
        c["before"]()
    path, body = value(c["path"]), value(c["body"])
    if c["role"] == "signout":
        cookie = ctx["signout_cookie"]
    elif c["role"] == "google_state":
        cookie = ctx["google_cookie"]
    else:
        cookie = jars.get(c["role"])
    headers = DEFAULT_HEADERS + ([("Cookie", cookie), ("Origin", ORIGIN)] if cookie else []) + [(k, value(v)) for k, v in c["headers"].items()]
    r = send(c["method"], BASE + path, json=body, headers=dict(headers))
    if c["after"] and r.status_code < 400:
        c["after"](r)
    raw_headers = list(r.raw.headers.items())
    ctype = r.headers.get("content-type", "")
    is_json = "json" in ctype
    if is_json and r.content:
        text = json.dumps(r.json(), indent=2, ensure_ascii=False)
    elif ctype.startswith("image/") or ctype == "application/octet-stream":
        text = f"<binary {ctype}, {len(r.content)} bytes>"
    else:
        text = r.text
    cookies = [(h.split("=", 1)[0], h.split("=", 1)[1].split(";", 1)[0]) for k, h in raw_headers if k.lower() == "set-cookie"]
    resp_tab = "headers" if 300 <= r.status_code < 400 else "response"
    req_tab = c["tab"] or ("auth" if c["role"] is None and r.status_code == 401 else "body")
    return dict(
        fig=c["fig"], slug=c["slug"], method=c["method"], url=BASE + path,
        body=json.dumps(body, indent=2, ensure_ascii=False) if body is not None else "",
        reqHeaders=headers, reqTab=req_tab, status=r.status_code, reason=HTTPStatus(r.status_code).phrase,
        size=human_size(len(r.content)), time=round(r.elapsed.total_seconds() * 1000),
        respHeaders=[(k.lower(), v) for k, v in raw_headers],
        cookies=cookies, respTab=resp_tab,
        isJson=is_json, text=text[:200000], start=focus_line(text, c["focus"]),
    )


def should_expand_height(res):
    lines = res["text"].splitlines()
    has_long_line = len(res["url"]) > 78 or any(len(line) > 78 for line in lines)
    return len(lines) <= 35 and (has_long_line or len(lines) > 14)


def render(results):
    from playwright.sync_api import sync_playwright
    OUT.mkdir(exist_ok=True)
    html = (HERE / "thunder.html").read_text(encoding="utf-8")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1340, "height": 420}, device_scale_factor=2.5)
        page.set_content(html)
        for res in results:
            page.set_viewport_size({"width": 1340, "height": 420})
            page.evaluate("render", res)
            h = page.evaluate("() => measureHeight(840)") if should_expand_height(res) else 420
            if h != 420:
                page.set_viewport_size({"width": 1340, "height": h})
            shot = Image.open(io.BytesIO(page.screenshot())).resize((2680, h * 2), Image.LANCZOS)
            shot.save(OUT / f"fig-{res['fig']:03d}-{res['slug']}.png")
        browser.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--render-only", action="store_true")
    ap.add_argument("--figs", help="Comma-separated figure numbers to re-run and re-render")
    a = ap.parse_args()
    only_figs = {int(x.strip()) for x in a.figs.split(",") if x.strip()} if a.figs else None
    saved = {r["fig"]: r for r in json.loads(RESULTS.read_text(encoding="utf-8"))} if RESULTS.exists() else {}
    if not a.render_only:
        seed()
        for c in CASES:
            if only_figs and c["fig"] not in only_figs:
                continue
            try:
                res = run(c)
            except Exception as e:  # keep going; report at the end
                print(f"FIG {c['fig']:>3} ERROR {e}", file=sys.stderr)
                continue
            saved[c["fig"]] = res
            print(f"FIG {c['fig']:>3} {c['method']:6} {res['status']} {res['url'][len(BASE):][:70]}  {res['text'][:110]!r}", flush=True)
        RESULTS.write_text(json.dumps([saved[k] for k in sorted(saved)], indent=1, ensure_ascii=False), encoding="utf-8")
    to_render = [v for v in sorted(saved.values(), key=lambda r: r["fig"]) if not only_figs or v["fig"] in only_figs]
    render(to_render)
    print(f"rendered {len(to_render)} -> {OUT}", flush=True)


if __name__ == "__main__":
    main()
