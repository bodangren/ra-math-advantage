# Student records for the high school math pilot

Use synthetic accounts only. Daniel has not supplied the school terms, the retention period or permission for real records. Do not enter real names, school records or test scores before approval.

## Where the records go

The four courses use one app. The planned Cloudflare Worker sends requests to Convex. The local check used a temporary Convex database on this computer. The school deployment, its region and the public address are pending. Verify the region in the Convex dashboard before school use. Keep artificial intelligence tutoring off for the pilot.

## What the app stores

Use a student alias. The app stores the profile, sign-in credential, enrollment, answers, revisions, practice attempts, scores, feedback, progress, learning evidence and scheduled reviews. An account can have work in more than one course. The app does not apply a school retention period automatically.

Prerequisite checks store answers and the result of each step in the target course. Teachers can see the 24 most recent checks for a student in their course. An AP Precalculus teacher can save a separate rating of 0 to 4 for a standard. A new rating replaces that teacher’s previous rating. Neither the rating nor a prerequisite check changes the student’s grade or mastery.

Withdrawal removes access through one class. It keeps the account and work. Reactivation restores the same enrollment. Use the deletion procedure to remove a student’s records.

## Export and deletion

1. Confirm the school, deployment, student ID and alias. Check all four courses. Deletion removes the account and work across all courses.
2. From `apps/math`, use the authorized operator account. Run `node scripts/export-student.mjs <deployment-name> <student-id> <new-file>`. Use a new private file outside the repository.
3. Check the student ID in the file. The export omits credentials, sign-in counters and secret fields. Review free text before release. Store or remove the file under the approved school rule.
4. After school authorization, select the verified deployment in the Convex dashboard. Run the internal mutation `studentData:deleteStudent`. Set `studentId` to that ID. Set `confirmUsername` to the exact alias.
5. Check that the student record is absent. Check another student in the same class. The operation keeps shared lessons and other students. It removes the deleted ID from roster imports.

A conflict or a transaction limit stops the operation. The pilot checks up to 8,000 student rows and roster imports in total. Convex can apply a lower limit. If the operation fails, check the error before you retry. Deletion does not remove earlier exports or backups. The school must also specify how to handle these copies.
