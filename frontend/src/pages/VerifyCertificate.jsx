import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";

export default function VerifyCertificate() {
  const { certificateId } = useParams();
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get(`/certificates/verify/${certificateId}`).then((res) => setResult(res.data)).catch(() => setResult({ valid: false }));
  }, [certificateId]);

  if (!result) return <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">Verifying certificate...</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className={`rounded-lg border p-6 shadow-soft ${result.valid ? "border-mint bg-white" : "border-coral bg-white"}`}>
        <p className={`text-sm font-semibold uppercase tracking-wide ${result.valid ? "text-mint" : "text-coral"}`}>{result.valid ? "Verified Certificate" : "Certificate Not Found"}</p>
        {result.valid ? (
          <>
            <h1 className="mt-2 text-2xl font-bold text-ink">{result.certificate.student?.name}</h1>
            <p className="mt-3 text-slate-600">{result.certificate.quiz?.courseCode} - {result.certificate.quiz?.moduleName || result.certificate.quiz?.title}</p>
            <p className="text-slate-600">Score: {result.certificate.score}%</p>
            <p className="mt-3 text-sm text-slate-500">Certificate ID: {result.certificate.certificateId}</p>
            <p className="text-sm text-slate-500">Issued by {result.certificate.issuedBy}</p>
          </>
        ) : <p className="mt-2 text-slate-600">No valid certificate matches this ID.</p>}
      </div>
    </div>
  );
}
