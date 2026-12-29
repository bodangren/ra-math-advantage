# Student records for the high school math pilot

**Use synthetic accounts only.** Daniel has not supplied the school terms, the retention period or permission for real records. Keep real names, school records and test scores out of the pilot.

## Where the records go

All four courses use `https://hsmath.reading-advantage.com`. Cloudflare Pages sends requests to a private Worker. The school Convex deployment is `reliable-bullfrog-377` in Sydney, Australia. Verify the certificate and sign-in before school use. Artificial intelligence tutoring is off.

## What the app stores

Use a student alias. The app stores the profile, sign-in credential, enrollments, parent links, answers, revisions, practice attempts, scores, feedback, progress, learning evidence and scheduled reviews. The app has no automatic school retention period.

Teachers see up to 24 recent prerequisite attempts in their course. **Older results** shows the latest answer for each step missing from that list. The app stores the answers and step results. An AP Precalculus teacher can replace a rating of 0 to 4 for a standard. Ratings and prerequisite checks do not change grades or mastery.

Withdrawal removes access through one class. It keeps the account and work. Reactivation restores the enrollment.

## MAP Growth comparisons

The downloaded report contains answer keys for all four courses. It contains no student records. Teachers compare Integrated Math 1, 2 and 3 results in the offline report. The report does not upload pasted scores or decisions. Use temporary anonymous keys. Select **Clear student work** before changing students. Select **Clear** in each score comparison tab separately.

## Export and deletion

1. Confirm the deployment, student identifier (ID) and alias. Both operations cover all four courses, including AP written work and teacher ratings.
2. From `apps/math`, use the authorized operator account. Run `node scripts/export-student.mjs reliable-bullfrog-377 <student-id> <new-file>`. Use a new private file outside the repository.
3. Check the student ID. The export omits credentials and sign-in counters. Review display names, parent and teacher IDs and free text before release.
4. After school authorization, select `reliable-bullfrog-377` in the Convex dashboard. Run `studentData:deleteStudent` with `studentId` and the exact alias in `confirmUsername`. If the result is `repeat`, run it again until the result is `deleted`.
5. Verify removal of the account and work. Check another student in the same class. Deletion removes the student ID from shared imports. It keeps other accounts and shared lessons.

The export reads a large table in pages. Deletion removes 14,000 rows in one call. The first call closes the account. Check any error before you retry. Deletion leaves exports, local report entries, clipboard copies, printouts and backups intact. Keep these copies private. The school must specify when to remove them.
