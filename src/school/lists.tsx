import { Icon, Menu } from "../shared/ui";
import { SchoolAvatar } from "./SchoolDetails";
import { studentId, teacherId, type SchoolTab } from "./detail-records";
import type { SchoolPhotos } from "./detail-photos";
import {
  attendanceSectionData,
  bdayData,
  bnCls,
  bnSec,
  classData,
  deptData,
  eventsData,
  leaveData,
  perfData,
  paymentsData,
  routineData,
  studentsSectionData,
  type SchoolStudent,
  type SchoolTeacher,
  type Payment,
} from "./data";
const banglaDigits = "০১২৩৪৫৬৭৮৯";
export const toBn = (value: string | number) =>
  String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);
export const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("");
const attColor = (value: number) =>
  value >= 95 ? "#1E7A4F" : value >= 90 ? "#2B6CB0" : "#D99A26";
export const stuClsLabel = (
  student: { cls: number; sec: string },
  bn: boolean,
) =>
  bn
    ? bnCls[student.cls] + " " + bnSec[student.sec]
    : "Class " + student.cls + student.sec;
const attSecLabel = stuClsLabel;
const perfLabel = (row: { label: string }, bn: boolean) =>
  bn
    ? toBn(row.label.slice(0, -1)) + (bnSec[row.label.slice(-1)] ?? "")
    : row.label;
