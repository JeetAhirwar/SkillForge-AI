import Revision from "../models/Revision.js";

const intervals = [1, 3, 7, 15];

export const upsertRevisionForWrongAnswer = async ({ student, question, quiz }) => {
  const schedule = intervals.map((days) => ({
    intervalDays: days,
    dueDate: new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  }));

  await Revision.findOneAndUpdate(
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
};
