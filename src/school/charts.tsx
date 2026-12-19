import { useDark } from "../shared/theme";
import {
  Chart,
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { studentsSectionData, subjectData } from "./data";
import { useLocale } from "../shared/ui";

Chart.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
);

export function SchoolChart({
  kind,
  monthly = false,
  size: chartSize,
}: {
  kind:
    | "attendance"
    | "fee"
    | "spark"
    | "enrollment"
    | "level"
    | "subjects"
    | "teacherType";
  monthly?: boolean;
  size?: number;
}) {
  const { t, bn } = useLocale();
  const dark = useDark((state) => state.dark);
  const green = dark ? "#81d4a6" : "#1e7a4f";
  const blue = dark ? "#91bdf4" : "#2b6cb0";
  const amber = dark ? "#edb563" : "#e8a33d";
  const font = {
    family: bn ? "Tiro Bangla" : "Plus Jakarta Sans Variable",
    size: 11,
  };
  const color = dark ? "#a9beb0" : "#617168";
  const ticks = { color, font };
  const x = { grid: { display: false }, ticks };
  const y = {
    beginAtZero: true,
    grid: { color: dark ? "#34473c" : "#eef1e9" },
    ticks,
    border: { display: false },
  };
  const plugins = { tooltip: { titleFont: font, bodyFont: font } };
  const animation: false | { duration: number } = matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches
    ? false
    : { duration: 350 };
  const lineOptions: ChartOptions<"line"> = {
    animation,
    plugins,
    maintainAspectRatio: false,
    scales: { x, y },
  };

  if (kind === "attendance") {
    const labels = monthly
      ? t("Week 1|Week 2|Week 3|Week 4", "সপ্তাহ ১|সপ্তাহ ২|সপ্তাহ ৩|সপ্তাহ ৪")
      : t("Sun|Mon|Tue|Wed|Thu", "রবি|সোম|মঙ্গল|বুধ|বৃহস্পতি");
    return (
      <Line
        aria-label={t("Attendance trend", "উপস্থিতির প্রবণতা")}
        role="img"
        options={{
          ...lineOptions,
          scales: {
            x,
            y: {
              ...y,
              min: 0,
              max: 100,
              ticks: { ...ticks, callback: (v) => v + "%" },
            },
          },
        }}
        data={{
          labels: labels.split("|"),
          datasets: [
            {
              label: t("Present %", "উপস্থিত %"),
              data: monthly ? [93, 95, 94, 96] : [94, 96, 95, 97, 94.2],
              borderColor: green,
              backgroundColor: green + "25",
              fill: true,
              tension: 0.42,
              pointRadius: 4,
            },
            {
              label: t("Late", "দেরি"),
              data: monthly ? [3.4, 2.6, 2.9, 2.2] : [3.1, 2.4, 2.8, 2.1, 2.4],
              borderColor: amber,
              borderDash: [6, 5],
              tension: 0.42,
              pointRadius: 3,
            },
          ],
        }}
      />
    );
  }
  if (kind === "spark") {
    return (
      <Line
        aria-label={t("Student enrollment trend", "শিক্ষার্থী ভর্তির প্রবণতা")}
        role="img"
        options={{
          ...lineOptions,
          scales: { x: { display: false }, y: { display: false } },
          events: [],
        }}
        data={{
          labels: ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          datasets: [
            {
              data: [1180, 1195, 1208, 1215, 1240, 1262, 1284],
              borderColor: blue,
              backgroundColor: blue + "26",
              fill: true,
              pointRadius: 0,
              tension: 0.4,
            },
          ],
        }}
      />
    );
  }
  if (kind === "enrollment" || kind === "subjects") {
    const enrollment = kind === "enrollment";
    const labels = enrollment
      ? studentsSectionData.map(({ cls }) =>
          t("Class " + cls, "শ্রেণি " + cls.toLocaleString("bn")),
        )
      : subjectData.map((subject) => t(subject.en, subject.bn));
    const datasets = enrollment
      ? [
          {
            label: t("Boys", "ছেলে"),
            data: studentsSectionData.map((c) => c.boys),
            backgroundColor: blue,
            borderRadius: 7,
          },
          {
            label: t("Girls", "মেয়ে"),
            data: studentsSectionData.map((c) => c.girls),
            backgroundColor: amber,
            borderRadius: 7,
          },
        ]
      : [
          {
            label: t("Teachers", "শিক্ষক"),
            data: subjectData.map((s) => s.count),
            backgroundColor: subjectData.map((s) => s.color),
            borderRadius: 7,
          },
        ];
    return (
      <Bar
        aria-label={
          enrollment
            ? t("Enrollment", "ভর্তি")
            : t("Teachers by subject", "বিষয়ভিত্তিক শিক্ষক")
        }
        role="img"
        options={{
          animation,
          plugins,
          maintainAspectRatio: false,
          scales: { x, y },
        }}
        data={{ labels, datasets }}
      />
    );
  }
  const distributions = {
    fee: {
      title: t("Fee collection", "ফি সংগ্রহ"),
      labels: t("Collected|Due|Overdue", "সংগৃহীত|বাকি|মেয়াদোত্তীর্ণ"),
      values: [78, 15, 7],
      colors: [green, amber, "#d64541"],
    },
    level: {
      title: t("Shift distribution", "শিফটের বণ্টন"),
      labels: t("Morning|Day", "সকাল|দিবস"),
      values: [742, 542],
      colors: [green, amber],
    },
    teacherType: {
      title: t("Teacher types", "শিক্ষকের ধরন"),
      labels: t("Permanent|Contract|Part-time", "স্থায়ী|চুক্তিভিত্তিক|খণ্ডকালীন"),
      values: [58, 7, 3],
      colors: [green, amber, blue],
    },
  };
  const { title, labels, values, colors } = distributions[kind];
  const size = chartSize ?? (kind === "fee" ? 170 : 152);
  return (
    <Doughnut
      width={size}
      height={size}
      aria-label={title}
      role="img"
      options={{ plugins, animation, cutout: "72%", responsive: false }}
      data={{
        labels: labels.split("|"),
        datasets: [
          {
            data: values,
            backgroundColor: colors,
            borderColor: dark ? "#1b2821" : "#fff",
            borderWidth: 3,
            hoverOffset: 4,
          },
        ],
      }}
    />
  );
}
