import Link from "next/link";

/**
 * Page wrapper for the capstone guidelines page.
 */
export default function CapstoneGuidelinesPage() {
  return (
    <main className="flex-1 bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-12">
        <Link
          href="/capstone"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
        >
          &larr; Back to Capstone Overview
        </Link>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
          Capstone Guidelines
        </h1>
        <div className="space-y-6 font-body text-muted-foreground">
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">Overview</h2>
            <p>
              In Semester 1, each of the eight units takes 11 days. Spend seven days on lessons,
              three on the unit project and one on the test. Each day has a 40-minute period with an
              optional 5-minute extension.
            </p>
            <p className="mt-3">
              Semester 2 lasts about 15 weeks before graduation. During the 13-week capstone,
              propose a venture that meets a local need. Show investors how much money you need. Use
              the model to explain when the venture can pay its bills.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              Key Deliverables
            </h2>
            <ul className="list-disc pl-5 space-y-3">
              <li>
                <strong>Weeks 1–11</strong> · Complete one workbook each week in the app. Use the
                assigned case for the calculations. Use your own venture for the proposal. Cite the
                source and date for each outside fact.
              </li>
              <li>
                <strong>Weeks 1–12</strong> · Write a 150-word journal each week. Describe a
                challenge, a test and a decision. Explain how you showed courage, adaptability or
                persistence. Complete peer checklists in Weeks 2, 4, 6 and 10.
              </li>
              <li>
                <strong>Week 12</strong> · Prepare a 10-slide storyboard and two backup charts in
                the workbook. Rehearse your pitch. Revise a claim after the peer gallery walk.
              </li>
              <li>
                <strong>Week 13</strong> · Submit your business plan and linked model before the
                pitch. Present for 9 to 11 minutes. Give a live model tour in 3 minutes or less.
                Answer an investor question with evidence from a cell.
              </li>
              <li>
                <strong>After the defense</strong> · Complete the presentation record. Include your
                peer critique and a 500-word final reflection. Show the values before and after a
                revision. Explain what you can now do on your own.
              </li>
            </ul>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              Check your evidence
            </h2>
            <p>
              You can plan with your team. Submit your own workbook. Identify your contribution.
              Cite at least three Semester 1 models. Name the cells you used. Explain what changed.
              Disclose any assistance.
            </p>
            <p className="mt-3">
              Use cell references for totals. Predict the effect of a change in sales. Select
              <strong> Test a change</strong>. Follow the result through the statements. Check the
              closing cash and balance sheet. Select <strong>Restore workbook</strong>.
            </p>
          </section>
          <Link className="inline-block underline text-primary" href="/capstone/rubrics">
            Review the Capstone Rubrics
          </Link>
        </div>
      </div>
    </main>
  );
}

export const metadata = { title: "Capstone guidelines" };
