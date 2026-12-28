// Use the problem numbers printed on each worksheet. In Lesson 1.3 the
// problem after 28 repeats the number 22. There is no problem 29.
const worksheetProblems: Record<number, string[]> = {
  1: [
    "11 to 24",
    "14 to 27",
    "16 to 28 and 30 to 36",
    "14 to 39",
    "17 to 23",
    "17 to 26",
    "9 to 25",
  ],
  2: ["25 to 45", "15 to 31", "18 to 35", "23 to 39", "23 to 46", "17 to 34"],
  3: ["13 to 30", "17 to 31", "9 to 15", "13 to 18", "13 to 30", "10 to 17"],
  4: [
    "18 to 25",
    "19 to 43",
    "19 to 29",
    "29 to 49",
    "28 to 44",
    "22 to 36",
    "27 to 49",
    "15 to 24",
  ],
  5: [
    "27 to 51",
    "42 to 63",
    "19 to 26",
    "26 to 51",
    "27 to 42",
    "17 to 26",
    "19 to 31",
    "15 to 21",
  ],
  6: [
    "22 to 40",
    "14 to 38",
    "23 to 37",
    "26 to 46",
    "18 to 35",
    "22 to 36",
    "21 to 35",
    "18 to 33",
    "9 to 16",
  ],
  7: ["15 to 31", "15 to 26", "21 to 35", "14 to 30", "13 to 29", "7 to 30", "5 to 14", "5 to 10"],
  8: ["22 to 39", "25 to 44", "11 to 35", "17 to 27", "35 to 65", "21 to 54", "37 to 59"],
  9: [
    "33 to 46",
    "21 to 47",
    "27 to 43",
    "22 to 30",
    "15 to 27",
    "15 to 24",
    "12 to 18",
    "16 to 25",
    "31 to 45",
  ],
  10: ["28 to 61", "23 to 56", "24 to 53", "33 to 66", "59 to 80", "31 to 55", "16 to 36"],
  11: ["37 to 58", "23 to 64", "24 to 68", "21 to 80", "26 to 49", "37 to 85", "22 to 70"],
  12: [
    "21 to 36",
    "39 to 65",
    "15 to 32",
    "39 to 70",
    "29 to 39",
    "35 to 68",
    "14 to 49",
    "1 to 34",
    "19 to 40",
  ],
  13: ["1 to 48", "17 to 42", "13 to 63", "25 to 40", "25 to 62"],
};

export function worksheetPath(unit: number, lesson: number) {
  return (
    "/curriculum/im2/worksheets/Int2_" +
    String(unit).padStart(2, "0") +
    String(lesson).padStart(2, "0") +
    "_practice.pdf"
  );
}

export function worksheetNote(unit: number, lesson: number) {
  if (unit === 13 && lesson === 1)
    return "For Problem 11, decide whether 2.5 is a possible sine value. Explain your answer.";
  if (unit === 13 && lesson === 2)
    return "For Problem 9, test 30° and decide whether the equation is an identity. For Problem 23, assume the angles of incidence and refraction add to 90°.";
  return "";
}

export function exploreDirections(markdown: string) {
  return markdown
    .replace(
      /\b(?:Students|They(?: also)?) (explore|examine|investigate|consider|discover|notice)\b/g,
      (_, verb: string) => verb[0].toUpperCase() + verb.slice(1),
    )
    .replace(", students explore", ", explore")
    .replace("students can predict", "you can predict")
    .replace("when they multiply", "when you multiply")
    .replace("Inquiry Question:", "**Answer the question. Explain your reasoning.**\n");
}

const worksheetData = "Use the worksheet data and diagrams for these exercises.\n\n";

export function mixedExercises(unit: number, lesson: number, markdown: string) {
  const range = worksheetProblems[unit]?.[lesson - 1];
  if (!range) return markdown;
  const note = worksheetNote(unit, lesson);
  const prompt =
    `For more practice, do problems ${range} in the [worksheet (PDF)](${worksheetPath(unit, lesson)}).` +
    (note ? " " + note : "");
  // The PDF supplies the missing data and figures. Keep the inline problem
  // sets, including their illustrations, separate from the worksheet summaries.
  if (!/^(?:Practice |The mixed exercises |Problems \d+)/.test(markdown)) {
    // Many Unit 4 and Unit 6 tasks name a figure that only the PDF shows.
    const data = unit === 4 || (unit === 6 && lesson > 1) ? worksheetData : "";
    return prompt + "\n\n" + data + markdown;
  }
  if (![7, 8, 10, 11].includes(unit) && !(unit === 12 && lesson === 7)) return prompt;
  if ((unit === 10 && lesson === 6) || (unit === 11 && lesson === 7)) return prompt;

  // These sets start with an overview and then give individual tasks.
  const tasks = markdown
    .slice(markdown.indexOf("\n\n") + 2)
    .replace("* Finding and correcting", "* Find and correct")
    .replace(/^\* (Classify|Add|Find|Multiply|Simplify|Factor|Identify)ing /gm, "* $1 ")
    .replace(/^\* (Analyz|Writ|Creat|Combin|Solv|Squar|Cub|Rais)ing /gm, "* $1e ");
  return prompt + "\n\n" + worksheetData + tasks;
}
