export const calculatePlacementReadiness = ({ averageAccuracy, revisionCompletion, interviewPractice, streak, projectCompletion }) => {
  const score =
    averageAccuracy * 0.4 +
    revisionCompletion * 0.25 +
    Math.min(interviewPractice, 100) * 0.15 +
    Math.min(streak * 5, 100) * 0.1 +
    Math.min(projectCompletion, 100) * 0.1;
  return Math.round(score);
};
