export const slugify = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const subjectFileName = (subject = "") => {
  const slug = slugify(subject);
  const aliases = {
    "cyber-security": "cybersecurity",
    "mern-stack": "mern",
    "mysql": "mysql",
    "sql": "mysql",
    "sql-mysql": "mysql",
    "interview-prep": "interview"
  };
  return aliases[slug] || slug || "general";
};

export const subjectDirectoryName = (subject = "") => {
  const slug = slugify(subject);
  const aliases = {
    "cyber-security": "cyber-security",
    "mern-stack": "mern",
    "sql": "mysql",
    "sql-mysql": "mysql",
    "interview-prep": "interview",
    "interview-preparation": "interview"
  };
  return aliases[slug] || slug || "general";
};
