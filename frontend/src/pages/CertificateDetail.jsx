import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Download } from "lucide-react";
import { api } from "../api/client";

export default function CertificateDetail() {
  const { id } = useParams();
  const [certificate, setCertificate] = useState(null);
  const printRef = useRef(null);

  useEffect(() => {
    api.get(`/certificates/${id}`).then((res) => setCertificate(res.data.certificate)).catch(() => setCertificate(null));
  }, [id]);

  const print = () => window.print();

  if (!certificate) return <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">Loading certificate...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-ink">Certificate Details</h1>
          <p className="text-slate-600">Printable certificate placeholder.</p>
        </div>
        <button onClick={print} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 font-semibold text-white"><Download className="h-4 w-4" />Download Certificate</button>
      </div>

      <section ref={printRef} className="rounded-lg border-4 border-brand bg-white p-8 text-center shadow-soft print:border-brand print:shadow-none">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">SkillForge AI by GhostCode Dynamics</p>
        <h2 className="mt-5 text-4xl font-bold text-ink">Certificate of Achievement</h2>
        <p className="mt-6 text-slate-600">This certifies that</p>
        <p className="mt-2 text-3xl font-bold text-ink">{certificate.student?.name}</p>
        <p className="mx-auto mt-6 max-w-2xl text-slate-600">has successfully completed</p>
        <p className="mt-2 text-2xl font-semibold text-brand">{certificate.quiz?.courseCode} - {certificate.quiz?.moduleName || certificate.quiz?.title}</p>
        <p className="mt-4 text-lg text-slate-700">Score: <span className="font-bold">{certificate.score}%</span></p>
        <p className="mt-2 text-sm text-slate-500">Completion Date: {certificate.attempt?.completedAt ? new Date(certificate.attempt.completedAt).toLocaleDateString() : new Date(certificate.issuedAt).toLocaleDateString()}</p>
        <div className="mt-8 grid gap-3 border-t border-slate-200 pt-6 text-sm text-slate-600 sm:grid-cols-2">
          <p>Certificate ID: <span className="font-semibold text-ink">{certificate.certificateId}</span></p>
          <p>Issued By: <span className="font-semibold text-ink">{certificate.issuedBy}</span></p>
        </div>
        <Link to={`/verify-certificate/${certificate.certificateId}`} className="mt-6 inline-flex text-sm font-semibold text-brand print:hidden">Verify certificate</Link>
      </section>
    </div>
  );
}
