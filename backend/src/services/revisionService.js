import Revision from "../models/Revision.js";
import { createNotification } from "./notificationService.js";

const intervals = [1, 3, 7, 15];

export const upsertRevisionForWrongAnswer = async ({ student, question, quiz }) => {
  const schedule = intervals.map((days) => ({
    intervalDays: days,
    dueDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  }));

  const revision = await Revision.findOneAndUpdate(
    { student, question: question._id },
    {
      $setOnInsert: {
        quiz,
        subject: question.subject,
        topic: question.topic,
        schedule
      },
      $inc: { wrongCount: 1 },
      $set: { status: "pending" }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  await createNotification({
    user: student,
    type: "revision_pending",
    title: "Revision scheduled",
    message: `${question.topic || "A missed question"} was added to your revision plan.`,
    link: "/revision",
    metadata: { revision: revision._id, quiz, question: question._id }
  });
  return revision;
};