export function schoolLists({
  bn,
  students,
  teachers,
  allStudents,
  allTeachers,
  payments,
  selectClass,
  selectDepartment,
  showPerson,
  openRecord,
  photos,
}: {
  bn: boolean;
  students: SchoolStudent[];
  teachers: SchoolTeacher[];
  allStudents: SchoolStudent[];
  allTeachers: SchoolTeacher[];
  payments: Payment[];
  selectClass: (cls: string) => void;
  selectDepartment: (department: string) => void;
  showPerson: (person: SchoolStudent | SchoolTeacher) => void;
  openRecord: (tab: SchoolTab, id: string) => void;
  photos: SchoolPhotos;
}) {
  const number = (value: string | number) => (bn ? toBn(value) : value);
  const top = [...allStudents].sort((a, b) => b.att - a.att).slice(0, 4);
  const classTeachers = allTeachers.filter((teacher) => teacher.ct);
  const follow = [...attendanceSectionData]
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 3);
  const personMenu = (person: SchoolStudent | SchoolTeacher, bn: boolean) => (
    <Menu
      label={(bn ? "বিকল্প " : "Actions for ") + (bn ? person.bn : person.name)}
      trigger={<i className="ph ph-dots-three-vertical" aria-hidden />}
      items={[[bn ? "বিবরণ" : "View details", () => showPerson(person)]]}
    />
  );
  return {
    classBars: classData.map((c) => (
      <div className="bar-row" key={c.label}>
        <div className="bl">{bn ? c.bn : c.label}</div>
        <div className="bar-track">
          <div
            className="bar-fill"
            style={{ width: `${c.pct}%`, background: `${c.color}` }}
          ></div>
        </div>
        <div className="bv">{bn ? toBn(c.value) : c.value}</div>
      </div>
    )),
    routineList: routineData.map((r) => (
      <div className={`routine-item ${r.type}`} key={r.t1}>
        <div className="time">
          <div className="t1">{bn ? toBn(r.t1) : r.t1}</div>
          <div className="t2">{r.t2}</div>
        </div>
        <span
          style={{
            width: "1px",
            alignSelf: "stretch",
            background: `${r.type === "now" ? "#B9D8C2" : "var(--border)"}`,
          }}
        ></span>
        <div className="subj">
          <div className="s1">{bn ? r.bn : r.en}</div>
          <div className="s2">{bn ? r.metaBn : r.metaEn}</div>
        </div>
        {r.type === "now" && (
          <span className="chip green">
            <span className="live-dot" />
            {bn ? "চলছে" : "Now"}
          </span>
        )}
        {r.type === "break" && (
          <i
            className="ph ph-coffee"
            style={{ fontSize: 19, color: "var(--amber)" }}
          />
        )}
        <button
          className="school-row-action"
          type="button"
          aria-label={(bn ? "বিস্তারিত " : "Details for ") + (bn ? r.bn : r.en)}
          onClick={() => openRecord("routine", r.t1.replace(":", ""))}
        >
          <Icon name="caret-right" />
        </button>
      </div>
    )),
    eventList: eventsData.map((e) => (
      <div className="event-item" key={e.d}>
        <div className="date-tile">
          <div>
            <div className="d">{bn ? toBn(e.d) : e.d}</div>
            <div className="m">{bn ? e.mBn : e.mEn}</div>
          </div>
        </div>
        <div className="et">
          <div className="n">{bn ? e.bn : e.en}</div>
          <div className="s">{bn ? e.subBn : e.subEn}</div>
        </div>
        <div
          className="card-ic"
          style={{
            background: `${e.bg}`,
            color: `${e.fg}`,
            width: "32px",
            height: "32px",
            fontSize: "16px",
          }}
        >
          <i className={`ph-bold ${e.ic}`}></i>
        </div>
        <button
          className="school-row-action"
          type="button"
          aria-label={(bn ? "বিস্তারিত " : "Details for ") + (bn ? e.bn : e.en)}
          onClick={() => openRecord("dashboard", "event-" + e.d)}
        >
          <Icon name="caret-right" />
        </button>
      </div>
    )),
    perfList: perfData.map((p) => (
      <div className="perf-row" key={p.label}>
        <div className="pl">{p.label}</div>
        <div className="thin-track">
          <div
            className="thin-fill"
            style={{ width: `${p.pct}%`, background: `${p.color}` }}
          ></div>
        </div>
        <div className="pv">{bn ? toBn(p.pct + "%") : p.pct + "%"}</div>
      </div>
    )),
    payList: payments.map((p) => (
      <div className="pay-item" key={p.name}>
        <div className="avatar" style={{ background: `${p.bg}` }}>
          {initials(p.name)}
        </div>
        <div className="who">
          <div className="n">{bn ? p.bn : p.name}</div>
          <div className="s">
            {bn ? p.clsBn : p.clsEn} · {bn ? toBn(p.time) : p.time}
          </div>
        </div>
        <span className={`pay-method ${p.mClass}`}>{p.method}</span>
        <div className="pay-amt">{bn ? toBn(p.amt) : p.amt}</div>
        <button
          className="school-row-action"
          type="button"
          aria-label={(bn ? "রসিদ " : "Receipt for ") + (bn ? p.bn : p.name)}
          onClick={() =>
            openRecord("fees", "payment-" + (paymentsData.indexOf(p) + 1))
          }
        >
          <Icon name="caret-right" />
        </button>
      </div>
    )),
    classCards: studentsSectionData.map((c) => (
      <button
        className="class-card"
        data-cls={`${c.cls}`}
        aria-label={`${bn ? bnCls[c.cls] : "Class " + c.cls}`}
        key={c.cls}
        onClick={() => selectClass(String(c.cls))}
      >
        <div className="cc-top">
          <div
            className="card-ic"
            style={{
              background: `${c.color}1F`,
              color: `${c.color}`,
              width: "34px",
              height: "34px",
              fontSize: "17px",
            }}
          >
            <i className="ph-bold ph-users-three"></i>
          </div>
          <span className="chip green">
            {bn ? toBn(c.pct + "%") : c.pct + "%"}
          </span>
        </div>
        <div className="cc-name">
          {bn ? bnCls[c.cls] + " শ্রেণি" : "Class " + c.cls}
        </div>
        <div className="cc-big">{bn ? toBn(c.count) : c.count}</div>
        <div className="cc-sub">
          {c.sections} {bn ? "শাখা" : "sections"} ·{" "}
          {bn ? toBn(c.boys + "/" + c.girls) : c.boys + "/" + c.girls}{" "}
          {bn ? "ছেলে/মেয়ে" : "B/G"}
        </div>
        <div className="mini-track">
          <div
            className="mini-fill"
            style={{ width: `${c.pct}%`, background: `${c.color}` }}
          ></div>
        </div>
        <div className="cc-teacher">
          <div className="avatar" style={{ background: `${c.color}` }}>
            {c.tInit}
          </div>
          <span>{bn ? c.teacherBn : c.teacher}</span>
        </div>
      </button>
    )),
    stuList: students.map((s) => (
      <div className="stu-item" key={s.name + s.roll}>
        <SchoolAvatar
          name={bn ? s.bn : s.name}
          photo={photos["student-" + studentId(s)]}
        />
        <div className="who">
          <div className="n">
            {bn ? s.bn : s.name}
            {s.sch && (
              <span className="sch-badge">{bn ? "বৃত্তি" : "Scholarship"}</span>
            )}
          </div>
          <div className="s">
            {stuClsLabel(s, bn)} ·{" "}
            {bn
              ? "রোল " + toBn(String(s.roll).padStart(2, "0"))
              : "Roll " + String(s.roll).padStart(2, "0")}
          </div>
        </div>
        <div className="stu-att">
          <div className="thin-track">
            <div
              className="thin-fill"
              style={{ width: `${s.att}%`, background: `${attColor(s.att)}` }}
            ></div>
          </div>
          <div className="v">
            {bn ? toBn(s.att + "%") : s.att + "%"} {bn ? "উপস্থিতি" : "present"}
          </div>
        </div>
        {personMenu(s, bn)}
      </div>
    )),
    topList: top.map((s, i) => (
      <div className="pay-item" key={s.name + s.roll}>
        <div
          className="avatar"
          style={{ background: `${i === 0 ? "#D99A26" : s.bg}` }}
        >
          {i + 1}
        </div>
        <div className="who">
          <div className="n">{bn ? s.bn : s.name}</div>
          <div className="s">{stuClsLabel(s, bn)}</div>
        </div>
        <div className="pay-amt" style={{ color: `${attColor(s.att)}` }}>
          {bn ? toBn(s.att + "%") : s.att + "%"}
        </div>
      </div>
    )),
    bdayList: bdayData.map((s) => (
      <div className="pay-item" key={s.name}>
        <div className="avatar" style={{ background: `${s.bg}` }}>
          {initials(s.name)}
        </div>
        <div className="who">
          <div className="n">{bn ? s.bn : s.name}</div>
          <div className="s">{stuClsLabel(s, bn)}</div>
        </div>
        <span className="chip rose">
          <i className="ph-bold ph-cake"></i>
          {bn ? s.dateBn : s.date}
        </span>
      </div>
    )),
    deptCards: deptData.map((d) => (
      <button
        className="dept-card"
        data-dept={`${d.key}`}
        aria-label={`${bn ? d.bn : d.en}`}
        key={d.key}
        onClick={() => selectDepartment(d.key)}
      >
        <div className="cc-top">
          <div
            className="card-ic"
            style={{
              background: `${d.color}1F`,
              color: `${d.color}`,
              width: "34px",
              height: "34px",
              fontSize: "17px",
            }}
          >
            <i className="ph-bold ph-buildings"></i>
          </div>
          <span className="chip green">
            {bn ? toBn(d.att + "%") : d.att + "%"}
          </span>
        </div>
        <div className="cc-name">{bn ? d.bn : d.en}</div>
        <div className="cc-big">{bn ? toBn(d.count) : d.count}</div>
        <div className="cc-sub">{bn ? d.subBn : d.sub}</div>
        <div className="mini-track">
          <div
            className="mini-fill"
            style={{ width: `${d.att}%`, background: `${d.color}` }}
          ></div>
        </div>
        <div className="cc-teacher">
          <div className="avatar" style={{ background: `${d.color}` }}>
            {d.hInit}
          </div>
          <span>{bn ? d.headBn : d.head}</span>
        </div>
      </button>
    )),
    teaList: teachers.map((t) => (
      <div className="stu-item" key={t.name + t.periods}>
        <SchoolAvatar
          name={bn ? t.bn : t.name}
          photo={photos["teacher-" + teacherId(t)]}
        />
        <div className="who">
          <div className="n">
            {bn ? t.bn : t.name}
            {t.ct && (
              <span className="sch-badge">
                {bn ? "শ্রেণি শিক্ষক" : "Class Teacher"}
              </span>
            )}
          </div>
          <div className="s">
            {bn ? t.subjectBn : t.subject} · {bn ? t.classesBn : t.classes} ·{" "}
            {number(t.periods)} {bn ? "পিরিয়ড/সপ্তাহ" : "periods/week"}
            {t.ct ? " · " + (bn ? t.ctBn : t.ct) : ""}
          </div>
        </div>
        <div className="stu-att">
          <div className="thin-track">
            <div
              className="thin-fill"
              style={{ width: `${t.att}%`, background: `${attColor(t.att)}` }}
            ></div>
          </div>
          <div className="v">
            {bn ? toBn(t.att + "%") : t.att + "%"} {bn ? "উপস্থিতি" : "present"}
          </div>
        </div>
        {personMenu(t, bn)}
      </div>
    )),
    leaveList: leaveData.map((t) => (
      <div className="pay-item" key={t.name}>
        <div className="avatar" style={{ background: `${t.bg}` }}>
          {initials(t.name)}
        </div>
        <div className="who">
          <div className="n">{bn ? t.bn : t.name}</div>
          <div className="s">
            {bn ? t.subjectBn : t.subject} · {bn ? t.reasonBn : t.reason}
          </div>
        </div>
        <span className="chip amber">
          <i className="ph-bold ph-clock"></i>
          {bn ? t.untilBn : t.until}
        </span>
      </div>
    )),
    classTeaList: classTeachers.map((t) => (
      <div className="pay-item" key={t.name + t.periods}>
        <div className="avatar" style={{ background: `${t.bg}` }}>
          {initials(t.name)}
        </div>
        <div className="who">
          <div className="n">{bn ? t.bn : t.name}</div>
          <div className="s">
            {bn ? t.ctBn : t.ct} · {bn ? t.subjectBn : t.subject}
          </div>
        </div>
        <div className="pay-amt" style={{ color: `${attColor(t.att)}` }}>
          {bn ? toBn(t.att + "%") : t.att + "%"}
        </div>
      </div>
    )),
    attFollowList: follow.map((s) => (
      <div className="perf-row" key={s.cls + s.sec}>
        <div className="pl">{attSecLabel(s, bn)}</div>
        <div className="thin-track">
          <div
            className="thin-fill"
            style={{ width: `${s.pct}%`, background: `${attColor(s.pct)}` }}
          ></div>
        </div>
        <div className="pv">{bn ? toBn(s.pct + "%") : s.pct + "%"}</div>
      </div>
    )),
    attSectionBody: attendanceSectionData.map((s) => (
      <tr key={s.cls + s.sec}>
        <td>
          <button
            className="school-detail-back"
            type="button"
            onClick={() => openRecord("attendance", s.cls + "-" + s.sec)}
          >
            {attSecLabel(s, bn)} <Icon name="caret-right" />
          </button>
        </td>
        <td>{number(s.present)}</td>
        <td>{number(s.absent)}</td>
        <td>{number(s.late)}</td>
        <td>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              minWidth: "150px",
            }}
          >
            <div className="thin-track" style={{ flex: "1" }}>
              <div
                className="thin-fill"
                style={{ width: `${s.pct}%`, background: `${attColor(s.pct)}` }}
              ></div>
            </div>
            <b style={{ color: "var(--ink)" }}>
              {bn ? toBn(s.pct + "%") : s.pct + "%"}
            </b>
          </div>
        </td>
      </tr>
    )),
    attPerfList: perfData.map((p) => (
      <div className="perf-row" key={p.label}>
        <div className="pl">{perfLabel(p, bn)}</div>
        <div className="thin-track">
          <div
            className="thin-fill"
            style={{ width: `${p.pct}%`, background: `${p.color}` }}
          ></div>
        </div>
        <div className="pv">{bn ? toBn(p.pct + "%") : p.pct + "%"}</div>
      </div>
    )),
  };
}
